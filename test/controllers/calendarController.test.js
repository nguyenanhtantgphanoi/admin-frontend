'use strict'

const { test } = require('node:test')
const assert = require('node:assert')
const { getOneDay } = require('../../controllers/calendarController')

function createReplyMock () {
  return {
    statusCode: null,
    payload: null,
    code (statusCode) {
      this.statusCode = statusCode
      return this
    },
    send (payload) {
      this.payload = payload
      return payload
    }
  }
}

test('getOneDay normalizes title fields before returning', async () => {
  const lichRecord = {
    date: '2026-03-19',
    title: 'Lễ Thánh Giuse - Năm C  '
  }
  const ngayLeRecords = [
    { title: 'Bài đọc 1 - Năm A  ' },
    { title: 'Tin Mừng - Năm B - Năm C   ' },
    { title: 'Ca nhập lễ' },
    { title: 'Bài đọc 2 – Năm A' },
    { title: 'Đáp ca — Năm B   ' }
  ]

  const context = {
    mongo: {
      db: {
        collection (name) {
          if (name === 'lich-cong-giao') {
            return {
              findOne: async () => lichRecord
            }
          }

          if (name === 'ngay-le') {
            return {
              find: () => ({
                toArray: async () => ngayLeRecords.map((item) => ({ ...item }))
              })
            }
          }

          if (name === 'articles') {
            return {}
          }

          throw new Error(`Unexpected collection: ${name}`)
        }
      }
    }
  }

  const result = await getOneDay.call(
    context,
    { query: { day: '2026-03-19' } },
    createReplyMock()
  )

  assert.strictEqual(result.title, 'Lễ Thánh Giuse')
  assert.deepStrictEqual(
    result.arr_cac_le.map((item) => item.title),
    ['Bài đọc 1', 'Tin Mừng', 'Ca nhập lễ', 'Bài đọc 2', 'Đáp ca']
  )
})
