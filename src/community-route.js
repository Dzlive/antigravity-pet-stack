// SPDX-License-Identifier: GPL-3.0-only
// Community builds never assume a command line tool or a provider account.
function instructions(chain){
 const steps=chain.map((i,n)=>{
   const role=n===chain.length-1?'负责执行任务并核对结果':n===0?'先做规划，交付步骤与验收标准':'复核并完善上一步的方案'
   return (n+1)+'. '+names[i]+' '+role
 })
 return '【宠物接力 · '+chain.map(i=>names[i]).join(' → ')+'】\n'+steps.join('。\n')+
   '。\n仅使用当前会话中已配置并获准使用的模型和工具，依序把实际结果传给下一位。缺少入口或权限时暂停说明，不模拟调用。\n【任务】　'
}
