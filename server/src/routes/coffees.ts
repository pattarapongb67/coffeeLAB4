import { Hono } from 'hono'
import {
  CoffeeService,
  type CoffeeRepository,
  type CoffeeType,
  type NewCoffee,
} from '../services/CoffeeService.ts'

const VALID_TYPES: CoffeeType[] = ['hot', 'iced', 'frappe']

// Model: service ที่ดูแลข้อมูลเมนูกาแฟ (สร้างครั้งเดียว ใช้ร่วมกันทุก request)
const coffeeService: CoffeeRepository = new CoffeeService([
  {
    name: 'Hot Americano',
    price: 55,
    type: 'hot',
    description: 'ช็อตเอสเพรสโซเข้มข้นผสมน้ำร้อน',
    available: true,
  },
  {
    name: 'Iced Latte',
    price: 65,
    type: 'iced',
    description: 'กาแฟเอสเพรสโซผสมนมสดเย็น',
    available: true,
  },
  {
    name: 'Caramel Frappe',
    price: 80,
    type: 'frappe',
    description: 'กาแฟปั่นผสมซอสคาราเมลหอมหวาน',
    available: true,
  },
])

// Controller: รับ request ตรวจ input เรียก service แล้วตอบ JSON
// path ในไฟล์นี้เป็น path ย่อย เพราะ app.ts mount ไว้ที่ /api/coffees
export const coffeesRoute = new Hono()
  // อ่านเมนูกาแฟทั้งหมด
  .get('/', async (c) => {
    return c.json(await coffeeService.findAll())
  })

  // อ่านเมนูกาแฟตาม id
  .get('/:id', async (c) => {
    const coffee = await coffeeService.findById(Number(c.req.param('id')))
    if (!coffee) return c.json({ error: 'ไม่พบเมนูกาแฟ' }, 404)
    return c.json(coffee)
  })

  // เพิ่มเมนูกาแฟใหม่ ตอบ 201 Created
  .post('/', async (c) => {
    const body = await c.req.json<Partial<NewCoffee>>()
    if (
      !body.name ||
      body.name.trim() === '' ||
      typeof body.price !== 'number' ||
      !body.type ||
      !VALID_TYPES.includes(body.type)
    ) {
      return c.json({ error: 'กรุณาส่ง name, price (ตัวเลข) และ type (hot | iced | frappe) ให้ครบถ้วน' }, 400)
    }
    const coffee = await coffeeService.create({
      name: body.name.trim(),
      price: body.price,
      type: body.type,
      description: body.description ?? '',
      available: body.available ?? true,
    })
    return c.json(coffee, 201)
  })

  // แก้ไขบางฟิลด์ (PATCH)
  .patch('/:id', async (c) => {
    const body = await c.req.json<Partial<NewCoffee>>()
    const coffee = await coffeeService.update(Number(c.req.param('id')), body)
    if (!coffee) return c.json({ error: 'ไม่พบเมนูกาแฟ' }, 404)
    return c.json(coffee)
  })

  // ลบเมนูกาแฟ ตอบ 204 No Content
  .delete('/:id', async (c) => {
    const deleted = await coffeeService.remove(Number(c.req.param('id')))
    if (!deleted) return c.json({ error: 'ไม่พบเมนูกาแฟ' }, 404)
    return c.body(null, 204)
  })
