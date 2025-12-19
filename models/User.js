import { getDB } from '../config/database.js';
import { ObjectId } from 'mongodb';

export class User {
  constructor(data) {
    this.name = data.name;
    this.email = data.email;
    this.age = data.age;
    this.city = data.city;
    this.createdAt = data.createdAt || new Date();
  }

  static getCollection() {
    return getDB().collection('users');
  }

  // CREATE - Add new user
  async save() {
    const collection = User.getCollection();
    const result = await collection.insertOne(this);
    return result;
  }

  // READ - Find all users
  static async findAll() {
    const collection = User.getCollection();
    return await collection.find({}).toArray();
  }

  // READ - Find user by ID
  static async findById(id) {
    const collection = User.getCollection();
    if (typeof id === 'string') {
      id = new ObjectId(id);
    }
    return await collection.findOne({ _id: id });
  }

  // FIND with filter
  static async find(filter = {}) {
    const collection = User.getCollection();
    return await collection.find(filter).toArray();
  }

  // FIND with filter and sort
  static async findAndSort(filter = {}, sortBy = {}, limit = 0) {
    const collection = User.getCollection();
    let query = collection.find(filter);
    
    if (Object.keys(sortBy).length > 0) {
      query = query.sort(sortBy);
    }
    
    if (limit > 0) {
      query = query.limit(limit);
    }
    
    return await query.toArray();
  }

  // FIND with multiple conditions
  static async findByAgeRange(minAge, maxAge) {
    const collection = User.getCollection();
    return await collection.find({
      age: { $gte: minAge, $lte: maxAge }
    }).toArray();
  }

  // FIND with text search
  static async searchByName(searchText) {
    const collection = User.getCollection();
    return await collection.find({
      name: { $regex: searchText, $options: 'i' }
    }).toArray();
  }

  // FIND by city and sort by age
  static async findByCity(city) {
    const collection = User.getCollection();
    return await collection.find({ city })
      .sort({ age: 1 }) // 1 = ascending, -1 = descending
      .toArray();
  }

  // UPDATE
  static async updateById(id, updateData) {
    const collection = User.getCollection();
    if (typeof id === 'string') {
      id = new ObjectId(id);
    }
    return await collection.updateOne(
      { _id: id },
      { $set: updateData }
    );
  }

  // DELETE
  static async deleteById(id) {
    const collection = User.getCollection();
    if (typeof id === 'string') {
      id = new ObjectId(id);
    }
    return await collection.deleteOne({ _id: id });
  }

  // COUNT documents
  static async count(filter = {}) {
    const collection = User.getCollection();
    return await collection.countDocuments(filter);
  }
}

