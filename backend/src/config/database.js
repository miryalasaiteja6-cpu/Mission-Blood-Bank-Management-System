import pg from 'pg';
import { MongoClient } from 'mongodb';
import { createClient } from 'redis';
import neo4j from 'neo4j-driver';

const { Pool } = pg;

export const pgPool = process.env.POSTGRES_URL ? new Pool({ connectionString: process.env.POSTGRES_URL }) : null;
export const mongoClient = process.env.MONGO_URI ? new MongoClient(process.env.MONGO_URI) : null;
export const redisClient = process.env.REDIS_URL ? createClient({ url: process.env.REDIS_URL }) : null;
export const neo4jDriver = process.env.NEO4J_URI
  ? neo4j.driver(
      process.env.NEO4J_URI,
      neo4j.auth.basic(process.env.NEO4J_USER || 'neo4j', process.env.NEO4J_PASSWORD || 'password')
    )
  : null;

export async function initExternalServices() {
  const status = {
    postgres: false,
    mongodb: false,
    redis: false,
    neo4j: false,
  };

  try {
    if (pgPool) {
      await pgPool.query('SELECT 1');
      status.postgres = true;
    }
  } catch (error) {
    console.warn('PostgreSQL unavailable, using demo data mode');
  }

  try {
    if (mongoClient) {
      await mongoClient.connect();
      status.mongodb = true;
    }
  } catch (error) {
    console.warn('MongoDB unavailable, using demo data mode');
  }

  try {
    if (redisClient) {
      await redisClient.connect();
      status.redis = true;
    }
  } catch (error) {
    console.warn('Redis unavailable, using demo data mode');
  }

  try {
    if (neo4jDriver) {
      const session = neo4jDriver.session();
      await session.run('RETURN 1');
      await session.close();
      status.neo4j = true;
    }
  } catch (error) {
    console.warn('Neo4j unavailable, using demo data mode');
  }

  return status;
}
