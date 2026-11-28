/// <reference path="../pb_data/types.d.ts" />
// Adds complications, learning points and supervisor feedback to logbook_entries.
// Additive only: no existing field or row is changed. Existing lines get empty values.
// Select keys must match src/lib/logbookOptions.ts.
migrate((app) => {
  const collection = app.findCollectionByNameOrId("logbook_entries");

  collection.fields.add(new Field({
    "hidden": false,
    "id": "select_le_complications",
    "maxSelect": 18,
    "name": "complications",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "none",
      "multiple_attempts",
      "failed",
      "bleeding_haematoma",
      "arterial_puncture",
      "pneumothorax",
      "desaturation",
      "hypotension",
      "bradycardia",
      "aspiration",
      "airway_trauma",
      "oesophageal_intubation",
      "dural_puncture",
      "high_block",
      "paraesthesia",
      "last",
      "allergy",
      "other"
    ]
  }));

  collection.fields.add(new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text_le_complication_other",
    "max": 200,
    "min": 0,
    "name": "complication_other",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }));

  collection.fields.add(new Field({
    "hidden": false,
    "id": "select_le_learning_tags",
    "maxSelect": 8,
    "name": "learning_tags",
    "presentable": false,
    "required": false,
    "system": false,
    "type": "select",
    "values": [
      "technique",
      "anatomy",
      "equipment",
      "indications",
      "decision_making",
      "communication",
      "complication_mgmt",
      "safety"
    ]
  }));

  collection.fields.add(new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text_le_learning_points",
    "max": 1000,
    "min": 0,
    "name": "learning_points",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }));

  collection.fields.add(new Field({
    "autogeneratePattern": "",
    "hidden": false,
    "id": "text_le_supervisor_feedback",
    "max": 1000,
    "min": 0,
    "name": "supervisor_feedback",
    "pattern": "",
    "presentable": false,
    "primaryKey": false,
    "required": false,
    "system": false,
    "type": "text"
  }));

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("logbook_entries");
  collection.fields.removeById("select_le_complications");
  collection.fields.removeById("text_le_complication_other");
  collection.fields.removeById("select_le_learning_tags");
  collection.fields.removeById("text_le_learning_points");
  collection.fields.removeById("text_le_supervisor_feedback");
  return app.save(collection);
});
