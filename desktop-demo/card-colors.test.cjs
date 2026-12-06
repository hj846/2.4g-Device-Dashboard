const assert=require('node:assert/strict'),{test}=require('node:test');
const {resolve,schemes,choices}=require('./card-colors.js');
function luminance(hex){const rgb=hex.slice(1).match(/../g).map(h=>parseInt(h,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722}
function contrast(a,b){const x=luminance(a),y=luminance(b);return (Math.max(x,y)+.05)/(Math.min(x,y)+.05)}
test('four palette slots and readable device palettes',()=>{assert.equal(choices.length,4);for(const [name,bg,line,text] of Object.values(schemes)){assert(contrast(bg,line)>=3,name+' line contrast');assert(contrast(bg,text)>=4.5,name+' text contrast')}});
test('device color overrides brand, chromatic accents override neutrals, unknown falls back',()=>{
 assert.equal(resolve({brandKey:'RAZER'},{color:'White'}).key,'white');
 assert.equal(resolve({brandKey:'RAPOO'},{color:'Black_Gray_Green'}).key,'green');
 assert.equal(resolve({brandKey:'RAZER'},{}).key,'green');
 assert.equal(resolve({brandKey:'RAZER'},{color:'Unspecified'}).source,'品牌');
 assert.equal(resolve({brandKey:'UNKNOWN'},{}).key,'gray');
 assert.notDeepEqual(resolve({brandKey:'LOGITECH'},{color:'White'}),resolve({brandKey:'LOGITECH'},{color:'Black'}));
});
