package com.exercise.engine

import com.exercise.model._
import com.exercise.utils.{SolrConf, SolrConnector}
import com.typesafe.scalalogging.LazyLogging
import org.apache.spark.sql.functions._
import org.apache.spark.sql.{Column, DataFrame, SparkSession}

import java.time.format.DateTimeParseException
import java.time.{Instant, LocalDate, ZoneOffset}
import scala.collection.mutable

class CohortSearchEngine(
    spark: SparkSession,
    solrConf: SolrConf,
    private[exercise] val connectorOverride: SolrConnector = null
) extends LazyLogging {
  import CohortSearchEngine._

  private val connector: SolrConnector =
    Option(connectorOverride).getOrElse(new SolrConnector(spark, solrConf))
  private val schemaCache = mutable.Map.empty[String, Map[String, String]]

  private val normalizePatientIdUdf = udf((rawValue: String) => normalizePatientId(rawValue).orNull)
  private val normalizePatientReferenceUdf =
    udf((rawValue: String) => normalizePatientReference(rawValue).orNull)

  def runSearch(criteria: SearchCriteria): Long = {
    val allCriteria = Option(criteria.Criteria).getOrElse(Seq.empty)
    val includeCriteria = allCriteria.filter(isIncluded)
    val excludeCriteria = allCriteria.filterNot(isIncluded)

    val includePatientSets = includeCriteria.map(loadCriterionPatientIds)
    val excludePatientSets = excludeCriteria.map(loadCriterionPatientIds)
    val perimeterPatientIds = buildPerimeterPatientIds(Option(criteria.Perimeters).getOrElse(Seq.empty))

    val basePopulation = includePatientSets.headOption
      .map(firstInclude => includePatientSets.tail.foldLeft(firstInclude)(intersectPatientSets))
      .orElse(perimeterPatientIds)
      .getOrElse(loadAllPatientIds())

    logger.info(s"Base cohort size: ${basePopulation.count()}")

    val afterExclusions = excludePatientSets.foldLeft(basePopulation) { (current, excluded) =>
      val next = exceptPatientSets(current, excluded)
      logger.info(s"Cohort size after exclusion: ${next.count()}")
      next
    }

    val finalPatientIds = perimeterPatientIds match {
      case Some(perimeterPatients) if includePatientSets.nonEmpty =>
        val next = intersectPatientSets(afterExclusions, perimeterPatients)
        logger.info(s"Cohort size after perimeter: ${next.count()}")
        next
      case _ =>
        afterExclusions
    }

    finalPatientIds.count()
  }

  def stop(): Unit = spark.stop()

  private def loadCriterionPatientIds(criterion: Criterion): DataFrame = {
    val resource = normalizeResourceName(criterion.Resource)
    val collection = collectionForResource(resource)
    val fieldTypes = getFieldTypes(collection)
    val filters = parseSearchParams(criterion.searchParams).map(param => buildSolrFilter(param, fieldTypes))
    val patientIds = extractPatientIds(resource, connector.loadCollection(collection, filters))

    logger.info(s"Loaded ${patientIds.count()} patient ids for $resource with filters: ${filters.mkString(", ")}")
    patientIds
  }

  private def buildPerimeterPatientIds(perimeters: Seq[String]): Option[DataFrame] = {
    val normalizedPerimeters = Option(perimeters).getOrElse(Seq.empty).map(_.trim).filter(_.nonEmpty)

    if (normalizedPerimeters.isEmpty) {
      None
    } else {
      val filters = Seq(buildStringOrFilter("serviceProvider.reference", normalizedPerimeters))
      val patientIds = extractPatientIds("Encounter", connector.loadCollection(collectionForResource("Encounter"), filters))

      logger.info(s"Loaded ${patientIds.count()} patient ids from perimeter filters: ${filters.mkString(", ")}")
      Some(patientIds)
    }
  }

  private def loadAllPatientIds(): DataFrame =
    extractPatientIds("Patient", connector.loadCollection(collectionForResource("Patient")))

  private def extractPatientIds(resource: String, documents: DataFrame): DataFrame = {
    val normalizedColumn = normalizeResourceName(resource) match {
      case "Patient" => normalizePatientIdUdf(stringColumn("id"))
      case _ => normalizePatientReferenceUdf(stringColumn("subject.reference"))
    }

    documents
      .withColumn(PatientIdColumn, normalizedColumn)
      .where(col(PatientIdColumn).isNotNull && length(trim(col(PatientIdColumn))) > 0)
      .select(PatientIdColumn)
      .distinct()
  }

  private def getFieldTypes(collection: String): Map[String, String] =
    schemaCache.getOrElseUpdate(collection, connector.getCollectionFieldTypeMap(collection))

  private def intersectPatientSets(left: DataFrame, right: DataFrame): DataFrame =
    left.intersect(right).distinct()

  private def exceptPatientSets(left: DataFrame, right: DataFrame): DataFrame =
    left.except(right).distinct()

  private def stringColumn(fieldName: String): Column =
    trim(col(s"`$fieldName`").cast("string"))
}

object CohortSearchEngine {
  private val ResourceCollections = Map(
    "Patient" -> "patientAphp",
    "Encounter" -> "encounterAphp",
    "DocumentReference" -> "documentReferenceAphp",
    "Organization" -> "organizationAphp"
  )

  private val BooleanFieldTypes = Set("boolean")
  private val IntegerFieldTypes = Set("pint", "int", "plong", "long")
  private val DateFieldTypes = Set("pdate", "date")
  private val TextFieldTypes = Set("text_general")
  private val ExactStringFieldTypes = Set("string")
  private val PatientReferencePrefix = "Patient/"
  private val PatientIdColumn = "patientId"
  private val SpecialCharsPattern = """([+\-!(){}\[\]^"~*?:\\/]|&&|\|\|)""".r

  sealed trait SearchOperator
  case object Eq extends SearchOperator
  case object Gt extends SearchOperator
  case object Ge extends SearchOperator
  case object Lt extends SearchOperator
  case object Le extends SearchOperator

  case class SearchParam(field: String, operator: SearchOperator, value: String)

  private[exercise] def parseSearchParams(searchParams: String): Seq[SearchParam] =
    Option(searchParams)
      .map(_.trim)
      .filter(_.nonEmpty)
      .map(_.split("&").toSeq.map(parseSearchParam))
      .getOrElse(Seq.empty)

  private[exercise] def parseSearchParam(rawParam: String): SearchParam = {
    val normalizedParam = Option(rawParam).map(_.trim).getOrElse("")
    val parts = normalizedParam.split("=", 2)

    if (parts.length != 2 || parts(0).trim.isEmpty) {
      throw new IllegalArgumentException(s"Invalid search parameter: '$rawParam'")
    }

    val field = parts(0).trim
    val rawValue = parts(1).trim
    if (rawValue.isEmpty) {
      throw new IllegalArgumentException(s"Empty value for search parameter '$field'")
    }

    val (operator, value) = parseOperatorValue(rawValue)
    SearchParam(field, operator, value)
  }

  private[exercise] def buildSolrFilter(param: SearchParam, fieldTypes: Map[String, String]): String = {
    val fieldType = fieldTypes.getOrElse(
      param.field,
      throw new IllegalArgumentException(s"Unknown Solr field '${param.field}'")
    )

    fieldType match {
      case field if BooleanFieldTypes.contains(field) =>
        buildBooleanFilter(param)
      case field if IntegerFieldTypes.contains(field) =>
        buildIntegerFilter(param)
      case field if DateFieldTypes.contains(field) =>
        buildDateFilter(param)
      case field if ExactStringFieldTypes.contains(field) =>
        buildExactStringFilter(param)
      case field if TextFieldTypes.contains(field) =>
        buildTextFilter(param)
      case other =>
        throw new IllegalArgumentException(s"Unsupported Solr field type '$other' for '${param.field}'")
    }
  }

  private[exercise] def escapeSolrValue(value: String): String =
    SpecialCharsPattern.replaceAllIn(value, """\\$1""")

  private[exercise] def normalizePatientId(rawValue: String): Option[String] =
    Option(rawValue)
      .map(_.trim)
      .filter(_.nonEmpty)

  private[exercise] def normalizePatientReference(rawValue: String): Option[String] =
    Option(rawValue)
      .map(_.trim)
      .filter(_.nonEmpty)
      .flatMap { reference =>
        if (reference.startsWith(PatientReferencePrefix)) normalizePatientId(reference.stripPrefix(PatientReferencePrefix))
        else None
      }

  private[exercise] def normalizeResourceName(resource: String): String = {
    val normalized = Option(resource).map(_.trim).getOrElse("")
    if (ResourceCollections.contains(normalized)) normalized
    else throw new IllegalArgumentException(s"Unsupported FHIR resource '$resource'")
  }

  private[exercise] def collectionForResource(resource: String): String =
    ResourceCollections.getOrElse(
      normalizeResourceName(resource),
      throw new IllegalArgumentException(s"Unsupported FHIR resource '$resource'")
    )

  private[exercise] def isIncluded(criterion: Criterion): Boolean =
    Option(criterion.Include)
      .map(_.trim.toLowerCase)
      match {
        case Some("true") => true
        case Some("false") => false
        case _ => throw new IllegalArgumentException(s"Unsupported Include value '${criterion.Include}'")
      }

  private[exercise] def buildStringOrFilter(field: String, values: Seq[String]): String = {
    val escapedValues = values
      .map(_.trim)
      .filter(_.nonEmpty)
      .map(value => s""""${escapeSolrValue(value)}"""")

    if (escapedValues.isEmpty) {
      throw new IllegalArgumentException(s"No values provided for string OR filter on '$field'")
    }

    s"""$field:(${escapedValues.mkString(" OR ")})"""
  }

  private def parseOperatorValue(rawValue: String): (SearchOperator, String) = {
    val operators = Seq(
      "ge" -> Ge,
      "gt" -> Gt,
      "le" -> Le,
      "lt" -> Lt
    )

    operators.collectFirst {
      case (prefix, operator)
          if rawValue.startsWith(prefix) && isComparableLiteral(rawValue.substring(prefix.length).trim) =>
        operator -> rawValue.substring(prefix.length).trim
    }.getOrElse(Eq -> rawValue.trim)
  }

  private def isComparableLiteral(rawValue: String): Boolean =
    rawValue.nonEmpty && (rawValue.head.isDigit || rawValue.head == '-')

  private def buildBooleanFilter(param: SearchParam): String = {
    if (param.operator != Eq) {
      throw new IllegalArgumentException(s"Boolean field '${param.field}' does not support range operator")
    }

    val normalizedValue = param.value.trim.toLowerCase
    normalizedValue match {
      case "true" | "false" => s"${param.field}:$normalizedValue"
      case _ => throw new IllegalArgumentException(s"Invalid boolean value '${param.value}' for '${param.field}'")
    }
  }

  private def buildIntegerFilter(param: SearchParam): String = {
    val intValue = parseInteger(param.field, param.value)

    param.operator match {
      case Eq => s"${param.field}:$intValue"
      case Ge => s"${param.field}:[$intValue TO *]"
      case Gt => s"${param.field}:[${intValue + 1} TO *]"
      case Le => s"${param.field}:[* TO $intValue]"
      case Lt => s"${param.field}:[* TO ${intValue - 1}]"
    }
  }

  private def buildDateFilter(param: SearchParam): String = {
    val dateValue = parseDate(param.field, param.value)

    param.operator match {
      case Eq => s"${param.field}:$dateValue"
      case Ge => s"${param.field}:[$dateValue TO *]"
      case Gt => s"${param.field}:{${dateValue} TO *]"
      case Le => s"${param.field}:[* TO $dateValue]"
      case Lt => s"${param.field}:[* TO ${dateValue}}"
    }
  }

  private def buildExactStringFilter(param: SearchParam): String = {
    if (param.operator != Eq) {
      throw new IllegalArgumentException(s"String field '${param.field}' does not support range operator")
    }

    param.field + ":\"" + escapeSolrValue(param.value.trim) + "\""
  }

  private def buildTextFilter(param: SearchParam): String = {
    if (param.operator != Eq) {
      throw new IllegalArgumentException(s"Text field '${param.field}' does not support range operator")
    }

    val rawValue = param.value.trim
    val escapedValue = escapeSolrValue(rawValue)
    if (rawValue.exists(_.isWhitespace)) param.field + ":\"" + escapedValue + "\""
    else s"${param.field}:$escapedValue"
  }

  private def parseInteger(field: String, rawValue: String): Int =
    try {
      rawValue.trim.toInt
    } catch {
      case _: NumberFormatException =>
        throw new IllegalArgumentException(s"Invalid integer value '$rawValue' for '$field'")
    }

  private def parseDate(field: String, rawValue: String): String =
    try {
      val trimmedValue = rawValue.trim
      if (trimmedValue.contains("T")) {
        Instant.parse(trimmedValue).toString
      } else {
        LocalDate.parse(trimmedValue).atStartOfDay().toInstant(ZoneOffset.UTC).toString
      }
    } catch {
      case _: DateTimeParseException =>
        throw new IllegalArgumentException(s"Invalid date value '$rawValue' for '$field'")
    }
}
