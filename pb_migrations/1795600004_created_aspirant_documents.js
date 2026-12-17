/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const collection = new Collection({
    "createRule": "@request.auth.role = 'admin' || @request.auth.role = 'supervisor' || (@request.auth.role = 'aspirant' && aspirant = @request.auth.id)",
    "deleteRule": "@request.auth.role = 'admin' || (@request.auth.role = 'aspirant' && aspirant = @request.auth.id)",
    "fields": [
      {
        "autogeneratePattern": "[a-z0-9]{15}",
        "hidden": false,
        "id": "text3208210256",
        "max": 15,
        "min": 15,
        "name": "id",
        "pattern": "^[a-z0-9]+$",
        "presentable": false,
        "primaryKey": true,
        "required": true,
        "system": true,
        "type": "text"
      },
      {
        "cascadeDelete": true,
        "collectionId": "_pb_users_auth_",
        "hidden": false,
        "id": "rel_ad_aspirant",
        "maxSelect": 1,
        "minSelect": 1,
        "name": "aspirant",
        "presentable": false,
        "required": true,
        "system": false,
        "type": "relation"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text_ad_name",
        "max": 500,
        "min": 1,
        "name": "name",
        "pattern": "",
        "presentable": true,
        "primaryKey": false,
        "required": true,
        "system": false,
        "type": "text"
      },
      {
        "autogeneratePattern": "",
        "hidden": false,
        "id": "text_ad_folder",
        "max": 200,
        "min": 0,
        "name": "folder",
        "pattern": "",
        "presentable": false,
        "primaryKey": false,
        "required": false,
        "system": false,
        "type": "text"
      },
      {
        "hidden": false,
        "id": "file_ad_file",
        "maxSelect": 1,
        "maxSize": 20971520,
        "mimeTypes": [],
        "name": "file",
        "presentable": false,
        "protected": false,
        "required": true,
        "system": false,
        "thumbs": [],
        "type": "file"
      },
      {
        "cascadeDelete": false,
        "collectionId": "_pb_users_auth_",
        "hidden": false,
        "id": "rel_ad_uploaded_by",
        "maxSelect": 1,
        "minSelect": 0,
        "name": "uploaded_by",
        "presentable": false,
        "required": false,
        "system": false,
        "type": "relation"
      },
      {
        "hidden": false,
        "id": "autodate_ad_created",
        "name": "created",
        "onCreate": true,
        "onUpdate": false,
        "presentable": false,
        "system": true,
        "type": "autodate"
      },
      {
        "hidden": false,
        "id": "autodate_ad_updated",
        "name": "updated",
        "onCreate": true,
        "onUpdate": true,
        "presentable": false,
        "system": true,
        "type": "autodate"
      }
    ],
    "id": "pbc_aspirant_docs",
    "indexes": [],
    "listRule": "@request.auth.id != '' && (@request.auth.role = 'admin' || @request.auth.role = 'supervisor' || aspirant = @request.auth.id)",
    "name": "aspirant_documents",
    "system": false,
    "type": "base",
    "updateRule": "@request.auth.role = 'admin' || (@request.auth.role = 'aspirant' && aspirant = @request.auth.id)",
    "viewRule": "@request.auth.id != '' && (@request.auth.role = 'admin' || @request.auth.role = 'supervisor' || aspirant = @request.auth.id)"
  });

  return app.save(collection);
}, (app) => {
  const collection = app.findCollectionByNameOrId("pbc_aspirant_docs");
  return app.delete(collection);
});
