import { loadEnvConfig } from "@next/env";
// Load environment variables using Next.js native helper
loadEnvConfig(process.cwd());

import { connectToDatabase } from "../lib/mongodb";
import Article from "../models/Article";
import { elasticClient, INDEX_NAME, ensureElasticIndex } from "../lib/elastic";

async function syncElastic() {
  try {
    console.log("Connecting to MongoDB...");
    await connectToDatabase();

    console.log("Ensuring Elasticsearch index exists...");
    await ensureElasticIndex();

    console.log("Fetching articles from MongoDB...");
    const articles = await Article.find({});
    console.log(`Found ${articles.length} articles in MongoDB.`);

    if (articles.length === 0) {
      console.log("No articles to sync.");
      process.exit(0);
    }

    // Prepare bulk operations in client 8.x schema
    const operations = articles.flatMap((doc) => [
      { index: { _index: INDEX_NAME, _id: doc._id.toString() } },
      {
        id: doc._id.toString(),
        title: doc.title,
        content: doc.content,
        authorId: doc.authorId.toString(),
        isDeleted: doc.isDeleted || false,
      },
    ]);

    console.log("Sending bulk request to Elasticsearch...");
    const bulkResponse = await elasticClient.bulk({
      refresh: true,
      operations,
    });

    if (bulkResponse.errors) {
      console.error("Bulk sync encountered errors:");
      bulkResponse.items.forEach((action: any) => {
        const operation = Object.keys(action)[0];
        if (action[operation].error) {
          console.error(
            `Error on ID ${action[operation]._id}:`,
            action[operation].error
          );
        }
      });
      process.exit(1);
    }

    console.log(
      `Successfully synced ${articles.length} documents into Elasticsearch index '${INDEX_NAME}'.`
    );
    process.exit(0);
  } catch (error) {
    console.error("Synchronization script failed:", error);
    process.exit(1);
  }
}

syncElastic();
