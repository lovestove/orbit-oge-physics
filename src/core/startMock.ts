import { get, getMath, save, saveMath } from '../store'
import { topics, spec } from '../content'
import { forecast } from '../model'
import { mathExamSpec } from '../subjects/mathematics/examSpec'
import { forecastMath } from '../subjects/mathematics/model'
import { comparableControls, predictionTopics, stampMock, type ForecastSnapshot } from './controlEvidence'
import type { SubjectId } from './subjects'

/** Spend a protected form on opening, even if abandoned. Resuming a draft does not re-open it. */
export function beginMock(subject:SubjectId, id:string, protectedForm:boolean, familiar:boolean, at=Date.now()) {
  const physics=subject==='physics', root=get(), m=getMath(), data=physics?root:m, max=physics?spec.max:mathExamSpec.max
  const prior=data.exams, topicsSeen=predictionTopics(data.log.filter(e=>e.at<=at))
  const valid=physics?comparableControls(root.exams,max,at):comparableControls(m.exams,max,at)
  const f=physics?forecast(topics,root,spec,at):forecastMath(m,at)
  const before:ForecastSnapshot={at,model:'local-v2',max,topics:topicsSeen,controls:valid.length}
  if(f&&topicsSeen>=10) {
    before.range=[f.range[0],f.range[1]];before.center=f.median
  }
  const opened=data.controlExposures||[], mock=stampMock(id,protectedForm?'holdout':'training',opened,prior,before,familiar)
  if(protectedForm&&!opened.some(x=>x.formId===id)) {
    const controlExposures=[...opened,{formId:id,at}]
    if(physics)save({controlExposures});else saveMath({controlExposures})
  }
  return mock
}
