(function(root){
 const schemes={
  white:['瓷白','#e9e7e0','#353d49','#252d38','#c7c6bf'],
  black:['石墨','#252a32','#c9d3df','#f1f3f6','#11161e'],
  gray:['钛灰','#dce1e5','#42566a','#253544','#bbc6cf'],
  blue:['雾蓝','#e0eaf4','#315e93','#243e60','#bbcddd'],
  purple:['丁香','#eae2f2','#72558d','#49365e','#ccbcde'],
  pink:['蔷薇','#f1e1e7','#954d70','#63364b','#d8b9c6'],
  green:['松绿','#182e28','#9dd0ae','#e1eee6','#0e211a'],
  mint:['薄荷','#deeee5','#367765','#234d40','#b6d3c4'],
  yellow:['青柠','#292e1c','#d6e58c','#edf0db','#171d0d'],
  orange:['琥珀','#38291f','#efb479','#f5e8d9','#21170f'],
  red:['绯红','#361f28','#ec97aa','#f6e3e9','#210e17'],
  cyan:['冰川','#dceff0','#28727b','#244d53','#b2d3d6']
 };
 // Brand-inspired UI accents, not a claim about official brand standards.
 const brands={LOGITECH:'cyan',RAZER:'green',RAPOO:'blue',MCHOSE:'orange',ATK:'red',AULA:'purple',STEELSERIES:'orange',HYPERX:'red',XIAOMI:'orange',MORKBLADE:'gray',KEYCHRON:'red'};
 function resolve(device,picture){
  const color=String(picture.color||'').toLowerCase();let key;
  // Chromatic accents take priority in multicolour names such as Black_Gray_Green.
  for(const [name,pattern] of [['mint',/mint|薄荷/],['pink',/pink|raspberry|玫|粉/],['purple',/lilac|purple|lavender|magenta|紫|品红/],['cyan',/cyan|teal|青蓝/],['blue',/blue|iridescent|蓝/],['green',/green|绿/],['yellow',/yellow|lime|黄/],['orange',/orange|橙/],['red',/red|crimson|红/],['white',/white|ivory|白/],['gray',/gr[ae]y|silver|灰|银/],['black',/black|黑/]])if(pattern.test(color)){key=name;break}
  const source=key?'设备':'品牌';key=key||brands[String(device.brandKey||'').toUpperCase()]||'gray';
  const [name,background,line,text,plate]=schemes[key];
  return {name,source,background,line,text,plate,key};
 }
 const api={resolve,schemes,choices:['pale','blue','black','device']};
 if(typeof module!=='undefined')module.exports=api;else root.cardColorRules=api;
})(typeof window==='undefined'?globalThis:window);
