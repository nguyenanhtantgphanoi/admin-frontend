const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb://admin:nghiemlamhust1@42.113.122.242:27017/app-tgphanoi?authSource=admin&replicaSet=rs0';

async function main() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✓ Đã kết nối đến database');

    const db = client.db('app-tgphanoi');
    const collection = db.collection('ngay-le');

    // Tìm những ngày lễ mà bd1_le_trich_tu hoặc bd1_chan_trich_tu chứa 'Năm I'
    const query = {
      $or: [
        { 'ban_van.bd1_le_trich_tu': { $regex: 'Năm I', $options: 'i' } },
        { 'ban_van.bd1_chan_trich_tu': { $regex: 'Năm I', $options: 'i' } }
      ]
    };

    const results = await collection
      .find(query)
      .project({ title: 1, 'ban_van.bd1_le_trich_tu': 1, 'ban_van.bd1_chan_trich_tu': 1 })
      .sort({ title: 1 })
      .toArray();

    console.log('\n=== DANH SÁCH NGÀY LỄ CHỨA "NĂM I" ===\n');
    
    results.forEach((doc, index) => {
      console.log(`${index + 1}. ${doc.title}`);
      if (doc.ban_van?.bd1_le_trich_tu && doc.ban_van.bd1_le_trich_tu.includes('Năm I')) {
        console.log(`   - bd1_le_trich_tu: ${doc.ban_van.bd1_le_trich_tu}`);
      }
      if (doc.ban_van?.bd1_chan_trich_tu && doc.ban_van.bd1_chan_trich_tu.includes('Năm I')) {
        console.log(`   - bd1_chan_trich_tu: ${doc.ban_van.bd1_chan_trich_tu}`);
      }
    });

    console.log(`\n=== TẬT CẢ: ${results.length} ngày lễ ===\n`);

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    await client.close();
  }
}

main();
