import type {Level, Unit} from './types';
import {b1} from './units-b1';
import {b2} from './units-b2';
import {c1} from './units-c1';

type RawUnit = Omit<Unit,'id'|'level'>;
export function defineUnits(level: Level, rows: RawUnit[]): Unit[] {
  return rows.map((unit,index) => ({...unit,level,id:level.toLowerCase()+'-'+(index+1)}));
}
export const units = [...defineUnits('B1',b1),...defineUnits('B2',b2),...defineUnits('C1',c1)];
