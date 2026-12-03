const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb://admin:nghiemlamhust1@42.113.122.242:27017/app-tgphanoi?authSource=admin&replicaSet=rs0';

async function main() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    console.log('✓ Đã kết nối đến database');

    const db = client.db('app-tgphanoi');
    const collection = db.collection('ngay-le');

    // Bước 1: Lấy tất cả documents
    const allDocs = await collection.find({}).toArray();
    console.log(`\n📋 Tổng cộng ${allDocs.length} documents`);

    // Bước 2: Update từng document
    let updateCount = 0;
    const changes = [];

    for (const doc of allDocs) {
      const banVan = doc.ban_van || {};
      const bd1LeTrichTu = banVan.bd1_le_trich_tu || '';
      const bd1ChanTrichTu = banVan.bd1_chan_trich_tu || '';

      // Kiểm tra xem có cần backup không (nếu chưa có backup)
      const hasBkField = 'bd1_le_trich_tu_bk' in banVan || 'bd1_chan_trich_tu_bk' in banVan;

      // Xử lý xóa phần "(Năm X)" - bao gồm tất cả các biến thể
      const bd1LeTrichTuNew = bd1LeTrichTu
        .replace(/\(\s*Năm\s+[IV]+(?:\s*lẻ|\s*chẵn)?\s*\)\s*/gi, '')
        .replace(/\(\s*Năm\s+l\)\s*/gi, '') // Trường hợp "Năm l"
        .replace(/\(\s*Năm\s+lẻ\s*\)\s*/gi, '') // Trường hợp "Năm lẻ"
        .replace(/\(\s*Năm\s+chẵn\s*\):\s*/gi, '') // Trường hợp "Năm chẵn):"
        .replace(/\(\s*Năm\s+chẵn\s*\)\s*/gi, '') // Trường hợp "Năm chẵn)"
        .trim();
      const bd1ChanTrichTuNew = bd1ChanTrichTu
        .replace(/\(\s*Năm\s+[IV]+(?:\s*lẻ|\s*chẵn)?\s*\)\s*/gi, '')
        .replace(/\(\s*Năm\s+l\)\s*/gi, '') // Trường hợp "Năm l"
        .replace(/\(\s*Năm\s+lẻ\s*\)\s*/gi, '') // Trường hợp "Năm lẻ"
        .replace(/\(\s*Năm\s+chẵn\s*\):\s*/gi, '') // Trường hợp "Năm chẵn):"
        .replace(/\(\s*Năm\s+chẵn\s*\)\s*/gi, '') // Trường hợp "Năm chẵn)"
        .trim();

      // Kiểm tra xem có thay đổi không
      const needUpdate = (bd1LeTrichTu !== bd1LeTrichTuNew || bd1ChanTrichTu !== bd1ChanTrichTuNew) && !hasBkField;

      if (needUpdate) {
        // Tạo update object
        const updateObj = {
          $set: {
            'ban_van.bd1_le_trich_tu_bk': bd1LeTrichTu, // Backup
            'ban_van.bd1_chan_trich_tu_bk': bd1ChanTrichTu, // Backup
            'ban_van.bd1_le_trich_tu': bd1LeTrichTuNew,
            'ban_van.bd1_chan_trich_tu': bd1ChanTrichTuNew,
            updatedAt: new Date()
          }
        };

        await collection.updateOne({ _id: doc._id }, updateObj);
        updateCount++;

        // Lưu lại thay đổi
        changes.push({
          title: doc.title,
          bd1_le_before: bd1LeTrichTu,
          bd1_le_after: bd1LeTrichTuNew,
          bd1_chan_before: bd1ChanTrichTu,
          bd1_chan_after: bd1ChanTrichTuNew
        });
      }
    }

    console.log(`\n✅ Đã cập nhật ${updateCount} documents\n`);

    // Hiển thị chi tiết các thay đổi
    if (changes.length > 0) {
      console.log('=== CHI TIẾT CÁC THAY ĐỔI ===\n');
      changes.forEach((change, idx) => {
        console.log(`${idx + 1}. ${change.title}`);
        if (change.bd1_le_before !== change.bd1_le_after) {
          console.log(`   bd1_le_trich_tu:`);
          console.log(`     Trước: ${change.bd1_le_before}`);
          console.log(`     Sau:   ${change.bd1_le_after}`);
        }
        if (change.bd1_chan_before !== change.bd1_chan_after) {
          console.log(`   bd1_chan_trich_tu:`);
          console.log(`     Trước: ${change.bd1_chan_before}`);
          console.log(`     Sau:   ${change.bd1_chan_after}`);
        }
        console.log();
      });
    }

    console.log(`\n=== TẬT CẢ: ${updateCount} documents đã được cập nhật ===\n`);

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    await client.close();
  }
}

main();
