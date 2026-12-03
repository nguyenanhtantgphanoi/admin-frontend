const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb://admin:nghiemlamhust1@42.113.122.242:27017/app-tgphanoi?authSource=admin&replicaSet=rs0';

async function main() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✓ Đã kết nối đến database\n');

    const db = client.db('app-tgphanoi');
    const collection = db.collection('ngay-le');

    // Kiểm tra số lượng documents đã backup
    const docsWithBackup = await collection.countDocuments({
      $or: [
        { 'ban_van.bd1_le_trich_tu_bk': { $exists: true, $ne: '' } },
        { 'ban_van.bd1_chan_trich_tu_bk': { $exists: true, $ne: '' } }
      ]
    });

    console.log('=== KIỂM TRA KẾT QUẢ ===\n');
    console.log(`📊 Tổng số documents đã được backup: ${docsWithBackup}`);

    // Kiểm tra xem còn có "(Năm" nào không
    const docsStillWithNam = await collection.countDocuments({
      $or: [
        { 'ban_van.bd1_le_trich_tu': { $regex: '\\(\\s*Năm', $options: 'i' } },
        { 'ban_van.bd1_chan_trich_tu': { $regex: '\\(\\s*Năm', $options: 'i' } }
      ]
    });

    console.log(`⚠️  Số documents còn chứa "(Năm": ${docsStillWithNam}`);

    if (docsStillWithNam > 0) {
      const remaining = await collection.find({
        $or: [
          { 'ban_van.bd1_le_trich_tu': { $regex: '\\(\\s*Năm', $options: 'i' } },
          { 'ban_van.bd1_chan_trich_tu': { $regex: '\\(\\s*Năm', $options: 'i' } }
        ]
      }).project({ title: 1, 'ban_van.bd1_le_trich_tu': 1, 'ban_van.bd1_chan_trich_tu': 1 }).toArray();

      console.log('\n📋 Danh sách documents còn chứa "(Năm":');
      remaining.forEach((doc, idx) => {
        console.log(`\n${idx + 1}. ${doc.title}`);
        if (doc.ban_van?.bd1_le_trich_tu?.match(/\(\s*Năm/i)) {
          console.log(`   - bd1_le_trich_tu: ${doc.ban_van.bd1_le_trich_tu}`);
        }
        if (doc.ban_van?.bd1_chan_trich_tu?.match(/\(\s*Năm/i)) {
          console.log(`   - bd1_chan_trich_tu: ${doc.ban_van.bd1_chan_trich_tu}`);
        }
      });
    }

    // Hiển thị vài mẫu đã được cập nhật thành công
    const updatedSamples = await collection.find({
      'ban_van.bd1_le_trich_tu_bk': { $exists: true, $ne: '' }
    }).project({ 
      title: 1, 
      'ban_van.bd1_le_trich_tu': 1, 
      'ban_van.bd1_le_trich_tu_bk': 1,
      'ban_van.bd1_chan_trich_tu': 1,
      'ban_van.bd1_chan_trich_tu_bk': 1
    }).limit(5).toArray();

    console.log('\n\n=== MẪU DỮ LIỆU ĐÃ CẬP NHẬT ===\n');
    updatedSamples.forEach((doc, idx) => {
      console.log(`${idx + 1}. ${doc.title}`);
      console.log(`   bd1_le_trich_tu_bk (backup): ${doc.ban_van?.bd1_le_trich_tu_bk}`);
      console.log(`   bd1_le_trich_tu (sau trim):   ${doc.ban_van?.bd1_le_trich_tu}`);
      if (doc.ban_van?.bd1_chan_trich_tu_bk) {
        console.log(`   bd1_chan_trich_tu_bk (backup): ${doc.ban_van?.bd1_chan_trich_tu_bk}`);
        console.log(`   bd1_chan_trich_tu (sau trim):  ${doc.ban_van?.bd1_chan_trich_tu}`);
      }
      console.log();
    });

    console.log('\n✅ Kiểm tra hoàn tất!\n');

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    await client.close();
  }
}

main();
