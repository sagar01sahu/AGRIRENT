-- =================================================================
-- AGRIRENT: Single Unified Database Initialization Script
-- Creates single database: agrirent_db with pgvector
-- =================================================================

SELECT 'CREATE DATABASE agrirent_db' WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'agrirent_db')\gexec

\c agrirent_db;
CREATE EXTENSION IF NOT EXISTS vector;
