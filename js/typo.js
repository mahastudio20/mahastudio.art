/* Typography: keep short words with the next word and numbers with their units (non-breaking spaces), so no line ends on "в", "и", "для", "а не". */
window.MAHA_TYPO=function(){
  var short='(?:в|во|и|к|ко|с|со|у|о|об|а|но|на|не|ни|по|за|из|от|до|для|без|при|над|под|или|же|ли|бы|ва|бо|ба|аз|то|ки|дар|a|an|the|of|in|to|by|on|at|or|and|for|with|I)';
  var reWord=new RegExp('(^|[\\s\\u00A0(«"„])('+short+') ','gi');
  var w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT,null), n, list=[];
  while(n=w.nextNode()){ var p=n.parentElement; if(!p||p.closest('script,style,svg,input,textarea')) continue; list.push(n); }
  list.forEach(function(n){
    var s=n.nodeValue, o=s;
    s=s.replace(reWord,function(m,a,b){ return a+b+' '; }).replace(reWord,function(m,a,b){ return a+b+' '; });
    s=s.replace(/ (—|–)/g,' $1');
    s=s.replace(/(\d) (млн|тыс|смн|с|лет|кадр|%|M|K)/g,'$1 $2');
    s=s.replace(/(\d)\s?([–-])\s?(\d)/g,'$1\u2060$2\u2060$3');
    s=s.replace(/(^|[^A-Za-zА-Яа-яЁё])(AI|3D|TV|ТВ)-(?=[A-Za-zА-Яа-яЁё])/g,'$1$2\u2011');
    if(s!==o) n.nodeValue=s;
  });
};
window.MAHA_TYPO();
