import { describe, it, expect } from 'vitest'
import { CoffeeService, type NewCoffee } from '../services/CoffeeService.ts'

const latte: NewCoffee = {
  name: 'Latte',
  price: 60,
  type: 'hot',
  description: 'กาแฟนมร้อน',
  available: true,
}

const mocha: NewCoffee = {
  name: 'Iced Mocha',
  price: 70,
  type: 'iced',
  description: 'มอคค่าเย็น',
  available: true,
}

// ทดสอบ class โดยตรง สร้าง object ใหม่ทุกครั้งจึงไม่มีข้อมูลค้างจาก test อื่น
describe('CoffeeService (in-memory)', () => {
  it('(ก) รับข้อมูลเริ่มต้นผ่าน constructor และกำหนด id ให้อัตโนมัติเริ่มที่ 1', async () => {
    const service = new CoffeeService([latte, mocha])
    expect(await service.findAll()).toEqual([
      { id: 1, ...latte },
      { id: 2, ...mocha },
    ])
  })

  it('(ข) create แล้ว findById เจอ', async () => {
    const service = new CoffeeService()
    const coffee = await service.create({
      name: 'Caramel Frappe',
      price: 80,
      type: 'frappe',
      description: 'กาแฟปั่นคาราเมล',
      available: true,
    })
    expect(coffee.id).toBe(1)
    expect(await service.findById(coffee.id)).toEqual(coffee)
  })

  it('(ค) update เปลี่ยนเฉพาะฟิลด์ที่ส่งมา และเปลี่ยน available เป็น false ได้', async () => {
    const service = new CoffeeService([latte])
    expect(await service.update(1, { available: false })).toEqual({
      id: 1,
      ...latte,
      available: false,
    })
  })

  it('(ค) update แก้ price เป็น 0 ได้ และฟิลด์อื่นไม่เปลี่ยน', async () => {
    const service = new CoffeeService([latte])
    expect(await service.update(1, { price: 0 })).toMatchObject({
      name: 'Latte',
      price: 0,
      type: 'hot',
      available: true,
    })
  })

  it('(ง) update และ findById id ที่ไม่มีได้ undefined', async () => {
    const service = new CoffeeService([latte])
    expect(await service.findById(99)).toBeUndefined()
    expect(await service.update(99, { name: 'X' })).toBeUndefined()
  })

  it('(จ) remove ได้ true แล้วลบซ้ำได้ false', async () => {
    const service = new CoffeeService([latte])
    expect(await service.remove(1)).toBe(true)
    expect(await service.remove(1)).toBe(false)
    expect(await service.findAll()).toEqual([])
  })
})
