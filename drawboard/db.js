export var qr = {
    langsTotalDB:[1072,0,0,0,0],
    langAvail:['-es','-de','-fr','-it','-sv'],
    cstyle:false,
    initcstyle:function(){
        if(qr.cstyle!==false) return;
        qr.cstyle = document.createElement("link");
        qr.cstyle.rel = "stylesheet";
        qr.cstyle.href = storyline.jsonUrl+'./drawboard/dbard.css';
        document.head.appendChild(qr.cstyle);
    },
    initPool:function(pdb){
        qr.initcstyle();
        
        var tidx = qr.langAvail.indexOf(jve.foclang);
        if(tidx === -1){
            return false;
        }
        qr.totalDB = qr.langsTotalDB[tidx];
        if(qr.totalDB == 0){
            return 0;
        }
        if (!pdb || pdb.length === 0 || pdb.length >= qr.totalDB) {
            qr.pool = Array.from({ length: qr.totalDB }, function(_, i) { return i; });
            return true;
        }
        var excluded = new Set(pdb.map(function(item) { return parseInt(item[0]); }));
        qr.pool = [];
        for (var i = 0; i < qr.totalDB; i++) {
            if (!excluded.has(i)) {
                qr.pool.push(i);
            }
        }
        return true;
    }, 
    firstimer:true,
    getDB:function(){
        var x,y;
        if(this.firstimer){
            this.firstimer=!this.firstimer;
            x = jve.dbF.qr.pool.length-1;
        }
        else
            x = jve.getrand(0,jve.dbF.qr.pool.length);
            
        y = jve.dbF.qr.pool[x];
        
        if(y>1000) y = 'e/'+y;
        else if(y>800) y = 'd/'+y;
        else if(y>600) y = 'c/'+y;
        else if(y>400) y = 'b/'+y;
        else if(y>200) y = 'a/'+y;
        
        qr.pool.splice(x,1);
        if(!qr.pool.length){
            qr.initPool();
        }
        return y;
    },
    stopTyping:function(){
        clearTimeout(qr.timers[0]);clearTimeout(qr.timers[1]);
        qrt.ongoinganimId = false;
        setTimeout(function(){
            $('.mergershirt').remove();
            for(let i=0;i<qr.vocabtext.length;i++){
                $('#text_3').append(qr.vocabtext[i]);
            }
            $('.mergershirt').children().addClass('ok');
            
            if(qr.timers[2] == 'trans'){
                qr.timers[2] = false;
                qr.resetbtn();
            }
        },600);
    },
    pf:function(e){
        if(e.which == 32 && e.ctrlKey){
            apn.tn();return;
        }
        if(e.key=='Escape'){
            if(qrt.ongoinganimId){
                qr.stopTyping(false);
                return;
            }
            qr.resetDB(0);
            return;
        }
        if(e.key == 'PageDown' && isNaN(qr.currentDrawBard)){
            qr.nextPage();
            return;
        }
        if(e.key == 'PageUp' && isNaN(qr.currentDrawBard)){
            qr.prevPage();
            return;
        }
        if(e.key=='F1'){
            if(isNaN(qr.currentDrawBard)){
                qr.tpage();
            }
            else{
                if(qrt.ongoinganimId){
                    qr.timers[2] = 'trans';
                    qr.stopTyping(true);   
                }
                else{
                    qr.switchLang();
                }    
            }
            return;
        }
        if(e.key=='F2'){
            if(isNaN(qr.currentDrawBard))
                qr.nextPage();
            else
                qr.nextSet();
        }
    },
    resetDB:function(cb){
        qrt.ongoinganimId = false;
        qr.vocabtext = [];
        delete qr.dbset;
        $('body').removeClass('pending');
        $('#text_3').removeClass('ok').html(jve.drawbardinit[0]).css('transform','');
        if(jve.drawbardinit[1]!==false){
            if(jve.drawbardinit[1] === 0){
                storyline.resumeSt();
            }
            else
                $('body').append(jve.drawbardinit[1]);
        }
        jve.drawbardinit = false;
        switch (cb) {
            case 0:
                if(typeof $('#converse')[0] === 'undefined')
                    storyline.storyOptions();
            break;
            case 1:
                setTimeout(function() {jve.drawbard();}, 300);
            break;
            default:
        }
    },
    draw:function(){
        if(!qrt.ongoinganimId) return;
        qr.idx++;
        
        if(qr.idx >= qr.vocabtext.length) return;
        $('body').addClass('pending');
        $('#text_3').addClass('ok').append(qr.vocabtext[qr.idx]);
        qr.currentx = $('.mergershirt').eq($('.mergershirt').length-1)[0];
        qr.queue = [];
        if($(qr.currentx).children().length)
            $.each($(qr.currentx).children(),function(i,a){
                qr.queue[qr.queue.length] = a;
            });
        else
            qr.queue[qr.queue.length] = $(qr.currentx)[0];
            
        if($(qr.currentx)[0].className.indexOf('wspeed')!==-1){
            qrt.speed = parseInt($(qr.currentx)[0].className.split('wspeed_')[1]);
        }
        else{
            qrt.speed = qrt.defaultspeed;
        }
            
        qr.idx_ = 0;qr.draw_();
    },
    draw_:function(){
        if(!qrt.ongoinganimId) return;
        qrt.typing($(qr.queue[qr.idx_])[0]);
    },
    perworddelay:90,
    typecb:function(){
        if(!qrt.ongoinganimId) return;
        if(qr.idx_ == qr.queue.length-1){ qr.timers[0] = setTimeout(function() { if(!qrt.ongoinganimId) { return;} qr.draw();}, 1000);  return; }
        qr.idx_++; qr.timers[1] = setTimeout(qr.draw_, qr.perworddelay);
    },
    timers:[false,false,false,false],
    customfn:function(){},
    storybookbm:false,
    cstorybookbm:false,
    getstorybookbm:function(link){
        qr.cstorybookbm = false;
        if(qr.storybookbm === false){
            qr.storybookbm = jve.localstorage.getItem('storybookbm');
            if(qr.storybookbm == null){qr.storybookbm = [{name:link,bm:0}]; qr.cstorybookbm = 0; return 0;}
            else qr.storybookbm = JSON.parse(qr.storybookbm);
        }
        for(var i=0;i<qr.storybookbm.length;i++){
            if(qr.storybookbm[i].name == link){
                qr.cstorybookbm = i;
                return qr.storybookbm[i].bm;
            }
        }
        qr.cstorybookbm = qr.storybookbm.length;
        qr.storybookbm[qr.cstorybookbm] = {name:link,bm:0};
        return 0;
    },
    setstorybookbm:function(){
        $('#progressindicator').css('width',(((qr.currentdbsetidx+1)/qr.dbset.length)*100)+'%');
        qr.storybookbm[qr.cstorybookbm].bm = qr.currentdbsetidx;
        jve.localstorage.setItem('storybookbm',JSON.stringify(qr.storybookbm));
    },
    initBook:function(dbset,link){
        qr.currentDrawBard = link;
        qr.dbset = dbset;
        qr.currentdbsetidx = qr.getstorybookbm(link);
        qr.currentdbset = qr.dbset[qr.currentdbsetidx];
        qr.vocabtext = qr.currentdbset.vt;
        $('#progressindicator').css('width',(((qr.currentdbsetidx)/qr.dbset.length)*100)+'%');
        qr.tellAStory();
    },
    tellAStory:function(){
        $('#text_3').html(qr.currentdbset.dbbg+qr.currentdbset.dbbtn);
        $('#dbbutton').on('click',function(e){
            e.stopPropagation();e.preventDefault();
            qr.tpage();
        });
        $('#dbbutton').on('contextmenu',function(e){
            e.stopPropagation();e.preventDefault();
            qr.nextPage();
        });
        $('body').addClass('pending');
        $('#text_3').addClass('ok');
        qr.drawPage();
    },
    prevPage:function(){
        qr.currentdbsetidx--;
        if(qr.currentdbsetidx==-1){
            qr.currentdbsetidx=qr.dbset.length-1;
        }
        qr.setstorybookbm();
        qr.currentdbset = qr.dbset[qr.currentdbsetidx];
        qr.vocabtext = qr.currentdbset.vt;
        qr.tellAStory();
    },
    nextPage:function(){
        qr.currentdbsetidx++;
        if(qr.currentdbsetidx == qr.dbset.length){
            qr.currentdbsetidx=0;
        }
        qr.setstorybookbm();
        qr.currentdbset = qr.dbset[qr.currentdbsetidx];
        qr.vocabtext = qr.currentdbset.vt;
        qr.tellAStory();
    },
    tpage:function(){
        $('.mergershirt').remove();
        qr.transmode = !qr.transmode;
        if(qr.transmode){
            qr.texttype = 'english';
            qr.vocabtext = qr.currentdbset.vte;
        }
        else{qr.texttype = 'foreign'; qr.vocabtext = qr.currentdbset.vt;}
        qr.drawPage();
    },
    drawPage:function(){
        for(var i=0;i<qr.vocabtext.length;i++){
            $('#text_3').append(qr.vocabtext[i]);
            qr.currentx = $('.mergershirt').eq($('.mergershirt').length-1)[0];
            $(qr.currentx).addClass('ok');
        }
        xclicker.equip();
    },
    init:function(dbset,link,defspeed){
        qr.currentDrawBard = link;
        qrt.defaultspeed = defspeed;
        if(typeof $('#canvaswrapper')[0] !== 'undefined') return;
        qr.dbset = dbset;
        qr.customfn();
        qr.transmode = false;
        
        qr.currentdbsetidx = 0;
        qr.currentdbset = qr.dbset[qr.currentdbsetidx];
        qr.vocabtext = qr.currentdbset.vt;
        qrt.ongoinganimId = true;
        
        qr.start();
    },
    nextSet:function(){
        qrt.ongoinganimId = false;
        setTimeout(function() {
            if(qr.dbset.length==1){
                qr.resetDB(1);
                return;
            }
            qr.currentdbsetidx++;
            if(qr.currentdbsetidx == qr.dbset.length){
                qr.resetDB(1);
                return;
            }
            qr.currentdbset = qr.dbset[qr.currentdbsetidx];
            qr.vocabtext = qr.currentdbset.vt;
            qrt.ongoinganimId = true;
            qr.start();
        }, 300);
    },
    start:function(){
        $('#text_3').html(qr.currentdbset.dbbg+qr.currentdbset.dbbtn);
        $('#dbbutton').on('click',function(e){
            e.stopPropagation();e.preventDefault();
            qr.resetbtn();
        });
        $('#dbbutton').on('contextmenu',function(e){
            e.stopPropagation();e.preventDefault();
            qr.nextSet();
        });
        qr.idx = -1;qr.draw();
    },
    texttype:'foreign',
    resetbtn:function(){
        qrt.ongoinganimId = false;
        clearTimeout(qr.timers[0]);clearTimeout(qr.timers[1]);
        setTimeout(function() {
            qr.switchLang();
        }, 600);
    },
    switchLang:function(){
        qrt.ongoinganimId = true;
        qr.transmode = !qr.transmode;
        if(qr.transmode){
            qr.texttype = 'english';
            qr.vocabtext = qr.currentdbset.vte;
        }
        else{qr.texttype = 'foreign'; qr.vocabtext = qr.currentdbset.vt;}
        qr.start();
    }
};
export var qrt = {
    ongoinganimId:false,
    text:[],
    el:1,
    typed:'',
    typing:function(el){
        if(!qrt.ongoinganimId) return;
        qrt.el = el;
        qrt.text=$(el).html().match(/<[^>]+>|[^<]/g) || [];
        qrt.typed = '';
        
        $(el).html('').addClass('ok');
        qrt.ax = [performance.now(),0];
        requestAnimationFrame(qrt.typing_);
    },
    ax:[],
    defaultspeed:20,
    speed:20,
    typing_:function(t){
        if(!qrt.ongoinganimId) return;
        qrt.ax[1] = t-qrt.ax[0];
        if(qrt.ax[1]< qrt.speed){
            requestAnimationFrame(qrt.typing_);return;
        }
        qrt.ax[0] = t;
        qrt.typed+=qrt.text[0];
        $(qrt.el).html(qrt.typed);
        qrt.text.splice(0,1);
        if(qrt.text.length){
            requestAnimationFrame(qrt.typing_);
        }
        else{
            qr.typecb();
        }
    }
};
export var xclicker = {
    equip:function(){
        $.each( $('.mergershirt'),function(i,a){
            xclicker.wrapTextNodes(a);
        });
        $('.xclick').on('click',function(e){
            e.stopPropagation();
            if(e.ctrlKey){
                let x = this.innerHTML;
                let y = this;
                while(typeof $(y).next()[0] !== 'undefined'){
                    y = $(y).next()[0];
                    if (y.className.indexOf('xclick') === -1 ) {
                        break;
                    }
                    x += ' '+ y.innerHTML;
                    if(y.innerHTML.endsWith('.') || y.innerHTML.endsWith('?') || y.innerHTML.endsWith('!')  ){
                        break;
                    }
                }
                y = this;
                while(typeof $(y).prev()[0] !== 'undefined'){
                    y = $(y).prev()[0];
                    if (y.className.indexOf('xclick') === -1 ) {
                        break;
                    }
                    if(y.innerHTML.endsWith('.') || y.innerHTML.endsWith('?') || y.innerHTML.endsWith('!')  ){
                        break;
                    }
                    x = y.innerHTML+ ' '+ x;
                }
                let z = x.split(' ');
                let j = '';
                for(var i=0;i<z.length;i++){
                    if(j.indexOf('#'+z[i]+tmlbr) !== -1) continue;
                    j+= '#'+z[i]+tmlbr;
                }
                storyline.cptxt(x+tmlbr+tmlbr+j,false);
            }
        });
    },
    wrapTextNodes:function(element) {
        $(element).contents().each(function() {
            if (this.nodeType === 3) {
                let text = this.nodeValue;
                if (!text.trim()) return;
                
                let wrapped = text.split(/\s+/).map(word => {
                    return word ? `<span class="xclick">${word}</span>` : '';
                }).join(' ');
                
                $(this).replaceWith(wrapped);
            } else if (this.nodeType === 1) {
                // Recurse into child element tags (e.g., p, div, span)
                xclicker.wrapTextNodes(this);
            }
        });
    }
};