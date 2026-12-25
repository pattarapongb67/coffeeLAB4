// ประเภทของกาแฟที่ร้านขาย
export type CoffeeType = 'hot' | 'iced' | 'frappe'

// ข้อมูลเมนูกาแฟที่ server เก็บและส่งกลับ
export interface Coffee {
  id: number
  name: string
  price: number
  type: CoffeeType
  description: string
  available: boolean
}

// ข้อมูลที่ใช้สร้างเมนูใหม่ (ยังไม่มี id เพราะ id ถูกกำหนดตอนบันทึก)
export type NewCoffee = Omit<Coffee, 'id'>

// สัญญา (contract) ว่าที่เก็บข้อมูลเมนูกาแฟต้องทำอะไรได้บ้าง
// route รู้จักแค่ interface นี้ จึงไม่สนว่าข้างในเก็บข้อมูลไว้ที่ใด
export interface CoffeeRepository {
  findAll(): Promise<Coffee[]>
  findById(id: number): Promise<Coffee | undefined>
  create(data: NewCoffee): Promise<Coffee>
  update(id: number, data: Partial<NewCoffee>): Promise<Coffee | undefined>
  remove(id: number): Promise<boolean>
}

// เก็บเมนูไว้ใน array ในหน่วยความจำ (บทที่ 6 เปลี่ยนไส้ในเป็นฐานข้อมูล)
// ทุกเมธอดคืน Promise ตั้งแต่ตอนนี้ เพราะการอ่านฐานข้อมูลจริงเป็นงานแบบ asynchronous
export class CoffeeService implements CoffeeRepository {
  private coffees: Coffee[] = []
  private nextId = 1

  constructor(initialCoffees: NewCoffee[] = []) {
    for (const data of initialCoffees) {
      this.coffees.push({ id: this.nextId++, ...data })
    }
  }

  async findAll(): Promise<Coffee[]> {
    return this.coffees
  }

  async findById(id: number): Promise<Coffee | undefined> {
    return this.coffees.find((item) => item.id === id)
  }

  async create(data: NewCoffee): Promise<Coffee> {
    const coffee: Coffee = { id: this.nextId++, ...data }
    this.coffees.push(coffee)
    return coffee
  }

  async update(id: number, data: Partial<NewCoffee>): Promise<Coffee | undefined> {
    const coffee = await this.findById(id)
    if (!coffee) return undefined
    // กำหนดทีละฟิลด์ และใช้ !== undefined เพื่อให้แก้เป็น false, 0 หรือสตริงว่างได้
    // (ไม่ใช้ Object.assign เพื่อไม่ให้ค่าแปลกปลอม เช่น id ใน data ทับข้อมูลเดิม)
    if (data.name !== undefined) coffee.name = data.name
    if (data.price !== undefined) coffee.price = data.price
    if (data.type !== undefined) coffee.type = data.type
    if (data.description !== undefined) coffee.description = data.description
    if (data.available !== undefined) coffee.available = data.available
    return coffee
  }

  async remove(id: number): Promise<boolean> {
    const index = this.coffees.findIndex((item) => item.id === id)
    if (index === -1) return false
    this.coffees.splice(index, 1)
    return true
  }
}
