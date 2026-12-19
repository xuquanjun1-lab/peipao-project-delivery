import {test} from 'node:test';import assert from 'node:assert/strict';import {initial,generate,validate,addDays} from '../core.js';
test('作业占满预算时不增加任务',()=>assert.equal(generate(initial(),'2026-12-21',100).tasks.length,0));
test('疲惫时任务不超过10分钟',()=>assert.ok(generate(initial(),'2026-12-21',0,'疲惫').tasks.reduce((n,t)=>n+t.minutes,0)<=10));
test('优先到期卡点，排除未来与已巩固卡点',()=>{const s=initial();s.weaknesses=[{id:'a',subject:'数学',topic:'进位',due:'2026-12-20',resolved:false},{id:'b',subject:'语文',topic:'字词',due:'2027-01-01',resolved:false}];const p=generate(s,'2026-12-21');assert.equal(p.tasks[0].weaknessId,'a');assert.ok(!p.tasks.some(t=>t.weaknessId==='b'));assert.ok(p.tasks.reduce((n,t)=>n+t.minutes,0)<=s.settings.weekday)});
test('备份校验拒绝异常结构',()=>{assert.deepEqual(validate(initial()).version,1);assert.throws(()=>validate({version:1}));const s=initial();s.settings.weekday=-1;assert.throws(()=>validate(s))});
test('跨年日期正确',()=>assert.equal(addDays('2026-12-31',1),'2027-01-01'));
