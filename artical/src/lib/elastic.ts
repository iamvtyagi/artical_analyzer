import { Client } from "@elastic/elasticsearch";

const ELASTICSEARCH_NODE = process.env.ELASTICSEARCH_NODE || "http://127.0.0.1:9200";
const username = process.env.ELASTICSEARCH_USERNAME;
const password = process.env.ELASTICSEARCH_PASSWORD;

const auth = username && password ? { username, password } : undefined;

export const elasticClient = new Client({
  node: ELASTICSEARCH_NODE,
  auth,
});

export const INDEX_NAME = "articles";

export interface ElasticArticle {
  id: string;
  title: string;
  content: string;
  authorId: string;
  isDeleted: boolean;
}

export async function ensureElasticIndex() {
  try {
    const exists = await elasticClient.indices.exists({ index: INDEX_NAME });
    if (!exists) {
      await elasticClient.indices.create({
        index: INDEX_NAME,
        mappings: {
          properties: {
            id: { type: "keyword" },
            title: { type: "text" },
            content: { type: "text" },
            authorId: { type: "keyword" },
            isDeleted: { type: "boolean" },
          },
        },
      });
      console.log(`Elasticsearch index '${INDEX_NAME}' created.`);
    }
  } catch (err) {
    console.error("Elasticsearch index check / creation failed:", err);
  }
}

export async function indexArticle(article: ElasticArticle) {
  try {
    await ensureElasticIndex();
    await elasticClient.index({
      index: INDEX_NAME,
      id: article.id,
      document: article,
      refresh: true,
    });
  } catch (err) {
    console.error(`Failed to index article ${article.id}:`, err);
    throw err;
  }
}

export async function updateElasticArticle(id: string, updates: Partial<Omit<ElasticArticle, "id">>) {
  try {
    await ensureElasticIndex();
    await elasticClient.update({
      index: INDEX_NAME,
      id,
      doc: updates,
      refresh: true,
    });
  } catch (err) {
    console.error(`Failed to update elastic article ${id}:`, err);
    throw err;
  }
}

export async function softDeleteElasticArticle(id: string) {
  await updateElasticArticle(id, { isDeleted: true });
}

export async function searchElasticArticles(keyword: string): Promise<any[]> {
  try {
    await ensureElasticIndex();
    const result = await elasticClient.search({
      index: INDEX_NAME,
      query: {
        bool: {
          must: [
            {
              multi_match: {
                query: keyword,
                fields: ["title", "content"],
              },
            },
          ],
          filter: [
            {
              term: { isDeleted: false },
            },
          ],
        },
      },
      highlight: {
        fields: {
          title: {},
          content: {},
        },
        pre_tags: ["<mark class='bg-yellow-200 dark:bg-yellow-800/40 text-zinc-900 dark:text-zinc-50 px-1 rounded font-medium'>"],
        post_tags: ["</mark>"],
      },
    });

    return result.hits.hits.map((hit) => {
      const source = hit._source as any;
      return {
        ...source,
        highlight: hit.highlight,
      };
    });
  } catch (err) {
    console.error("Elasticsearch search failed:", err);
    throw err;
  }
}
