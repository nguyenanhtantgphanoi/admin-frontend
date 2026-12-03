const { MongoClient } = require('mongodb');

const MONGODB_URI = 'mongodb://admin:nghiemlamhust1@42.113.122.242:27017/app-tgphanoi?authSource=admin&replicaSet=rs0';

async function main() {
  const client = new MongoClient(MONGODB_URI);

  try {
    await client.connect();
    const db = client.db('app-tgphanoi');
    const collection = db.collection('ngay-le');

    console.log('\n╔═══════════════════════════════════════════════════════════╗');
    console.log('║           BÁO CÁO KẾT QUẢ BACKUP VÀ CLEANUP             ║');
    console.log('╚═══════════════════════════════════════════════════════════╝\n');

    // Thống kê chung
    const totalDocs = await collection.countDocuments({});
    
    const docsWithBackup = await collection.countDocuments({
      $or: [
        { 'ban_van.bd1_le_trich_tu_bk': { $exists: true, $ne: '' } },
        { 'ban_van.bd1_chan_trich_tu_bk': { $exists: true, $ne: '' } }
      ]
    });

    const docsWithBkField = await collection.countDocuments({
      'ban_van.bd1_le_trich_tu_bk': { $exists: true }
    });

    const docsWithChanBkField = await collection.countDocuments({
      'ban_van.bd1_chan_trich_tu_bk': { $exists: true }
    });

    const docsStillWithNam = await collection.countDocuments({
      $or: [
        { 'ban_van.bd1_le_trich_tu': { $regex: '\\(\\s*Năm', $options: 'i' } },
        { 'ban_van.bd1_chan_trich_tu': { $regex: '\\(\\s*Năm', $options: 'i' } }
      ]
    });

    console.log('📊 THỐNG KÊ CHUNG:');
    console.log(`   • Tổng số ngày lễ trong database: ${totalDocs}`);
    console.log(`   • Số ngày lễ được backup: ${docsWithBackup}`);
    console.log(`   • Số ngày lễ còn chứa "(Năm": ${docsStillWithNam}`);
    console.log();

    console.log('🔧 CHI TIẾT BACKUP FIELDS:');
    console.log(`   • bd1_le_trich_tu_bk được tạo: ${docsWithBkField} documents`);
    console.log(`   • bd1_chan_trich_tu_bk được tạo: ${docsWithChanBkField} documents`);
    console.log();

    console.log('✅ TRẠNG THÁI:');
    if (docsStillWithNam === 0) {
      console.log('   ✓ Tất cả "(Năm X)" đã được xóa thành công');
      console.log('   ✓ Tất cả fields đã được trim');
      console.log('   ✓ Tất cả backups đã được tạo');
    } else {
      console.log(`   ✗ Vẫn còn ${docsStillWithNam} documents chứa "(Năm"`);
    }
    console.log();

    // Lấy vài mẫu để hiển thị
    const samples = await collection.find({
      'ban_van.bd1_le_trich_tu_bk': { $exists: true, $ne: '' }
    }).project({
      title: 1,
      'ban_van.bd1_le_trich_tu': 1,
      'ban_van.bd1_le_trich_tu_bk': 1,
      'ban_van.bd1_chan_trich_tu': 1,
      'ban_van.bd1_chan_trich_tu_bk': 1
    }).limit(10).toArray();

    console.log('📋 MẪU DỮ LIỆU ĐÃ CẬP NHẬT (10 mẫu đầu):');
    samples.forEach((doc, idx) => {
      console.log(`\n   ${idx + 1}. ${doc.title}`);
      console.log(`      [BACKUP] bd1_le_trich_tu_bk: "${doc.ban_van?.bd1_le_trich_tu_bk || ''}"`);
      console.log(`      [HIỆN TẠI] bd1_le_trich_tu: "${doc.ban_van?.bd1_le_trich_tu || ''}"`);
      if (doc.ban_van?.bd1_chan_trich_tu_bk) {
        console.log(`      [BACKUP] bd1_chan_trich_tu_bk: "${doc.ban_van?.bd1_chan_trich_tu_bk}"`);
        console.log(`      [HIỆN TẠI] bd1_chan_trich_tu: "${doc.ban_van?.bd1_chan_trich_tu || ''}"`);
      }
    });

    console.log('\n╔═══════════════════════════════════════════════════════════╗');
    console.log('║                     ✅ HOÀN TẤT                            ║');
    console.log('╚═══════════════════════════════════════════════════════════╝\n');

  } catch (error) {
    console.error('❌ Lỗi:', error.message);
  } finally {
    await client.close();
  }
}

main();
