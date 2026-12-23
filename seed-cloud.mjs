import packs from './content/index.mjs'
import {writeFileSync} from 'node:fs'
const json=JSON.stringify(packs)
if(json.includes('$packs$'))throw Error('Invalid delimiter')
writeFileSync('supabase/migrations/202612230002_lessons.sql',`insert into gk.packs(id,revision,body,status,author,at)
select item->>'id',1,item::text,'draft','seed',(extract(epoch from now())*1000)::bigint
from jsonb_array_elements($packs$${json}$packs$::jsonb) as item
on conflict(id,revision) do nothing;`)
