const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb://admin:nghiemlamhust1@42.113.122.242:27017/app-tgphanoi?authSource=admin&replicaSet=rs0';

async function main() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db('app-tgphanoi');
    const collection = db.collection('ngay-le');

    // Tìm documents có "Năm" lạ
    const remaining = await collection.find({
      $or: [
        { 'ban_van.bd1_le_trich_tu': { $regex: 'Năm', $options: 'i' } },
        { 'ban_van.bd1_chan_trich_tu': { $regex: 'Năm', $options: 'i' } }
      ]
    }).project({ 
      title: 1, 
      'ban_van.bd1_le_trich_tu': 1, 
      'ban_van.bd1_chan_trich_tu': 1 
    }).toArray();

    console.log(`Tìm thấy ${remaining.length} documents còn chứa "Năm":\n`);
    remaining.forEach((doc, idx) => {
      console.log(`${idx + 1}. ${doc.title}`);
      if (doc.ban_van?.bd1_le_trich_tu?.includes('Năm')) {
        console.log(`   bd1_le_trich_tu: "${doc.ban_van.bd1_le_trich_tu}"`);
      }
      if (doc.ban_van?.bd1_chan_trich_tu?.includes('Năm')) {
        console.log(`   bd1_chan_trich_tu: "${doc.ban_van.bd1_chan_trich_tu}"`);
      }
      console.log();
    });

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    await client.close();
  }
}

main();
