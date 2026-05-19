import React from 'react'
import Aseguramiento from './aseguramiento'
import Fraude from './fraude'
import Cibernetica from './cibernetica'
import Cosc from './COSC'
import Operaciones from './operaciones'
import Humana from './humana'
import Soie from './soie'
import Riesgos from './riesgos'
import Proyectos from './proyectos'
import ModuleUnderConstruction from './ModuleUnderConstruction'

const MAP: Record<string, React.ComponentType<any>> = {
  aseguramiento: Aseguramiento,
  fraude: Fraude,
  cibernetica: Cibernetica,
  cosc: Cosc,
  operaciones: Operaciones,
  humana: Humana,
  soie: Soie,
  riesgos: Riesgos,
  proyectos: Proyectos,
}

export default function ModuleLoader({ id, params }: { id: string; params?: Record<string, string> }) {
  const Comp = MAP[id] ?? (() => <ModuleUnderConstruction title={id} />)
  return <Comp params={params} />
}
