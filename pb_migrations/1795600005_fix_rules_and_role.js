/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  // 1. users collection: add 'aspirant' to role select, set temp_password hidden, tighten updateRule
  const users = app.findCollectionByNameOrId("_pb_users_auth_")

  // Add 'aspirant' to the role select field values
  const roleField = users.fields.find(f => f.name === "role")
  if (roleField && roleField.values && !roleField.values.includes("aspirant")) {
    roleField.values.push("aspirant")
  }

  // Set temp_password hidden so it's not returned by the API
  const tpField = users.fields.find(f => f.name === "temp_password")
  if (tpField) {
    tpField.hidden = true
  }

  // Tighten updateRule: admin can do anything, users can update themselves but not change role
  users.updateRule = '@request.auth.role = "admin" || (@request.auth.id = id && @request.body.role:isset = false)'

  app.save(users)

  // 2. aspirant_milestones: tighten rules so only admin, supervisor, or the owning aspirant can access
  const milestones = app.findCollectionByNameOrId("pbc_aspirant_milestones")
  const msReadRule = '@request.auth.role = "admin" || @request.auth.role = "supervisor" || goal.aspirant = @request.auth.id'
  milestones.listRule = msReadRule
  milestones.viewRule = msReadRule
  milestones.createRule = msReadRule
  // Update: also prevent moving a milestone to another aspirant's goal
  milestones.updateRule = '@request.auth.role = "admin" || @request.auth.role = "supervisor" || (goal.aspirant = @request.auth.id && (@request.body.goal:isset = false || @request.body.goal.aspirant = @request.auth.id))'
  milestones.deleteRule = '@request.auth.role = "admin" || goal.aspirant = @request.auth.id'
  app.save(milestones)

  // 3. aspirants (CRM collection): restrict to admin only
  const aspirants = app.findCollectionByNameOrId("aspirants")
  aspirants.listRule = '@request.auth.role = "admin"'
  aspirants.viewRule = '@request.auth.role = "admin"'
  aspirants.createRule = '@request.auth.role = "admin"'
  aspirants.updateRule = '@request.auth.role = "admin"'
  aspirants.deleteRule = '@request.auth.role = "admin"'
  app.save(aspirants)

}, (app) => {
  // Rollback: remove 'aspirant' from role, unhide temp_password, loosen rules
  const users = app.findCollectionByNameOrId("_pb_users_auth_")
  const roleField = users.fields.find(f => f.name === "role")
  if (roleField && roleField.values) {
    roleField.values = roleField.values.filter(v => v !== "aspirant")
  }
  const tpField = users.fields.find(f => f.name === "temp_password")
  if (tpField) {
    tpField.hidden = false
  }
  users.updateRule = ""
  app.save(users)

  const milestones = app.findCollectionByNameOrId("pbc_aspirant_milestones")
  milestones.listRule = '@request.auth.id != ""'
  milestones.viewRule = '@request.auth.id != ""'
  milestones.createRule = '@request.auth.role = "admin" || @request.auth.role = "supervisor" || (@request.auth.role = "aspirant" && @collection.aspirant_goals.aspirant = @request.auth.id)'
  milestones.updateRule = '@request.auth.role = "admin" || @request.auth.role = "supervisor" || @request.auth.role = "aspirant"'
  milestones.deleteRule = '@request.auth.role = "admin"'
  app.save(milestones)

  const aspirants = app.findCollectionByNameOrId("aspirants")
  aspirants.listRule = '@request.auth.id != ""'
  aspirants.viewRule = '@request.auth.id != ""'
  aspirants.createRule = '@request.auth.id != ""'
  aspirants.updateRule = '@request.auth.id != ""'
  aspirants.deleteRule = '@request.auth.id != ""'
  app.save(aspirants)
})
