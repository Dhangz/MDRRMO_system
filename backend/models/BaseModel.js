import { pool } from "../config/db.js";

const createModel = ({ table, fields, defaults = {} }) => {
  const columns = {
    ...Object.fromEntries(
      Object.entries(fields).map(([field, column]) => [column, field]),
    ),
    id: "_id",
    created_at: "createdAt",
    updated_at: "updatedAt",
  };

  const createRecord = (data = {}) => {
    const record = { ...defaults, ...data };

    record.select = (projection) => {
      for (const field of projection.split(/\s+/)) {
        if (field.startsWith("-")) delete record[field.slice(1)];
      }
      return record;
    };

    record.save = async () => {
      const fieldNames = Object.keys(fields);
      if (record._id === undefined) {
        const dataToInsert = Object.fromEntries(
          fieldNames
            .filter((field) => record[field] !== undefined)
            .map((field) => [field, record[field]]),
        );
        const saved = await Model.create(dataToInsert);
        Object.assign(record, saved);
        return record;
      }

      const values = fieldNames.map((field) => record[field] ?? null);
      const assignments = fieldNames.map(
        (field, index) => `${fields[field]} = $${index + 1}`,
      );
      values.push(record._id);
      const result = await pool.query(
        `UPDATE ${table} SET ${assignments.join(", ")}, updated_at = NOW() WHERE id = $${values.length} RETURNING *`,
        values,
      );
      const saved = hydrate(result.rows[0]);
      if (!saved) throw new Error(`Record in ${table} no longer exists`);
      Object.assign(record, saved);
      return record;
    };

    return record;
  };

  const hydrate = (row) => {
    if (!row) return null;

    const data = {};
    for (const [column, value] of Object.entries(row)) {
      const field = columns[column];
      if (field) data[field] = value;
    }
    data.id = data._id;
    return createRecord(data);
  };

  const buildWhere = (criteria, values) => {
    const conditions = [];

    for (const [field, condition] of Object.entries(criteria)) {
      if (field === "$or") {
        if (!Array.isArray(condition) || condition.length === 0) {
          throw new Error("Invalid OR query");
        }
        const alternatives = condition.map(
          (part) => `(${buildWhere(part, values)})`,
        );
        conditions.push(`(${alternatives.join(" OR ")})`);
        continue;
      }

      const column = fields[field];
      if (!column && field !== "_id" && field !== "id") {
        throw new Error(`Unknown model field: ${field}`);
      }
      const sqlColumn = field === "_id" || field === "id" ? "id" : column;

      if (
        condition !== null &&
        typeof condition === "object" &&
        !Array.isArray(condition) &&
        Object.hasOwn(condition, "$gt")
      ) {
        values.push(condition.$gt);
        conditions.push(`${sqlColumn} > $${values.length}`);
      } else if (condition === null) {
        conditions.push(`${sqlColumn} IS NULL`);
      } else {
        values.push(condition);
        conditions.push(`${sqlColumn} = $${values.length}`);
      }
    }

    return conditions.join(" AND ") || "TRUE";
  };

  const Model = {
    async create(data) {
      const fieldNames = Object.keys(fields).filter((field) =>
        Object.hasOwn(data, field),
      );
      const sqlColumns = fieldNames.map((field) => fields[field]);
      const values = fieldNames.map((field) => data[field]);
      const placeholders = values.map((_, index) => `$${index + 1}`);
      const result = await pool.query(
        `INSERT INTO ${table} (${sqlColumns.join(", ")}) VALUES (${placeholders.join(", ")}) RETURNING *`,
        values,
      );
      return hydrate(result.rows[0]);
    },

    async findOne(criteria = {}) {
      const values = [];
      const where = buildWhere(criteria, values);
      const result = await pool.query(
        `SELECT * FROM ${table} WHERE ${where} ORDER BY id LIMIT 1`,
        values,
      );
      return hydrate(result.rows[0]);
    },

    async findById(id) {
      const result = await pool.query(`SELECT * FROM ${table} WHERE id = $1`, [
        id,
      ]);
      return hydrate(result.rows[0]);
    },

    async find(criteria = {}) {
      const values = [];
      const where = buildWhere(criteria, values);
      const result = await pool.query(
        `SELECT * FROM ${table} WHERE ${where} ORDER BY id`,
        values,
      );
      return result.rows.map(hydrate);
    },

    async findByIdAndDelete(id) {
      const result = await pool.query(
        `DELETE FROM ${table} WHERE id = $1 RETURNING *`,
        [id],
      );
      return hydrate(result.rows[0]);
    },

    async findByIdAndUpdate(id, data) {
      const fieldNames = Object.keys(fields).filter((field) =>
        Object.hasOwn(data, field),
      );
      if (fieldNames.length === 0) return Model.findById(id);

      const values = fieldNames.map((field) => data[field]);
      const assignments = fieldNames.map(
        (field, index) => `${fields[field]} = $${index + 1}`,
      );
      values.push(id);
      const result = await pool.query(
        `UPDATE ${table} SET ${assignments.join(", ")}, updated_at = NOW() WHERE id = $${values.length} RETURNING *`,
        values,
      );
      return hydrate(result.rows[0]);
    },

    async deleteMany(criteria = {}) {
      const values = [];
      const where = buildWhere(criteria, values);
      await pool.query(`DELETE FROM ${table} WHERE ${where}`, values);
    },

    async deleteOne(criteria = {}) {
      const record = await Model.findOne(criteria);
      if (record) {
        await pool.query(`DELETE FROM ${table} WHERE id = $1`, [record._id]);
      }
    },
  };

  return Model;
};

export default createModel;
