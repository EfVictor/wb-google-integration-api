export async function up(knex) {
  await knex.schema.createTable('wb_tariffs', (table) => { 
    table.increments('id').primary();

    table.date('date').notNullable();

    table.text('warehouse_name').notNullable();
    table.text('geo_name').notNullable().defaultTo('');

    table.decimal('box_delivery_base', 12, 3).nullable();
    table.integer('box_delivery_coef_expr').nullable();
    table.decimal('box_delivery_liter', 12, 3).nullable();

    table.decimal('box_delivery_marketplace_base', 12, 3).nullable();
    table.integer('box_delivery_marketplace_coef_expr').nullable();
    table.decimal('box_delivery_marketplace_liter', 12, 3).nullable();

    table.decimal('box_storage_base', 12, 3).nullable();
    table.integer('box_storage_coef_expr').nullable();
    table.decimal('box_storage_liter', 12, 3).nullable();

    table.timestamp('updated_at').notNullable().defaultTo(knex.fn.now());
    table.timestamp('created_at').notNullable().defaultTo(knex.fn.now());

    table.unique(['date', 'warehouse_name']); // ключ для upsert в пределах дня
  });
}

export async function down(knex) {
  await knex.schema.dropTable('wb_tariffs');
}