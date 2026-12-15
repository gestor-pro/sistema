
import { getStorageItem, setStorageItem } from '../storage/localStorage'

export type DataCollection =
  | 'products'
  | 'clients'
  | 'suppliers'
  | 'transactions'

export interface BaseRecord {
  id: string
  userId: string
  createdAt: string
  updatedAt: string
}

function getCollectionKey(collection: DataCollection, userId: string) {
  return `gestorpro_${collection}_${userId}`
}

export const dataService = {
  list<T extends BaseRecord>(
    collection: DataCollection,
    userId: string,
  ): T[] {
    if (!userId) return []

    return getStorageItem<T[]>(
      getCollectionKey(collection, userId),
      [],
    )
  },

  create<T extends BaseRecord>(
    collection: DataCollection,
    userId: string,
    data: Omit<T, keyof BaseRecord>,
  ): T {
    if (!userId) {
      throw new Error('Usuário não autenticado.')
    }

    const records = this.list<T>(collection, userId)
    const now = new Date().toISOString()

    const record = {
      ...data,
      id: crypto.randomUUID(),
      userId,
      createdAt: now,
      updatedAt: now,
    } as T

    setStorageItem(
      getCollectionKey(collection, userId),
      [...records, record],
    )

    return record
  },

  update<T extends BaseRecord>(
    collection: DataCollection,
    userId: string,
    id: string,
    changes: Partial<Omit<T, keyof BaseRecord>>,
  ): T {
    const records = this.list<T>(collection, userId)
    const index = records.findIndex(record => record.id === id)

    if (index === -1) {
      throw new Error('Registro não encontrado.')
    }

    const updated = {
      ...records[index],
      ...changes,
      updatedAt: new Date().toISOString(),
    }

    records[index] = updated

    setStorageItem(
      getCollectionKey(collection, userId),
      records,
    )

    return updated
  },

  delete(
    collection: DataCollection,
    userId: string,
    id: string,
  ): void {
    const records = this.list<BaseRecord>(collection, userId)
    const filtered = records.filter(record => record.id !== id)

    setStorageItem(
      getCollectionKey(collection, userId),
      filtered,
    )
  },
}
