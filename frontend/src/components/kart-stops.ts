import { sections } from '../sections'

export const kartStops = [...sections, { id: 'contact', label: 'Contact' }] as const

export type KartStopId = (typeof kartStops)[number]['id']
