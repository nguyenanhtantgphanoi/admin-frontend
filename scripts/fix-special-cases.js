const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb://admin:nghiemlamhust1@42.113.122.242:27017/app-tgphanoi?authSource=admin&replicaSet=rs0';

async function main() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✓ Đã kết nối đến database\n');

    const db = client.db('app-tgphanoi');
    const collection = db.collection('ngay-le');

    // Danh sách các document cần fix
    const fixCases = [
      { title: 'Thứ Hai tuần I Thường niên', field: 'bd1_le_trich_tu' },
      { title: 'Thứ Tư tuần V Thường niên', field: 'bd1_le_trich_tu' },
      { title: 'Thứ Năm tuần XXXI Thường niên', field: 'bd1_le_trich_tu' }
    ];

    console.log('=== SỬA CÁC TRƯỜNG HỢP ĐẶC BIỆT ===\n');

    for (const fixCase of fixCases) {
      const doc = await collection.findOne({ title: fixCase.title });
      
      if (!doc) {
        console.log(`❌ Không tìm thấy: ${fixCase.title}`);
        continue;
      }

      const field = `ban_van.${fixCase.field}`;
      const backup_field = `ban_van.${fixCase.field}_bk`;
      
      const oldValue = doc.ban_van?.[fixCase.field] || '';
      const newValue = oldValue
        .replace(/\(\s*Năm\s+[IV]+(?:\s*lẻ|\s*chẵn)?\s*\)\s*/gi, '')
        .replace(/\(\s*Năm\s+l\)\s*/gi, '')
        .replace(/\(\s*Năm\s+lẻ\s*\)\s*/gi, '')
        .replace(/\(\s*Năm\s+chẵn\s*\):\s*/gi, '')
        .replace(/\(\s*Năm\s+chẵn\s*\)\s*/gi, '')
        .trim();

      if (oldValue !== newValue) {
        // Nếu chưa có backup, tạo backup
        const updateObj = { $set: { updatedAt: new Date() } };
        
        if (!doc.ban_van?.[`${fixCase.field}_bk`]) {
          updateObj.$set[backup_field] = oldValue;
        }
        
        updateObj.$set[field] = newValue;

        await collection.updateOne({ _id: doc._id }, updateObj);

        console.log(`✅ ${fixCase.title}`);
        console.log(`   Trước: ${oldValue}`);
        console.log(`   Sau:   ${newValue}\n`);
      }
    }

    console.log('✅ Hoàn tất!\n');

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    await client.close();
  }
}

main();
