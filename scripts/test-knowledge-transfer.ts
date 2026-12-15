import assert from 'node:assert/strict'
import {assessReadiness,dimensions,normalizeReadiness,recommendedTrack} from '../src/data/knowledgeTransfer.ts'
const empty=assessReadiness({})
assert.equal(empty.interview.points,0)
assert.equal(empty.allIndependent,false)
const full=Object.fromEntries(dimensions.map(d=>[d,{level:4,artifact:'fixture evidence'}]))
assert.equal(assessReadiness(full).allIndependent,true)
assert.equal(assessReadiness(full).building.points,12)
const weak={...full,debug:{level:1,artifact:'guided practice'}}
assert.equal(assessReadiness(weak).building.ready,false)
assert.equal(assessReadiness(weak).coding.ready,false)
assert.equal(assessReadiness(weak).interview.ready,true)
const noEvidence={...full,write:{level:4,artifact:'  '}}
assert.equal(assessReadiness(noEvidence).observed.write,0)
assert.equal(assessReadiness(noEvidence).building.ready,false)
assert.deepEqual(normalizeReadiness({explain:{level:99,artifact:'x'},trace:{level:'4',artifact:'x'},build:{level:2,artifact:null},unknown:{level:4,artifact:'x'}}),{})
assert.deepEqual(normalizeReadiness(null),{})
assert.equal(normalizeReadiness({write:{level:3,artifact:'x'.repeat(3000)}}).write?.artifact.length,2000)
for(const level of [0,1,2,3,4]){
 const v=Object.fromEntries(dimensions.map(d=>[d,{level,artifact:'observed'}]))
 assert.equal(assessReadiness(v).allIndependent,level>=3)
}
assert.equal(recommendedTrack('stage-1:vectors'),'foundation')
assert.equal(recommendedTrack('stage-12:advanced-practicum'),'advanced')
assert.equal(recommendedTrack('fs:07-02'),'models')
assert.equal(recommendedTrack('fs:19-87'),'advanced')
assert.equal(recommendedTrack('agentic:30'),'agents')
assert.equal(recommendedTrack('fs:99-01'),undefined)
console.log('Knowledge transfer scoring, missing evidence, malformed storage and non-compensating gates passed')
