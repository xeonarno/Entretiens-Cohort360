package com.exercise.engine

import com.exercise.model.{Criterion, SearchCriteria}
import com.exercise.utils.{SolrConf, SolrConnector}
import org.apache.spark.sql.{DataFrame, SparkSession}
import org.scalatest.BeforeAndAfterAll
import org.scalatest.funsuite.AnyFunSuite

import java.nio.file.Paths

class CohortSearchEngineSpec extends AnyFunSuite with BeforeAndAfterAll {
  private val spark: SparkSession = SparkSession.builder()
    .appName("CohortSearchEngineSpec")
    .master("local[1]")
    .config("spark.ui.enabled", "false")
    .getOrCreate()

  private val patientFieldTypes = Map(
    "id" -> "string",
    "birthDate" -> "pdate",
    "gender" -> "string",
    "active" -> "boolean",
    "managingOrganization.reference" -> "string"
  )
  private val encounterFieldTypes = Map(
    "subject.reference" -> "string",
    "serviceProvider.reference" -> "string",
    "length" -> "pint",
    "period.start" -> "pdate"
  )
  private val documentReferenceFieldTypes = Map(
    "subject.reference" -> "string",
    "description" -> "text_general",
    "date" -> "pdate"
  )

  override def afterAll(): Unit = spark.stop()

  test("parse search params supports implicit eq and range operators") {
    val params = CohortSearchEngine.parseSearchParams("birthDate=ge2005-01-01&gender=male&active=true&length=lt12")

    assert(params === Seq(
      CohortSearchEngine.SearchParam("birthDate", CohortSearchEngine.Ge, "2005-01-01"),
      CohortSearchEngine.SearchParam("gender", CohortSearchEngine.Eq, "male"),
      CohortSearchEngine.SearchParam("active", CohortSearchEngine.Eq, "true"),
      CohortSearchEngine.SearchParam("length", CohortSearchEngine.Lt, "12")
    ))
  }

  test("parse search params rejects malformed fragments") {
    assertThrows[IllegalArgumentException] {
      CohortSearchEngine.parseSearchParam("gender")
    }

    assertThrows[IllegalArgumentException] {
      CohortSearchEngine.parseSearchParam("gender=")
    }
  }

  test("build Solr filter handles dates booleans integers and text") {
    assert(
      CohortSearchEngine.buildSolrFilter(
        CohortSearchEngine.SearchParam("birthDate", CohortSearchEngine.Ge, "2005-01-01"),
        patientFieldTypes
      ) === "birthDate:[2005-01-01T00:00:00Z TO *]"
    )
    assert(
      CohortSearchEngine.buildSolrFilter(
        CohortSearchEngine.SearchParam("active", CohortSearchEngine.Eq, "true"),
        patientFieldTypes
      ) === "active:true"
    )
    assert(
      CohortSearchEngine.buildSolrFilter(
        CohortSearchEngine.SearchParam("length", CohortSearchEngine.Lt, "12"),
        encounterFieldTypes
      ) === "length:[* TO 11]"
    )
    assert(
      CohortSearchEngine.buildSolrFilter(
        CohortSearchEngine.SearchParam("description", CohortSearchEngine.Eq, "cancer"),
        documentReferenceFieldTypes
      ) === "description:cancer"
    )
  }

  test("build Solr filter escapes string values and rejects invalid ranges") {
    assert(
      CohortSearchEngine.buildSolrFilter(
        CohortSearchEngine.SearchParam("serviceProvider.reference", CohortSearchEngine.Eq, "Organization/aphp-psl"),
        encounterFieldTypes
      ) === "serviceProvider.reference:\"Organization\\/aphp\\-psl\""
    )

    assertThrows[IllegalArgumentException] {
      CohortSearchEngine.buildSolrFilter(
        CohortSearchEngine.SearchParam("gender", CohortSearchEngine.Ge, "male"),
        patientFieldTypes
      )
    }
  }

  test("normalize patient references handles valid and invalid values") {
    assert(CohortSearchEngine.normalizePatientId("  P1  ").contains("P1"))
    assert(CohortSearchEngine.normalizePatientReference("Patient/P2").contains("P2"))
    assert(CohortSearchEngine.normalizePatientReference(" Observation/O1 ").isEmpty)
    assert(CohortSearchEngine.normalizePatientReference(null).isEmpty)
    assert(CohortSearchEngine.normalizePatientReference("Patient/   ").isEmpty)
  }

  test("build string OR filter joins perimeter values") {
    assert(
      CohortSearchEngine.buildStringOrFilter(
        "serviceProvider.reference",
        Seq("Organization/aphp-psl", "Organization/aphp-sl")
      ) === """serviceProvider.reference:("Organization\/aphp\-psl" OR "Organization\/aphp\-sl")"""
    )
  }

  test("runSearch intersects includes and removes exclusions") {
    val connector = fakeConnector(
      responses = Map(
        QueryKey("patientAphp", Seq("gender:\"male\"")) -> patientRows("P1", "P2", "P3"),
        QueryKey("encounterAphp", Seq("length:[5 TO *]")) -> referenceRows("P2", "P3"),
        QueryKey("documentReferenceAphp", Seq("description:cancer")) -> referenceRows("P3")
      )
    )

    val engine = new CohortSearchEngine(spark, SolrConf("unused", "unused"), connector)
    val criteria = SearchCriteria(
      Perimeters = Seq.empty,
      Criteria = Seq(
        Criterion("Patient", "true", "gender=male"),
        Criterion("Encounter", "true", "length=ge5"),
        Criterion("DocumentReference", "false", "description=cancer")
      )
    )

    assert(engine.runSearch(criteria) === 1L)
  }

  test("runSearch uses perimeter as base when there is no include criterion") {
    val connector = fakeConnector(
      responses = Map(
        QueryKey(
          "encounterAphp",
          Seq("""serviceProvider.reference:("Organization\/aphp\-psl")""")
        ) -> referenceRows("P1", "P2"),
        QueryKey("documentReferenceAphp", Seq("description:cancer")) -> referenceRows("P2")
      )
    )

    val engine = new CohortSearchEngine(spark, SolrConf("unused", "unused"), connector)
    val criteria = SearchCriteria(
      Perimeters = Seq("Organization/aphp-psl"),
      Criteria = Seq(Criterion("DocumentReference", "false", "description=cancer"))
    )

    assert(engine.runSearch(criteria) === 1L)
  }

  test("runSearch applies perimeter after include criteria") {
    val connector = fakeConnector(
      responses = Map(
        QueryKey("patientAphp", Seq("gender:\"male\"")) -> patientRows("P1", "P2", "P3"),
        QueryKey(
          "encounterAphp",
          Seq("""serviceProvider.reference:("Organization\/aphp\-psl")""")
        ) -> referenceRows("P2")
      )
    )

    val engine = new CohortSearchEngine(spark, SolrConf("unused", "unused"), connector)
    val criteria = SearchCriteria(
      Perimeters = Seq("Organization/aphp-psl"),
      Criteria = Seq(Criterion("Patient", "true", "gender=male"))
    )

    assert(engine.runSearch(criteria) === 1L)
  }

  test("runSearch returns all patients when there is no criteria and no perimeter") {
    val connector = fakeConnector(
      responses = Map(
        QueryKey("patientAphp", Seq.empty) -> patientRows("P1", "P2", "P3", "P4")
      )
    )

    val engine = new CohortSearchEngine(spark, SolrConf("unused", "unused"), connector)
    assert(engine.runSearch(SearchCriteria(Seq.empty, Seq.empty)) === 4L)
  }

  test("runSearch rejects unsupported include flags") {
    val engine = new CohortSearchEngine(spark, SolrConf("unused", "unused"), fakeConnector(Map.empty))

    assertThrows[IllegalArgumentException] {
      engine.runSearch(SearchCriteria(Seq.empty, Seq(Criterion("Patient", "yes", "gender=male"))))
    }
  }

  test("query json scenario returns expected count") {
    val connector = fakeConnector(
      responses = Map(
        QueryKey(
          "patientAphp",
          Seq("birthDate:[2005-01-01T00:00:00Z TO *]", "gender:\"male\"", "active:true")
        ) -> patientRows("P1", "P3", "P7", "P9", "P12", "P14", "P16", "P18", "P20", "P22", "P24", "P26", "P28"),
        QueryKey("encounterAphp", Seq("length:[* TO 11]")) ->
          referenceRows("P1", "P2", "P4", "P5", "P6", "P7", "P8", "P9", "P11", "P12", "P14", "P15", "P16", "P17", "P18", "P19", "P20", "P21", "P22", "P23", "P24", "P26", "P27", "P28", "P29", "P30"),
        QueryKey("documentReferenceAphp", Seq("description:cancer")) ->
          referenceRows("P9", "P14", "P21", "P24"),
        QueryKey(
          "encounterAphp",
          Seq("""serviceProvider.reference:("Organization\/aphp\-psl")""")
        ) -> referenceRows("P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10", "P11", "P12", "P13", "P14", "P15")
      )
    )

    val engine = new CohortSearchEngine(spark, SolrConf("unused", "unused"), connector)
    import spark.implicits._
    val criteria = spark.read
      .option("multiline", "true")
      .json(Paths.get("src/main/resources/query.json").toAbsolutePath.toString)
      .as[SearchCriteria]
      .first()

    assert(engine.runSearch(criteria) === 3L)
  }

  private def patientRows(ids: String*): DataFrame =
    {
      import spark.implicits._
    ids.toSeq.toDF("id")
    }

  private def referenceRows(ids: String*): DataFrame =
    {
      import spark.implicits._
    ids.map(id => s"Patient/$id").toSeq.toDF("subject.reference")
    }

  private def fakeConnector(responses: Map[QueryKey, DataFrame]): SolrConnector =
    new FakeSolrConnector(spark, responses)

  private case class QueryKey(collection: String, filters: Seq[String]) {
    def normalized: QueryKey = copy(filters = filters.sorted)
  }

  private class FakeSolrConnector(
      spark: SparkSession,
      responses: Map[QueryKey, DataFrame]
  ) extends SolrConnector(spark, SolrConf("unused", "unused")) {
    private val normalizedResponses = responses.map { case (key, value) => key.normalized -> value }
    private val fieldTypes = Map(
      "patientAphp" -> patientFieldTypes,
      "encounterAphp" -> encounterFieldTypes,
      "documentReferenceAphp" -> documentReferenceFieldTypes,
      "organizationAphp" -> Map("id" -> "string")
    )

    override def loadCollection(collection: String, filters: Seq[String]): DataFrame =
      normalizedResponses.getOrElse(
        QueryKey(collection, filters).normalized,
        throw new IllegalArgumentException(s"Unexpected Solr query: $collection with filters ${filters.sorted.mkString(", ")}")
      )

    override def getCollectionFieldTypeMap(collection: String): Map[String, String] =
      fieldTypes.getOrElse(collection, Map.empty)
  }
}
