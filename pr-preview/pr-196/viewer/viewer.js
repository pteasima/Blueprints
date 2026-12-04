import{a as Du,b as Iu,d as Lu,e as Hu,f as Ou}from"./chunks/chunk-H2HPEB4N.js";import{a as gi,b as Zs,d as Nu,e as Ys,f as Qs,g as Js}from"./chunks/chunk-GZYIGRRK.js";import{a as Pt,b as mu,c as gu,d as yu,g as $s,h as bu,i as xu,j as wu,k as di,l as jn,m as Eu}from"./chunks/chunk-GCH6QGO3.js";import{a as hi,b as Pu,c as mi,d as Cu,e as De,f as Xs}from"./chunks/chunk-WSFECWAF.js";import{$ as Ke,$a as au,A as Bl,B as ti,C as sr,Ca as Jl,D as zl,E as Bs,Ea as Hn,F as Fl,G as ni,H as ar,Ha as eu,I as Vl,Ia as Us,J as Nt,Ja as Gn,K as Bt,Ka as Ht,L as Ln,La as bt,M as Je,Ma as tu,N as lt,Na as nu,O as D,Oa as Ws,P as oi,Pa as Gs,Q as zs,Qa as js,R as Fs,Ra as ou,S as Po,Sa as ru,T as ao,Ta as qs,U as vt,Ua as li,Va as iu,W as cr,Wa as ui,X as Fe,Xa as su,Y as it,Ya as fi,Z as Yt,Za as Do,_ as Ul,_a as lo,a as io,aa as yt,ab as Io,b as so,ba as co,bb as cu,c as Rl,ca as Co,cb as lu,d as rr,da as zt,db as uu,e as kl,ea as Vs,eb as ur,f as Et,fa as ln,fb as Lo,g as ir,ga as lr,gb as fr,h as Qr,ha as ri,hb as fu,i as Pl,j as Jr,jb as du,k as Ls,ka as Wl,kb as dr,l as Ro,la as Mt,lb as pr,m as Cl,ma as Ge,mb as pu,n as Hs,na as Gl,nb as hu,o as Os,oa as jl,p as Dl,pa as ql,q as ei,qa as ii,r as xn,ra as si,s as Il,sa as $l,t as Ll,ta as Kl,u as ko,ua as Xl,v as Hl,va as Zl,w as Ol,wa as Yl,x as In,xa as Ql,y as Nl,ya as ai,z as Ns,za as ci}from"./chunks/chunk-ISXNNX5Q.js";import{b as vu,c as Mu,d as Tu,e as Ks,f as Su,g as Au,h as pi,i as _u,j as Ru,k as ku}from"./chunks/chunk-ZGVW3PNK.js";var Bu={type:"change"},ta={type:"start"},Fu={type:"end"},yi=new Wl,zu=new lr,vh=Math.cos(70*Ln.DEG2RAD),xt=new D,Ft=2*Math.PI,je={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},ea=1e-6,bi=class extends du{constructor(e,n=null){super(e,n),this.state=je.NONE,this.target=new D,this.cursor=new D,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:io.ROTATE,MIDDLE:io.DOLLY,RIGHT:io.PAN},this.touches={ONE:so.ROTATE,TWO:so.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new D,this._lastQuaternion=new lt,this._lastTargetPosition=new D,this._quat=new lt().setFromUnitVectors(e.up,new D(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new fr,this._sphericalDelta=new fr,this._scale=1,this._panOffset=new D,this._rotateStart=new Je,this._rotateEnd=new Je,this._rotateDelta=new Je,this._panStart=new Je,this._panEnd=new Je,this._panDelta=new Je,this._dollyStart=new Je,this._dollyEnd=new Je,this._dollyDelta=new Je,this._dollyDirection=new D,this._mouse=new Je,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=Th.bind(this),this._onPointerDown=Mh.bind(this),this._onPointerUp=Sh.bind(this),this._onContextMenu=Dh.bind(this),this._onMouseWheel=Rh.bind(this),this._onKeyDown=kh.bind(this),this._onTouchStart=Ph.bind(this),this._onTouchMove=Ch.bind(this),this._onMouseDown=Ah.bind(this),this._onMouseMove=_h.bind(this),this._interceptControlDown=Ih.bind(this),this._interceptControlUp=Lh.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=je.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Bu),this.update(),this.state=je.NONE}pan(e,n){this._pan(e,n),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let n=this.object.position;xt.copy(n).sub(this.target),xt.applyQuaternion(this._quat),this._spherical.setFromVector3(xt),this.autoRotate&&this.state===je.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let o=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(o)&&isFinite(r)&&(o<-Math.PI?o+=Ft:o>Math.PI&&(o-=Ft),r<-Math.PI?r+=Ft:r>Math.PI&&(r-=Ft),o<=r?this._spherical.theta=Math.max(o,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(o+r)/2?Math.max(o,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let s=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=s!=this._spherical.radius}if(xt.setFromSpherical(this._spherical),xt.applyQuaternion(this._quatInverse),n.copy(this.target).add(xt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let s=null;if(this.object.isPerspectiveCamera){let c=xt.length();s=this._clampDistance(c*this._scale);let l=c-s;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),i=!!l}else if(this.object.isOrthographicCamera){let c=new D(this._mouse.x,this._mouse.y,0);c.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=l!==this.object.zoom;let u=new D(this._mouse.x,this._mouse.y,0);u.unproject(this.object),this.object.position.sub(u).add(c),this.object.updateMatrixWorld(),s=xt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;s!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position):(yi.origin.copy(this.object.position),yi.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(yi.direction))<vh?this.object.lookAt(this.target):(zu.setFromNormalAndCoplanarPoint(this.object.up,this.target),yi.intersectPlane(zu,this.target))))}else if(this.object.isOrthographicCamera){let s=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),s!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>ea||8*(1-this._lastQuaternion.dot(this.object.quaternion))>ea||this._lastTargetPosition.distanceToSquared(this.target)>ea?(this.dispatchEvent(Bu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Ft/60*this.autoRotateSpeed*e:Ft/60/60*this.autoRotateSpeed}_getZoomScale(e){let n=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*n)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,n){xt.setFromMatrixColumn(n,0),xt.multiplyScalar(-e),this._panOffset.add(xt)}_panUp(e,n){this.screenSpacePanning===!0?xt.setFromMatrixColumn(n,1):(xt.setFromMatrixColumn(n,0),xt.crossVectors(this.object.up,xt)),xt.multiplyScalar(e),this._panOffset.add(xt)}_pan(e,n){let o=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;xt.copy(r).sub(this.target);let i=xt.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/o.clientHeight,this.object.matrix),this._panUp(2*n*i/o.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/o.clientWidth,this.object.matrix),this._panUp(n*(this.object.top-this.object.bottom)/this.object.zoom/o.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,n){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let o=this.domElement.getBoundingClientRect(),r=e-o.left,i=n-o.top,s=o.width,c=o.height;this._mouse.x=r/s*2-1,this._mouse.y=-(i/c)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let n=this.domElement;this._rotateLeft(Ft*this._rotateDelta.x/n.clientHeight),this._rotateUp(Ft*this._rotateDelta.y/n.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let n=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Ft*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),n=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Ft*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),n=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Ft*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),n=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Ft*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),n=!0;break}n&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),o=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateStart.set(o,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),o=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._panStart.set(o,r)}}_handleTouchStartDolly(e){let n=this._getSecondPointerPosition(e),o=e.pageX-n.x,r=e.pageY-n.y,i=Math.sqrt(o*o+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let o=this._getSecondPointerPosition(e),r=.5*(e.pageX+o.x),i=.5*(e.pageY+o.y);this._rotateEnd.set(r,i)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let n=this.domElement;this._rotateLeft(Ft*this._rotateDelta.x/n.clientHeight),this._rotateUp(Ft*this._rotateDelta.y/n.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),o=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._panEnd.set(o,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let n=this._getSecondPointerPosition(e),o=e.pageX-n.x,r=e.pageY-n.y,i=Math.sqrt(o*o+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let s=(e.pageX+n.x)*.5,c=(e.pageY+n.y)*.5;this._updateZoomParameters(s,c)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let n=0;n<this._pointers.length;n++)if(this._pointers[n]==e.pointerId){this._pointers.splice(n,1);return}}_isTrackingPointer(e){for(let n=0;n<this._pointers.length;n++)if(this._pointers[n]==e.pointerId)return!0;return!1}_trackPointer(e){let n=this._pointerPositions[e.pointerId];n===void 0&&(n=new Je,this._pointerPositions[e.pointerId]=n),n.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let n=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[n]}_customWheelEvent(e){let n=e.deltaMode,o={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(n){case 1:o.deltaY*=16;break;case 2:o.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(o.deltaY*=10),o}};function Mh(t){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(t.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(t)&&(this._addPointer(t),t.pointerType==="touch"?this._onTouchStart(t):this._onMouseDown(t),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function Th(t){this.enabled!==!1&&(t.pointerType==="touch"?this._onTouchMove(t):this._onMouseMove(t))}function Sh(t){switch(this._removePointer(t),this._pointers.length){case 0:this.domElement.releasePointerCapture(t.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Fu),this.state=je.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],n=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:n.x,pageY:n.y});break}}function Ah(t){let e;switch(t.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case io.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(t),this.state=je.DOLLY;break;case io.ROTATE:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=je.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=je.ROTATE}break;case io.PAN:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=je.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=je.PAN}break;default:this.state=je.NONE}this.state!==je.NONE&&this.dispatchEvent(ta)}function _h(t){switch(this.state){case je.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(t);break;case je.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(t);break;case je.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(t);break}}function Rh(t){this.enabled===!1||this.enableZoom===!1||this.state!==je.NONE||(t.preventDefault(),this.dispatchEvent(ta),this._handleMouseWheel(this._customWheelEvent(t)),this.dispatchEvent(Fu))}function kh(t){this.enabled!==!1&&this._handleKeyDown(t)}function Ph(t){switch(this._trackPointer(t),this._pointers.length){case 1:switch(this.touches.ONE){case so.ROTATE:if(this.enableRotate===!1){this.state=je.NONE;break}this._handleTouchStartRotate(t),this.state=je.TOUCH_ROTATE;break;case so.PAN:if(this.enablePan===!1){this.state=je.NONE;break}this._handleTouchStartPan(t),this.state=je.TOUCH_PAN;break;default:this.state=je.NONE}break;case 2:switch(this.touches.TWO){case so.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(t),this.state=je.TOUCH_DOLLY_PAN;break;case so.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(t),this.state=je.TOUCH_DOLLY_ROTATE;break;default:this.state=je.NONE}break;default:this.state=je.NONE}this.state!==je.NONE&&this.dispatchEvent(ta)}function Ch(t){switch(this._trackPointer(t),this.state){case je.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(t),this.update();break;case je.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(t),this.update();break;case je.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(t),this.update();break;case je.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(t),this.update();break;default:this.state=je.NONE}}function Dh(t){this.enabled!==!1&&t.preventDefault()}function Ih(t){t.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Lh(t){t.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var xi=class extends Yt{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new ci;e.deleteAttribute("uv");let n=new Ht({side:kl}),o=new Ht,r=new fi(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new Ge(e,n);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let s=new si(e,o,6),c=new cr;c.position.set(-10.906,2.009,1.846),c.rotation.set(0,-.195,0),c.scale.set(2.328,7.905,4.651),c.updateMatrix(),s.setMatrixAt(0,c.matrix),c.position.set(-5.607,-.754,-.758),c.rotation.set(0,.994,0),c.scale.set(1.97,1.534,3.955),c.updateMatrix(),s.setMatrixAt(1,c.matrix),c.position.set(6.167,.857,7.803),c.rotation.set(0,.561,0),c.scale.set(3.927,6.285,3.687),c.updateMatrix(),s.setMatrixAt(2,c.matrix),c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),c.updateMatrix(),s.setMatrixAt(3,c.matrix),c.position.set(2.291,-.756,-2.621),c.rotation.set(0,-.286,0),c.scale.set(1.546,1.552,1.496),c.updateMatrix(),s.setMatrixAt(4,c.matrix),c.position.set(-2.193,-.369,-5.547),c.rotation.set(0,.516,0),c.scale.set(3.875,3.487,2.986),c.updateMatrix(),s.setMatrixAt(5,c.matrix),this.add(s);let l=new Ge(e,Ho(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let u=new Ge(e,Ho(50));u.position.set(-16.109,18.021,-8.207),u.scale.set(.1,2.425,2.751),this.add(u);let f=new Ge(e,Ho(17));f.position.set(14.904,12.198,-1.832),f.scale.set(.15,4.265,6.331),this.add(f);let p=new Ge(e,Ho(43));p.position.set(-.462,8.89,14.52),p.scale.set(4.38,5.441,.088),this.add(p);let h=new Ge(e,Ho(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let m=new Ge(e,Ho(100));m.position.set(0,20,0),m.scale.set(1,.1,1),this.add(m)}dispose(){let e=new Set;this.traverse(n=>{n.isMesh&&(e.add(n.geometry),e.add(n.material))});for(let n of e)n.dispose()}};function Ho(t){return new tu({color:0,emissive:16777215,emissiveIntensity:t})}function Uu(t,e=!1){let n=t[0].index!==null,o=new Set(Object.keys(t[0].attributes)),r=new Set(Object.keys(t[0].morphAttributes)),i={},s={},c=t[0].morphTargetsRelative,l=new zt;l.morphTargetsRelative=c;let u=0;for(let f=0;f<t.length;++f){let p=t[f],h=0,m=0;if(n!==(p.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let y in p.attributes){if(!o.has(y))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have compatible attributes; make sure "'+y+'" attribute exists among all geometries, or in none of them.'),null;i[y]===void 0&&(i[y]=[]),i[y].push(p.attributes[y]),h++}if(h!==o.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of attributes."),null;if(c!==p.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let y in p.morphAttributes){if(!r.has(y))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+".  .morphAttributes must be consistent throughout all geometries."),null;if(p.morphAttributes[y].length!==t[0].morphAttributes[y].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have the same number of morph targets for the "'+y+'" morph attribute.'),null;s[y]===void 0&&(s[y]=[]),s[y].push(p.morphAttributes[y]),m++}if(m!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of morph attributes."),null;if(e){let y;if(n)y=p.index.count;else if(p.attributes.position!==void 0)y=p.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". The geometry must have either an index or a position attribute"),null;l.addGroup(u,y,f),u+=y}}if(n){let f=0,p=[];for(let h=0;h<t.length;++h){let m=t[h].index;for(let y=0;y<m.count;++y)p.push(m.getX(y)+f);f+=t[h].attributes.position.count}l.setIndex(p)}for(let f in i){let p=Vu(i[f]);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" attribute."),null;l.setAttribute(f,p)}for(let f in s){let p=s[f][0].length;if(p!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[f]=[];for(let h=0;h<p;++h){let m=[];for(let g=0;g<s[f].length;++g)m.push(s[f][g][h]);let y=Vu(m);if(!y)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" morphAttribute."),null;l.morphAttributes[f].push(y)}}}return l}function Vu(t){let e,n,o,r=-1,i=0;for(let u=0;u<t.length;++u){let f=t[u];if(e===void 0&&(e=f.array.constructor),e!==f.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(n===void 0&&(n=f.itemSize),n!==f.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(o===void 0&&(o=f.normalized),o!==f.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=f.gpuType),r!==f.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;i+=f.count*n}let s=new e(i),c=new yt(s,n,o),l=0;for(let u=0;u<t.length;++u){let f=t[u];if(f.isInterleavedBufferAttribute){let p=l/n;for(let h=0,m=f.count;h<m;h++)for(let y=0;y<n;y++){let g=f.getComponent(h,y);c.setComponent(h+p,y,g)}}else s.set(f.array,l);l+=f.count*n}return r!==void 0&&(c.gpuType=r),c}function na(t,e){if(e===Fl)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),t;if(e===ar||e===ni){let n=t.getIndex();if(n===null){let i=[],s=t.getAttribute("position");if(s!==void 0){for(let c=0;c<s.count;c++)i.push(c);t.setIndex(i),n=t.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),t}let o=n.count-2,r=[];if(e===ar)for(let i=1;i<=o;i++)r.push(n.getX(0)),r.push(n.getX(i)),r.push(n.getX(i+1));else for(let i=0;i<o;i++)i%2===0?(r.push(n.getX(i)),r.push(n.getX(i+1)),r.push(n.getX(i+2))):(r.push(n.getX(i+2)),r.push(n.getX(i+1)),r.push(n.getX(i)));return r.length/3!==o&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),t.setIndex(r),t.clearGroups(),t}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),t}function Wu(t){let e=new Map,n=new Map,o=t.clone();return Gu(t,o,function(r,i){e.set(i,r),n.set(r,i)}),o.traverse(function(r){if(!r.isSkinnedMesh)return;let i=r,s=e.get(r),c=s.skeleton.bones;i.skeleton=s.skeleton.clone(),i.bindMatrix.copy(s.bindMatrix),i.skeleton.bones=c.map(function(l){return n.get(l)}),i.bind(i.skeleton,i.bindMatrix)}),o}function Gu(t,e,n){n(t,e);for(let o=0;o<t.children.length;o++)Gu(t.children[o],e.children[o],n)}var On=class extends ru{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(n){return new la(n)}),this.register(function(n){return new ua(n)}),this.register(function(n){return new fa(n)}),this.register(function(n){return new wa(n)}),this.register(function(n){return new Ea(n)}),this.register(function(n){return new va(n)}),this.register(function(n){return new pa(n)}),this.register(function(n){return new ha(n)}),this.register(function(n){return new ma(n)}),this.register(function(n){return new ga(n)}),this.register(function(n){return new ca(n)}),this.register(function(n){return new ya(n)}),this.register(function(n){return new da(n)}),this.register(function(n){return new xa(n)}),this.register(function(n){return new ba(n)}),this.register(function(n){return new sa(n)}),this.register(function(n){return new wi(n,ke.EXT_MESHOPT_COMPRESSION)}),this.register(function(n){return new wi(n,ke.KHR_MESHOPT_COMPRESSION)}),this.register(function(n){return new Ma(n)})}load(e,n,o,r){let i=this,s;if(this.resourcePath!=="")s=this.resourcePath;else if(this.path!==""){let u=Io.extractUrlBase(e);s=Io.resolveURL(u,this.path)}else s=Io.extractUrlBase(e);this.manager.itemStart(e);let c=function(u){r?r(u):console.error(u),i.manager.itemError(e),i.manager.itemEnd(e)},l=new qs(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(u){try{i.parse(u,s,function(f){n(f),i.manager.itemEnd(e)},c)}catch(f){c(f)}},o,c)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,n,o,r){let i,s={},c={},l=new TextDecoder;if(typeof e=="string")i=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Xu){try{s[ke.KHR_BINARY_GLTF]=new Ta(e)}catch(p){r&&r(p);return}i=JSON.parse(s[ke.KHR_BINARY_GLTF].content)}else i=JSON.parse(l.decode(e));else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let u=new Ca(i,{path:n||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});u.fileLoader.setRequestHeader(this.requestHeader);for(let f=0;f<this.pluginCallbacks.length;f++){let p=this.pluginCallbacks[f](u);p.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),c[p.name]=p,s[p.name]=!0}if(i.extensionsUsed)for(let f=0;f<i.extensionsUsed.length;++f){let p=i.extensionsUsed[f],h=i.extensionsRequired||[];switch(p){case ke.KHR_MATERIALS_UNLIT:s[p]=new aa;break;case ke.KHR_DRACO_MESH_COMPRESSION:s[p]=new Sa(i,this.dracoLoader);break;case ke.KHR_TEXTURE_TRANSFORM:s[p]=new Aa;break;case ke.KHR_MESH_QUANTIZATION:s[p]=new _a;break;default:h.indexOf(p)>=0&&c[p]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+p+'".')}}u.setExtensions(s),u.setPlugins(c),u.parse(o,r)}parseAsync(e,n){let o=this;return new Promise(function(r,i){o.parse(e,n,r,i)})}};function Hh(){let t={};return{get:function(e){return t[e]},add:function(e,n){t[e]=n},remove:function(e){delete t[e]},removeAll:function(){t={}}}}function st(t,e,n){let o=t.json.materials[e];return o.extensions&&o.extensions[n]?o.extensions[n]:null}var ke={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},sa=class{constructor(e){this.parser=e,this.name=ke.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,n=this.parser.json.nodes||[];for(let o=0,r=n.length;o<r;o++){let i=n[o];i.extensions&&i.extensions[this.name]&&i.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,i.extensions[this.name].light)}}_loadLight(e){let n=this.parser,o="light:"+e,r=n.cache.get(o);if(r)return r;let i=n.json,l=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],u,f=new it(16777215);l.color!==void 0&&f.setRGB(l.color[0],l.color[1],l.color[2],Bt);let p=l.range!==void 0?l.range:0;switch(l.type){case"directional":u=new lo(f),u.target.position.set(0,0,-1),u.add(u.target);break;case"point":u=new fi(f),u.distance=p;break;case"spot":u=new su(f),u.distance=p,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,u.angle=l.spot.outerConeAngle,u.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,u.target.position.set(0,0,-1),u.add(u.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return u.position.set(0,0,0),wn(u,l),l.intensity!==void 0&&(u.intensity=l.intensity),u.name=n.createUniqueName(l.name||"light_"+e),r=Promise.resolve(u),n.cache.add(o,r),r}getDependency(e,n){if(e==="light")return this._loadLight(n)}createNodeAttachment(e){let n=this,o=this.parser,i=o.json.nodes[e],c=(i.extensions&&i.extensions[this.name]||{}).light;return c===void 0?null:this._loadLight(c).then(function(l){return o._getNodeRef(n.cache,c,l)})}},aa=class{constructor(){this.name=ke.KHR_MATERIALS_UNLIT}getMaterialType(){return Mt}extendParams(e,n,o){let r=[];e.color=new it(1,1,1),e.opacity=1;let i=n.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let s=i.baseColorFactor;e.color.setRGB(s[0],s[1],s[2],Bt),e.opacity=s[3]}i.baseColorTexture!==void 0&&r.push(o.assignTexture(e,"map",i.baseColorTexture,Nt))}return Promise.all(r)}},ca=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);return o===null||o.emissiveStrength!==void 0&&(n.emissiveIntensity=o.emissiveStrength),Promise.resolve()}},la=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];if(o.clearcoatFactor!==void 0&&(n.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(n,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(n.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(n,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(n,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let i=o.clearcoatNormalTexture.scale;n.clearcoatNormalScale=new Je(i,i)}return Promise.all(r)}},ua=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return n.diffuseRoughness=o.diffuseRoughnessFactor!==void 0?o.diffuseRoughnessFactor:0,o.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(n,"diffuseRoughnessMap",o.diffuseRoughnessTexture)),Promise.all(r)}},fa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_DISPERSION}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);return o===null||(n.dispersion=o.dispersion!==void 0?o.dispersion:0),Promise.resolve()}},da=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return o.iridescenceFactor!==void 0&&(n.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(n,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(n.iridescenceIOR=o.iridescenceIor),o.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(n,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},pa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_SHEEN}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];if(n.sheenColor=new it(0,0,0),n.sheenRoughness=0,n.sheen=1,o.sheenColorFactor!==void 0){let i=o.sheenColorFactor;n.sheenColor.setRGB(i[0],i[1],i[2],Bt)}return o.sheenRoughnessFactor!==void 0&&(n.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(n,"sheenColorMap",o.sheenColorTexture,Nt)),o.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(n,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},ha=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return o.transmissionFactor!==void 0&&(n.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(n,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},ma=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_VOLUME}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];n.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(n,"thicknessMap",o.thicknessTexture)),n.attenuationDistance=o.attenuationDistance||1/0;let i=o.attenuationColor||[1,1,1];return n.attenuationColor=new it().setRGB(i[0],i[1],i[2],Bt),Promise.all(r)}},ga=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_IOR}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);return o===null||(n.ior=o.ior!==void 0?o.ior:1.5,n.ior===0&&(n.ior=1e3)),Promise.resolve()}},ya=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_SPECULAR}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];n.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(this.parser.assignTexture(n,"specularIntensityMap",o.specularTexture));let i=o.specularColorFactor||[1,1,1];return n.specularColor=new it().setRGB(i[0],i[1],i[2],Bt),o.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(n,"specularColorMap",o.specularColorTexture,Nt)),Promise.all(r)}},ba=class{constructor(e){this.parser=e,this.name=ke.EXT_MATERIALS_BUMP}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return n.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(this.parser.assignTexture(n,"bumpMap",o.bumpTexture)),Promise.all(r)}},xa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return st(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=st(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return o.anisotropyStrength!==void 0&&(n.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(n.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(n,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},wa=class{constructor(e){this.parser=e,this.name=ke.KHR_TEXTURE_BASISU}loadTexture(e){let n=this.parser,o=n.json,r=o.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],s=n.options.ktx2Loader;if(!s){if(o.extensionsRequired&&o.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return n.loadTextureImage(e,i.source,s)}},Ea=class{constructor(e){this.parser=e,this.name=ke.EXT_TEXTURE_WEBP}loadTexture(e){let n=this.name,o=this.parser,r=o.json,i=r.textures[e];if(!i.extensions||!i.extensions[n])return null;let s=i.extensions[n],c=r.images[s.source],l=o.textureLoader;if(c.uri){let u=o.options.manager.getHandler(c.uri);u!==null&&(l=u)}return o.loadTextureImage(e,s.source,l)}},va=class{constructor(e){this.parser=e,this.name=ke.EXT_TEXTURE_AVIF}loadTexture(e){let n=this.name,o=this.parser,r=o.json,i=r.textures[e];if(!i.extensions||!i.extensions[n])return null;let s=i.extensions[n],c=r.images[s.source],l=o.textureLoader;if(c.uri){let u=o.options.manager.getHandler(c.uri);u!==null&&(l=u)}return o.loadTextureImage(e,s.source,l)}},wi=class{constructor(e,n){this.name=n,this.parser=e}loadBufferView(e){let n=this.parser.json,o=n.bufferViews[e];if(o.extensions&&o.extensions[this.name]){let r=o.extensions[this.name],i=this.parser.getDependency("buffer",r.buffer),s=this.parser.options.meshoptDecoder;if(!s||!s.supported){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return i.then(function(c){let l=r.byteOffset||0,u=r.byteLength||0,f=r.count,p=r.byteStride,h=new Uint8Array(c,l,u);return s.decodeGltfBufferAsync?s.decodeGltfBufferAsync(f,p,h,r.mode,r.filter).then(function(m){return m.buffer}):s.ready.then(function(){let m=new ArrayBuffer(f*p);return s.decodeGltfBuffer(new Uint8Array(m),f,p,h,r.mode,r.filter),m})})}else return null}},Ma=class{constructor(e){this.name=ke.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let n=this.parser.json,o=n.nodes[e];if(!o.extensions||!o.extensions[this.name]||o.mesh===void 0)return null;let r=n.meshes[o.mesh];for(let u of r.primitives)if(u.mode!==Qt.TRIANGLES&&u.mode!==Qt.TRIANGLE_STRIP&&u.mode!==Qt.TRIANGLE_FAN&&u.mode!==void 0)return null;let s=o.extensions[this.name].attributes,c=[],l={};for(let u in s)c.push(this.parser.getDependency("accessor",s[u]).then(f=>(l[u]=f,l[u])));return c.length<1?null:(c.push(this.parser.createNodeMesh(e)),Promise.all(c).then(u=>{let f=u.pop(),p=f.isGroup?f.children:[f],h=u[0].count,m=[];for(let y of p){let g=new vt,E=new D,x=new lt,T=new D(1,1,1),A=new si(y.geometry,y.material,h);for(let S=0;S<h;S++)l.TRANSLATION&&E.fromBufferAttribute(l.TRANSLATION,S),l.ROTATION&&x.fromBufferAttribute(l.ROTATION,S),l.SCALE&&T.fromBufferAttribute(l.SCALE,S),A.setMatrixAt(S,g.compose(E,x,T));let v=null;for(let S in l)if(S==="_COLOR_0"){let C=l[S];A.instanceColor=new ii(C.array,C.itemSize,C.normalized)}else if(S!=="TRANSLATION"&&S!=="ROTATION"&&S!=="SCALE"){if(v===null){let I=A.geometry;v=new zt,v.name=I.name;for(let N in I.attributes)v.setAttribute(N,I.attributes[N]);for(let N in I.morphAttributes)v.morphAttributes[N]=I.morphAttributes[N];I.index!==null&&v.setIndex(I.index),v.morphTargetsRelative=I.morphTargetsRelative;for(let N of I.groups)v.addGroup(N.start,N.count,N.materialIndex);I.boundingBox!==null&&(v.boundingBox=I.boundingBox.clone()),I.boundingSphere!==null&&(v.boundingSphere=I.boundingSphere.clone()),v.drawRange.start=I.drawRange.start,v.drawRange.count=I.drawRange.count,v.userData=Object.assign({},I.userData),A.geometry=v}let C=l[S];v.setAttribute(S,new ii(C.array,C.itemSize,C.normalized))}cr.prototype.copy.call(A,y),this.parser.assignFinalMaterial(A),m.push(A)}return f.isGroup?(f.clear(),f.add(...m),f):m[0]}))}},Xu="glTF",hr=12,ju={JSON:1313821514,BIN:5130562},Ta=class{constructor(e){this.name=ke.KHR_BINARY_GLTF,this.content=null,this.body=null;let n=new DataView(e,0,hr),o=new TextDecoder;if(this.header={magic:o.decode(new Uint8Array(e.slice(0,4))),version:n.getUint32(4,!0),length:n.getUint32(8,!0)},this.header.magic!==Xu)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let r=this.header.length-hr,i=new DataView(e,hr),s=0;for(;s<r;){let c=i.getUint32(s,!0);s+=4;let l=i.getUint32(s,!0);if(s+=4,l===ju.JSON){let u=new Uint8Array(e,hr+s,c);this.content=o.decode(u)}else if(l===ju.BIN){let u=hr+s;this.body=e.slice(u,u+c)}s+=c}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Sa=class{constructor(e,n){if(!n)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ke.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=n,this.dracoLoader.preload()}decodePrimitive(e,n){let o=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,s=e.extensions[this.name].attributes,c={},l={},u={};for(let f in s){let p=ka[f]||f.toLowerCase();c[p]=s[f]}for(let f in e.attributes){let p=ka[f]||f.toLowerCase();if(s[f]!==void 0){let h=o.accessors[e.attributes[f]],m=Oo[h.componentType];u[p]=m.name,l[p]=h.normalized===!0}}return n.getDependency("bufferView",i).then(function(f){return new Promise(function(p,h){r.decodeDracoFile(f,function(m){for(let y in m.attributes){let g=m.attributes[y],E=l[y];E!==void 0&&(g.normalized=E)}p(m)},c,u,Bt,h)})})}},Aa=class{constructor(){this.name=ke.KHR_TEXTURE_TRANSFORM}extendTexture(e,n){if((n.texCoord===void 0||n.texCoord===e.channel)&&n.offset===void 0&&n.rotation===void 0&&n.scale===void 0)return e;if(e=e.clone(),n.texCoord!==void 0&&(e.channel=n.texCoord),n.offset!==void 0&&e.offset.fromArray(n.offset),n.rotation!==void 0&&(e.rotation=n.rotation),n.scale!==void 0&&e.repeat.fromArray(n.scale),n.rotation!==void 0){let o=Math.cos(e.rotation),r=Math.sin(e.rotation);e.matrix.set(e.repeat.x*o,e.repeat.y*r,e.offset.x,-e.repeat.x*r,e.repeat.y*o,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},_a=class{constructor(){this.name=ke.KHR_MESH_QUANTIZATION}},Ei=class extends nu{constructor(e,n,o,r){super(e,n,o,r)}copySampleValue_(e){let n=this.resultBuffer,o=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let s=0;s!==r;s++)n[s]=o[i+s];return n}interpolate_(e,n,o,r){let i=this.resultBuffer,s=this.sampleValues,c=this.valueSize,l=c*2,u=c*3,f=r-n,p=(o-n)/f,h=p*p,m=h*p,y=e*u,g=y-u,E=-2*m+3*h,x=m-h,T=1-E,A=x-h+p;for(let v=0;v!==c;v++){let S=s[g+v+c],C=s[g+v+l]*f,I=s[y+v+c],N=s[y+v]*f;i[v]=T*S+A*C+E*I+x*N}return i}},Oh=new lt,Ra=class extends Ei{interpolate_(e,n,o,r){let i=super.interpolate_(e,n,o,r);return Oh.fromArray(i).normalize().toArray(i),i}},Qt={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Oo={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},qu={9728:ko,9729:In,9984:Hl,9985:Nl,9986:Ol,9987:Ns},$u={33071:Il,33648:Ll,10497:xn},oa={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},ka={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},qn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Nh={CUBICSPLINE:void 0,LINEAR:Bs,STEP:zl},ra={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Bh(t){return t.DefaultMaterial===void 0&&(t.DefaultMaterial=new Ht({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:rr})),t.DefaultMaterial}function uo(t,e,n){for(let o in n.extensions)t[o]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[o]=n.extensions[o])}function wn(t,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(t.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function zh(t,e,n){let o=!1,r=!1,i=!1;for(let u=0,f=e.length;u<f;u++){let p=e[u];if(p.POSITION!==void 0&&(o=!0),p.NORMAL!==void 0&&(r=!0),p.COLOR_0!==void 0&&(i=!0),o&&r&&i)break}if(!o&&!r&&!i)return Promise.resolve(t);let s=[],c=[],l=[];for(let u=0,f=e.length;u<f;u++){let p=e[u];if(o){let h=p.POSITION!==void 0?n.getDependency("accessor",p.POSITION):t.attributes.position;s.push(h)}if(r){let h=p.NORMAL!==void 0?n.getDependency("accessor",p.NORMAL):t.attributes.normal;c.push(h)}if(i){let h=p.COLOR_0!==void 0?n.getDependency("accessor",p.COLOR_0):t.attributes.color;l.push(h)}}return Promise.all([Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(u){let f=u[0],p=u[1],h=u[2];return o&&(t.morphAttributes.position=f),r&&(t.morphAttributes.normal=p),i&&(t.morphAttributes.color=h),t.morphTargetsRelative=!0,t})}function Fh(t,e){if(t.updateMorphTargets(),e.weights!==void 0)for(let n=0,o=e.weights.length;n<o;n++)t.morphTargetInfluences[n]=e.weights[n];if(e.extras&&Array.isArray(e.extras.targetNames)){let n=e.extras.targetNames;if(t.morphTargetInfluences.length===n.length){t.morphTargetDictionary={};for(let o=0,r=n.length;o<r;o++)t.morphTargetDictionary[n[o]]=o}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Vh(t){let e,n=t.extensions&&t.extensions[ke.KHR_DRACO_MESH_COMPRESSION];if(n?e="draco:"+n.bufferView+":"+n.indices+":"+ia(n.attributes):e=t.indices+":"+ia(t.attributes)+":"+t.mode,t.targets!==void 0)for(let o=0,r=t.targets.length;o<r;o++)e+=":"+ia(t.targets[o]);return e}function ia(t){let e="",n=Object.keys(t).sort();for(let o=0,r=n.length;o<r;o++)e+=n[o]+":"+t[n[o]]+";";return e}function Pa(t){switch(t){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Uh(t){return t.search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?"image/jpeg":t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?"image/webp":t.search(/\.ktx2($|\?)/i)>0||t.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Wh=new vt,Ca=class{constructor(e={},n={}){this.json=e,this.extensions={},this.plugins={},this.options=n,this.cache=new Hh,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let o=!1,r=-1,i=!1,s=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let c=navigator.userAgent;o=/^((?!chrome|android).)*safari/i.test(c)===!0;let l=c.match(/Version\/(\d+)/);r=o&&l?parseInt(l[1],10):-1,i=c.indexOf("Firefox")>-1,s=i?c.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||o&&r<17||i&&s<98?(this.textureLoader=new li(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new lu(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new qs(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,n){let o=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(s){return s._markDefs&&s._markDefs()}),Promise.all(this._invokeAll(function(s){return s.beforeRoot&&s.beforeRoot()})).then(function(){return Promise.all([o.getDependencies("scene"),o.getDependencies("animation"),o.getDependencies("camera")])}).then(function(s){let c={scene:s[0][r.scene||0],scenes:s[0],animations:s[1],cameras:s[2],asset:r.asset,parser:o,userData:{}};return uo(i,c,r),wn(c,r),Promise.all(o._invokeAll(function(l){return l.afterRoot&&l.afterRoot(c)})).then(function(){for(let l of c.scenes)l.updateMatrixWorld();e(c)})}).catch(n)}_markDefs(){let e=this.json.nodes||[],n=this.json.skins||[],o=this.json.meshes||[];for(let r=0,i=n.length;r<i;r++){let s=n[r].joints;for(let c=0,l=s.length;c<l;c++)e[s[c]].isBone=!0}for(let r=0,i=e.length;r<i;r++){let s=e[r];s.mesh!==void 0&&(this._addNodeRef(this.meshCache,s.mesh),s.skin!==void 0&&(o[s.mesh].isSkinnedMesh=!0)),s.camera!==void 0&&this._addNodeRef(this.cameraCache,s.camera)}}_addNodeRef(e,n){n!==void 0&&(e.refs[n]===void 0&&(e.refs[n]=e.uses[n]=0),e.refs[n]++)}_getNodeRef(e,n,o){if(e.refs[n]<=1)return o;let r=o.clone(),i=(s,c)=>{let l=this.associations.get(s);l!=null&&this.associations.set(c,l);for(let[u,f]of s.children.entries())i(f,c.children[u])};return i(o,r),r.name+="_instance_"+e.uses[n]++,r}_invokeOne(e){let n=Object.values(this.plugins);n.push(this);for(let o=0;o<n.length;o++){let r=e(n[o]);if(r)return r}return null}_invokeAll(e){let n=Object.values(this.plugins);n.unshift(this);let o=[];for(let r=0;r<n.length;r++){let i=e(n[r]);i&&o.push(i)}return o}getDependency(e,n){let o=e+":"+n,r=this.cache.get(o);if(!r){switch(e){case"scene":r=this.loadScene(n);break;case"node":r=this._invokeOne(function(i){return i.loadNode&&i.loadNode(n)});break;case"mesh":r=this._invokeOne(function(i){return i.loadMesh&&i.loadMesh(n)});break;case"accessor":r=this.loadAccessor(n);break;case"bufferView":r=this._invokeOne(function(i){return i.loadBufferView&&i.loadBufferView(n)});break;case"buffer":r=this.loadBuffer(n);break;case"material":r=this._invokeOne(function(i){return i.loadMaterial&&i.loadMaterial(n)});break;case"texture":r=this._invokeOne(function(i){return i.loadTexture&&i.loadTexture(n)});break;case"skin":r=this.loadSkin(n);break;case"animation":r=this._invokeOne(function(i){return i.loadAnimation&&i.loadAnimation(n)});break;case"camera":r=this.loadCamera(n);break;default:if(r=this._invokeOne(function(i){return i!=this&&i.getDependency&&i.getDependency(e,n)}),!r)throw new Error("Unknown type: "+e);break}this.cache.add(o,r)}return r}getDependencies(e){let n=this.cache.get(e);if(!n){let o=this,r=this.json[e+(e==="mesh"?"es":"s")]||[];n=Promise.all(r.map(function(i,s){return o.getDependency(e,s)})),this.cache.add(e,n)}return n}loadBuffer(e){let n=this.json.buffers[e],o=this.fileLoader;if(n.type&&n.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+n.type+" buffer type is not supported.");if(n.uri===void 0&&e===0)return Promise.resolve(this.extensions[ke.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(i,s){o.load(Io.resolveURL(n.uri,r.path),i,void 0,function(){s(new Error('THREE.GLTFLoader: Failed to load buffer "'+n.uri+'".'))})})}loadBufferView(e){let n=this.json.bufferViews[e];return this.getDependency("buffer",n.buffer).then(function(o){let r=n.byteLength||0,i=n.byteOffset||0;return o.slice(i,i+r)})}loadAccessor(e){let n=this,o=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let s=oa[r.type],c=Oo[r.componentType],l=r.normalized===!0,u=new c(r.count*s);return Promise.resolve(new yt(u,s,l))}let i=[];return r.bufferView!==void 0?i.push(this.getDependency("bufferView",r.bufferView)):i.push(null),r.sparse!==void 0&&(i.push(this.getDependency("bufferView",r.sparse.indices.bufferView)),i.push(this.getDependency("bufferView",r.sparse.values.bufferView))),Promise.all(i).then(function(s){let c=s[0],l=oa[r.type],u=Oo[r.componentType],f=u.BYTES_PER_ELEMENT,p=f*l,h=r.byteOffset||0,m=r.bufferView!==void 0?o.bufferViews[r.bufferView].byteStride:void 0,y=r.normalized===!0,g,E;if(m&&m!==p){let x=Math.floor(h/m),T="InterleavedBuffer:"+r.bufferView+":"+r.componentType+":"+x+":"+r.count,A=n.cache.get(T);A||(g=new u(c,x*m,r.count*m/f),A=new Vs(g,m/f),n.cache.add(T,A)),E=new ln(A,l,h%m/f,y)}else c===null?g=new u(r.count*l):g=new u(c,h,r.count*l),E=new yt(g,l,y);if(r.sparse!==void 0){let x=oa.SCALAR,T=Oo[r.sparse.indices.componentType],A=r.sparse.indices.byteOffset||0,v=r.sparse.values.byteOffset||0,S=new T(s[1],A,r.sparse.count*x),C=new u(s[2],v,r.sparse.count*l);c!==null&&(E=new yt(E.array.slice(),E.itemSize,E.normalized)),E.normalized=!1;for(let I=0,N=S.length;I<N;I++){let j=S[I];if(E.setX(j,C[I*l]),l>=2&&E.setY(j,C[I*l+1]),l>=3&&E.setZ(j,C[I*l+2]),l>=4&&E.setW(j,C[I*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}E.normalized=y}return E})}loadTexture(e){let n=this.json,o=this.options,i=n.textures[e].source,s=n.images[i],c=this.textureLoader;if(s.uri){let l=o.manager.getHandler(s.uri);l!==null&&(c=l)}return this.loadTextureImage(e,i,c)}loadTextureImage(e,n,o){let r=this,i=this.json,s=i.textures[e],c=i.images[n],l=(c.uri||c.bufferView)+":"+s.sampler;if(this.textureCache[l])return this.textureCache[l];let u=this.loadImageSource(n,o).then(function(f){f.flipY=!1,f.name=s.name||c.name||"",f.name===""&&typeof c.uri=="string"&&c.uri.startsWith("data:image/")===!1&&(f.name=c.uri);let h=(i.samplers||{})[s.sampler]||{};return f.magFilter=qu[h.magFilter]||In,f.minFilter=qu[h.minFilter]||Ns,f.wrapS=$u[h.wrapS]||xn,f.wrapT=$u[h.wrapT]||xn,f.generateMipmaps=!f.isCompressedTexture&&f.minFilter!==ko&&f.minFilter!==In,r.associations.set(f,{textures:e}),f}).catch(function(){return null});return this.textureCache[l]=u,u}loadImageSource(e,n){let o=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());let s=r.images[e],c=self.URL||self.webkitURL,l=s.uri||"",u=!1,f;if(n.isKTX2Loader===!0&&s.bufferView!==void 0)f=o.getDependency("bufferView",s.bufferView).then(function(h){return new Promise(function(m,y){n.parse(h,m,y)})});else{if(s.bufferView!==void 0)l=o.getDependency("bufferView",s.bufferView).then(function(h){u=!0;let m=new Blob([h],{type:s.mimeType});return l=c.createObjectURL(m),l});else if(s.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");f=Promise.resolve(l).then(function(h){return new Promise(function(m,y){let g=m;n.isImageBitmapLoader===!0&&(g=function(E){let x=new Fs(E);x.needsUpdate=!0,m(x)}),n.load(Io.resolveURL(h,i.path),g,void 0,y)})})}let p=f.then(function(h){return u===!0&&c.revokeObjectURL(l),wn(h,s),h.userData.mimeType=s.mimeType||Uh(s.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=p,p}assignTexture(e,n,o,r){let i=this;return this.getDependency("texture",o.index).then(function(s){if(!s)return null;if(o.texCoord!==void 0&&o.texCoord>0&&(s=s.clone(),s.channel=o.texCoord),i.extensions[ke.KHR_TEXTURE_TRANSFORM]){let c=o.extensions!==void 0?o.extensions[ke.KHR_TEXTURE_TRANSFORM]:void 0;if(c){let l=i.associations.get(s);s=i.extensions[ke.KHR_TEXTURE_TRANSFORM].extendTexture(s,c),i.associations.set(s,l)}}return r!==void 0&&(s.colorSpace=r),e[n]=s,s})}assignFinalMaterial(e){let n=e.geometry,o=e.material,r=n.attributes.tangent===void 0,i=n.attributes.color!==void 0,s=n.attributes.normal===void 0;if(e.isPoints){let c="PointsMaterial:"+o.uuid,l=this.cache.get(c);l||(l=new Yl,ri.prototype.copy.call(l,o),l.color.copy(o.color),l.map=o.map,l.sizeAttenuation=!1,this.cache.add(c,l)),o=l}else if(e.isLine){let c="LineBasicMaterial:"+o.uuid,l=this.cache.get(c);l||(l=new $l,ri.prototype.copy.call(l,o),l.color.copy(o.color),l.map=o.map,this.cache.add(c,l)),o=l}if(r||i||s){let c="ClonedMaterial:"+o.uuid+":";r&&(c+="derivative-tangents:"),i&&(c+="vertex-colors:"),s&&(c+="flat-shading:");let l=this.cache.get(c);l||(l=o.clone(),i&&(l.vertexColors=!0),s&&(l.flatShading=!0),r&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(c,l),this.associations.set(l,this.associations.get(o))),o=l}e.material=o}getMaterialType(){return Ht}loadMaterial(e){let n=this,o=this.json,r=this.extensions,i=o.materials[e],s,c={},l=i.extensions||{},u=[];if(l[ke.KHR_MATERIALS_UNLIT]){let p=r[ke.KHR_MATERIALS_UNLIT];s=p.getMaterialType(),u.push(p.extendParams(c,i,n))}else{let p=i.pbrMetallicRoughness||{};if(c.color=new it(1,1,1),c.opacity=1,Array.isArray(p.baseColorFactor)){let h=p.baseColorFactor;c.color.setRGB(h[0],h[1],h[2],Bt),c.opacity=h[3]}p.baseColorTexture!==void 0&&u.push(n.assignTexture(c,"map",p.baseColorTexture,Nt)),c.metalness=p.metallicFactor!==void 0?p.metallicFactor:1,c.roughness=p.roughnessFactor!==void 0?p.roughnessFactor:1,p.metallicRoughnessTexture!==void 0&&(u.push(n.assignTexture(c,"metalnessMap",p.metallicRoughnessTexture)),u.push(n.assignTexture(c,"roughnessMap",p.metallicRoughnessTexture))),s=this._invokeOne(function(h){return h.getMaterialType&&h.getMaterialType(e)}),u.push(Promise.all(this._invokeAll(function(h){return h.extendMaterialParams&&h.extendMaterialParams(e,c)})))}i.doubleSided===!0&&(c.side=Et);let f=i.alphaMode||ra.OPAQUE;if(f===ra.BLEND?(c.transparent=!0,c.depthWrite=!1):(c.transparent=!1,f===ra.MASK&&(c.alphaTest=i.alphaCutoff!==void 0?i.alphaCutoff:.5)),i.normalTexture!==void 0&&s!==Mt&&(u.push(n.assignTexture(c,"normalMap",i.normalTexture)),c.normalScale=new Je(1,1),i.normalTexture.scale!==void 0)){let p=i.normalTexture.scale;c.normalScale.set(p,p)}if(i.occlusionTexture!==void 0&&s!==Mt&&(u.push(n.assignTexture(c,"aoMap",i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(c.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&s!==Mt){let p=i.emissiveFactor;c.emissive=new it().setRGB(p[0],p[1],p[2],Bt)}return i.emissiveTexture!==void 0&&s!==Mt&&u.push(n.assignTexture(c,"emissiveMap",i.emissiveTexture,Nt)),Promise.all(u).then(function(){let p=new s(c);return i.name&&(p.name=i.name),wn(p,i),n.associations.set(p,{materials:e}),i.extensions&&uo(r,p,i),p})}createUniqueName(e){let n=uu.sanitizeNodeName(e||"");return n in this.nodeNamesUsed?n+"_"+ ++this.nodeNamesUsed[n]:(this.nodeNamesUsed[n]=0,n)}loadGeometries(e){let n=this,o=this.extensions,r=this.primitiveCache;function i(c){return o[ke.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(c,n).then(function(l){return Ku(l,c,n)})}let s=[];for(let c=0,l=e.length;c<l;c++){let u=e[c],f=Vh(u),p=r[f];if(p)s.push(p.promise);else{let h;u.extensions&&u.extensions[ke.KHR_DRACO_MESH_COMPRESSION]?h=i(u):h=Ku(new zt,u,n),u.mode===Qt.TRIANGLE_STRIP?h=h.then(m=>na(m,ni)):u.mode===Qt.TRIANGLE_FAN&&(h=h.then(m=>na(m,ar))),r[f]={primitive:u,promise:h},s.push(h)}}return Promise.all(s)}loadMesh(e){let n=this,o=this.json,r=this.extensions,i=o.meshes[e],s=i.primitives,c=[];for(let l=0,u=s.length;l<u;l++){let f=s[l].material===void 0?Bh(this.cache):this.getDependency("material",s[l].material);c.push(f)}return c.push(n.loadGeometries(s)),Promise.all(c).then(async function(l){let u=l.slice(0,l.length-1),f=l[l.length-1],p=[];for(let m=0,y=f.length;m<y;m++){let g=f[m],E=s[m],x,T=u[m];if(E.mode===Qt.TRIANGLES||E.mode===Qt.TRIANGLE_STRIP||E.mode===Qt.TRIANGLE_FAN||E.mode===void 0){let A=i.isSkinnedMesh===!0,v=g.hasAttribute("skinIndex")&&g.hasAttribute("skinWeight");A&&v===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),x=A&&v?new Gl(g,T):new Ge(g,T),x.isSkinnedMesh===!0&&x.normalizeSkinWeights()}else if(E.mode===Qt.LINES)x=new Xl(g,T);else if(E.mode===Qt.LINE_STRIP)x=new Kl(g,T);else if(E.mode===Qt.LINE_LOOP)x=new Zl(g,T);else if(E.mode===Qt.POINTS)x=new Ql(g,T);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+E.mode);Object.keys(x.geometry.morphAttributes).length>0&&Fh(x,i),x.name=n.createUniqueName(i.name||"mesh_"+e),wn(x,i),E.extensions&&uo(r,x,E),n.assignFinalMaterial(x),p.push(x)}for(let m=0,y=p.length;m<y;m++)n.associations.set(p[m],{meshes:e,primitives:m});if(p.length===1)return i.extensions&&uo(r,p[0],i),p[0];let h=new Fe;i.extensions&&uo(r,h,i),n.associations.set(h,{meshes:e});for(let m=0,y=p.length;m<y;m++)h.add(p[m]);return h})}loadCamera(e){let n,o=this.json.cameras[e],r=o[o.type];if(!r){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return o.type==="perspective"?n=new ui(Ln.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):o.type==="orthographic"&&(n=new Do(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),o.name&&(n.name=this.createUniqueName(o.name)),wn(n,o),Promise.resolve(n)}loadSkin(e){let n=this.json.skins[e],o=[];for(let r=0,i=n.joints.length;r<i;r++)o.push(this._loadNodeShallow(n.joints[r]));return n.inverseBindMatrices!==void 0?o.push(this.getDependency("accessor",n.inverseBindMatrices)):o.push(null),Promise.all(o).then(function(r){let i=r.pop(),s=r,c=[],l=[];for(let u=0,f=s.length;u<f;u++){let p=s[u];if(p){c.push(p);let h=new vt;i!==null&&h.fromArray(i.array,u*16),l.push(h)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',n.joints[u])}return new ql(c,l)})}loadAnimation(e){let n=this.json,o=this,r=n.animations[e],i=r.name?r.name:"animation_"+e,s=[],c=[],l=[],u=[],f=[];for(let p=0,h=r.channels.length;p<h;p++){let m=r.channels[p],y=r.samplers[m.sampler],g=m.target,E=g.node,x=r.parameters!==void 0?r.parameters[y.input]:y.input,T=r.parameters!==void 0?r.parameters[y.output]:y.output;g.node!==void 0&&(s.push(this.getDependency("node",E)),c.push(this.getDependency("accessor",x)),l.push(this.getDependency("accessor",T)),u.push(y),f.push(g))}return Promise.all([Promise.all(s),Promise.all(c),Promise.all(l),Promise.all(u),Promise.all(f)]).then(function(p){let h=p[0],m=p[1],y=p[2],g=p[3],E=p[4],x=[];for(let A=0,v=h.length;A<v;A++){let S=h[A],C=m[A],I=y[A],N=g[A],j=E[A];if(S===void 0)continue;S.updateMatrix&&S.updateMatrix();let te=o._createAnimationTracks(S,C,I,N,j);if(te)for(let F=0;F<te.length;F++)x.push(te[F])}let T=new ou(i,void 0,x);return wn(T,r),T})}createNodeMesh(e){let n=this.json,o=this,r=n.nodes[e];return r.mesh===void 0?null:o.getDependency("mesh",r.mesh).then(function(i){let s=o._getNodeRef(o.meshCache,r.mesh,i);return r.weights!==void 0&&s.traverse(function(c){if(c.isMesh)for(let l=0,u=r.weights.length;l<u;l++)c.morphTargetInfluences[l]=r.weights[l]}),s})}loadNode(e){let n=this.json,o=this,r=n.nodes[e],i=o._loadNodeShallow(e),s=[],c=r.children||[];for(let u=0,f=c.length;u<f;u++)s.push(o.getDependency("node",c[u]));let l=r.skin===void 0?Promise.resolve(null):o.getDependency("skin",r.skin);return Promise.all([i,Promise.all(s),l]).then(function(u){let f=u[0],p=u[1],h=u[2];h!==null&&f.traverse(function(m){m.isSkinnedMesh&&m.bind(h,Wh)});for(let m=0,y=p.length;m<y;m++)f.add(p[m]);if(f.userData.pivot!==void 0&&p.length>0){let m=f.userData.pivot,y=p[0];f.pivot=new D().fromArray(m),f.position.x-=m[0],f.position.y-=m[1],f.position.z-=m[2],y.position.set(0,0,0),delete f.userData.pivot}return f})}_loadNodeShallow(e){let n=this.json,o=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=n.nodes[e],s=i.name?r.createUniqueName(i.name):"",c=[],l=r._invokeOne(function(u){return u.createNodeMesh&&u.createNodeMesh(e)});return l&&c.push(l),i.camera!==void 0&&c.push(r.getDependency("camera",i.camera).then(function(u){return r._getNodeRef(r.cameraCache,i.camera,u)})),r._invokeAll(function(u){return u.createNodeAttachment&&u.createNodeAttachment(e)}).forEach(function(u){c.push(u)}),this.nodeCache[e]=Promise.all(c).then(function(u){let f;if(i.isBone===!0?f=new jl:u.length>1?f=new Fe:u.length===1?f=u[0]:f=new cr,f!==u[0])for(let p=0,h=u.length;p<h;p++)f.add(u[p]);if(i.name&&(f.userData.name=i.name,f.name=s),wn(f,i),i.extensions&&uo(o,f,i),i.matrix!==void 0){let p=new vt;p.fromArray(i.matrix),f.applyMatrix4(p)}else i.translation!==void 0&&f.position.fromArray(i.translation),i.rotation!==void 0&&f.quaternion.fromArray(i.rotation),i.scale!==void 0&&f.scale.fromArray(i.scale);if(!r.associations.has(f))r.associations.set(f,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let p=r.associations.get(f);r.associations.set(f,{...p})}return r.associations.get(f).nodes=e,f}),this.nodeCache[e]}loadScene(e){let n=this.extensions,o=this.json.scenes[e],r=this,i=new Fe;o.name&&(i.name=r.createUniqueName(o.name)),wn(i,o),o.extensions&&uo(n,i,o);let s=o.nodes||[],c=[];for(let l=0,u=s.length;l<u;l++)c.push(r.getDependency("node",s[l]));return Promise.all(c).then(function(l){for(let f=0,p=l.length;f<p;f++){let h=l[f];h.parent!==null?i.add(Wu(h)):i.add(h)}let u=f=>{let p=new Map;for(let[h,m]of r.associations)(h instanceof ri||h instanceof Fs)&&p.set(h,m);return f.traverse(h=>{let m=r.associations.get(h);m!=null&&p.set(h,m)}),p};return r.associations=u(i),i})}_createAnimationTracks(e,n,o,r,i){let s=[],c=e.name?e.name:e.uuid,l=[];function u(m){m.morphTargetInfluences&&l.push(m.name?m.name:m.uuid)}qn[i.path]===qn.weights?(u(e),e.isGroup&&e.children.forEach(u)):l.push(c);let f;switch(qn[i.path]){case qn.weights:f=Ws;break;case qn.rotation:f=Gs;break;case qn.translation:case qn.scale:f=js;break;default:o.itemSize===1?f=Ws:f=js;break}let p=r.interpolation!==void 0?Nh[r.interpolation]:Bs,h=this._getArrayFromAccessor(o);for(let m=0,y=l.length;m<y;m++){let g=new f(l[m]+"."+qn[i.path],n.array,h,p);r.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),s.push(g)}return s}_getArrayFromAccessor(e){let n=e.array;if(e.normalized){let o=Pa(n.constructor),r=new Float32Array(n.length);for(let i=0,s=n.length;i<s;i++)r[i]=n[i]*o;n=r}return n}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(o){let r=this instanceof Gs?Ra:Ei;return new r(this.times,this.values,this.getValueSize()/3,o)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Gh(t,e,n){let o=e.attributes,r=new Ke;if(o.POSITION!==void 0){let c=n.json.accessors[o.POSITION],l=c.min,u=c.max;if(l!==void 0&&u!==void 0){if(r.set(new D(l[0],l[1],l[2]),new D(u[0],u[1],u[2])),c.normalized){let f=Pa(Oo[c.componentType]);r.min.multiplyScalar(f),r.max.multiplyScalar(f)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let i=e.targets;if(i!==void 0){let c=new D,l=new D;for(let u=0,f=i.length;u<f;u++){let p=i[u];if(p.POSITION!==void 0){let h=n.json.accessors[p.POSITION],m=h.min,y=h.max;if(m!==void 0&&y!==void 0){if(l.setX(Math.max(Math.abs(m[0]),Math.abs(y[0]))),l.setY(Math.max(Math.abs(m[1]),Math.abs(y[1]))),l.setZ(Math.max(Math.abs(m[2]),Math.abs(y[2]))),h.normalized){let g=Pa(Oo[h.componentType]);l.multiplyScalar(g)}c.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}r.expandByVector(c)}t.boundingBox=r;let s=new Co;r.getCenter(s.center),s.radius=r.min.distanceTo(r.max)/2,t.boundingSphere=s}function Ku(t,e,n){let o=e.attributes,r=[];function i(s,c){return n.getDependency("accessor",s).then(function(l){t.setAttribute(c,l)})}for(let s in o){let c=ka[s]||s.toLowerCase();c in t.attributes||r.push(i(o[s],c))}if(e.indices!==void 0&&!t.index){let s=n.getDependency("accessor",e.indices).then(function(c){t.setIndex(c)});r.push(s)}return zs.workingColorSpace!==Bt&&"COLOR_0"in o&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${zs.workingColorSpace}" not supported.`),wn(t,e),Gh(t,e,n),Promise.all(r).then(function(){return e.targets!==void 0?zh(t,e.targets,n):t})}var Zu=new Ke,vi=new D,Jt=class extends cu{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";let e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],n=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],o=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(o),this.setAttribute("position",new co(e,3)),this.setAttribute("uv",new co(n,2))}applyMatrix4(e){let n=this.attributes.instanceStart,o=this.attributes.instanceEnd;return n!==void 0&&(n.applyMatrix4(e),o.applyMatrix4(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let o=new ur(n,6,1);return this.setAttribute("instanceStart",new ln(o,3,0)),this.setAttribute("instanceEnd",new ln(o,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let o=new ur(n,6,1);return this.setAttribute("instanceColorStart",new ln(o,3,0)),this.setAttribute("instanceColorEnd",new ln(o,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new eu(e.geometry)),this}fromLineSegments(e){let n=e.geometry;return this.setPositions(n.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ke);let e=this.attributes.instanceStart,n=this.attributes.instanceEnd;e!==void 0&&n!==void 0&&(this.boundingBox.setFromBufferAttribute(e),Zu.setFromBufferAttribute(n),this.boundingBox.union(Zu))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Co),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,n=this.attributes.instanceEnd;if(e!==void 0&&n!==void 0){let o=this.boundingSphere.center;this.boundingBox.getCenter(o);let r=0;for(let i=0,s=e.count;i<s;i++)vi.fromBufferAttribute(e,i),r=Math.max(r,o.distanceToSquared(vi)),vi.fromBufferAttribute(n,i),r=Math.max(r,o.distanceToSquared(vi));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}};dr.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new Je},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};pr.line={uniforms:Us.merge([dr.common,dr.fog,dr.line]),vertexShader:`
		#include <common>
		#include <color_pars_vertex>
		#include <fog_pars_vertex>
		#include <logdepthbuf_pars_vertex>
		#include <clipping_planes_pars_vertex>

		uniform float linewidth;
		uniform vec2 resolution;

		attribute vec3 instanceStart;
		attribute vec3 instanceEnd;

		attribute vec3 instanceColorStart;
		attribute vec3 instanceColorEnd;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#ifdef USE_DASH

			uniform float dashScale;
			attribute float instanceDistanceStart;
			attribute float instanceDistanceEnd;
			varying float vLineDistance;

		#endif

		float trimSegmentAlpha( const in vec4 start, const in vec4 end ) {

			// compute the interpolation factor needed to trim the segment so it terminates
			// between the camera plane and the near plane

			// conservative estimate of the near plane
			float a = projectionMatrix[ 2 ][ 2 ]; // 3nd entry in 3th column
			float b = projectionMatrix[ 3 ][ 2 ]; // 3nd entry in 4th column

			// we need different nearEstimate formula for reversed and default depth buffer
			// a is positive with a reversed depth buffer so it can be used for controlling the code flow
			float nearEstimate = ( a > 0.0 ) ? ( - b / ( a + 1.0 ) ) : ( - 0.5 * b / a );

			return ( nearEstimate - start.z ) / ( end.z - start.z );

		}

		void main() {

			#ifdef USE_COLOR

				vColor.xyz = ( position.y < 0.5 ) ? instanceColorStart : instanceColorEnd;

			#endif

			float aspect = resolution.x / resolution.y;

			// camera space
			vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );

			#ifdef USE_DASH

				float lineDistanceStart = dashScale * instanceDistanceStart;
				float lineDistanceEnd = dashScale * instanceDistanceEnd;

			#endif

			#ifdef WORLD_UNITS

				worldStart = start.xyz;
				worldEnd = end.xyz;

			#else

				vUv = uv;

			#endif

			// special case for perspective projection, and segments that terminate either in, or behind, the camera plane
			// clearly the gpu firmware has a way of addressing this issue when projecting into ndc space
			// but we need to perform ndc-space calculations in the shader, so we must address this issue directly
			// perhaps there is a more elegant solution -- WestLangley

			bool perspective = ( projectionMatrix[ 2 ][ 3 ] == - 1.0 ); // 4th entry in the 3rd column

			if ( perspective ) {

				if ( start.z < 0.0 && end.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( start, end );
					end.xyz = mix( start.xyz, end.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceEnd = mix( lineDistanceStart, lineDistanceEnd, alpha );

					#endif

				} else if ( end.z < 0.0 && start.z >= 0.0 ) {

					float alpha = trimSegmentAlpha( end, start );
					start.xyz = mix( end.xyz, start.xyz, alpha );

					#ifdef USE_DASH

						lineDistanceStart = mix( lineDistanceEnd, lineDistanceStart, alpha );

					#endif

				}

			}

			#ifdef USE_DASH

				vLineDistance = ( position.y < 0.5 ) ? lineDistanceStart : lineDistanceEnd;
				vUv = uv;

			#endif

			// clip space
			vec4 clipStart = projectionMatrix * start;
			vec4 clipEnd = projectionMatrix * end;

			// ndc space
			vec3 ndcStart = clipStart.xyz / clipStart.w;
			vec3 ndcEnd = clipEnd.xyz / clipEnd.w;

			// direction
			vec2 dir = ndcEnd.xy - ndcStart.xy;

			// account for clip-space aspect ratio
			dir.x *= aspect;
			dir = normalize( dir );

			#ifdef WORLD_UNITS

				vec3 worldDir = normalize( end.xyz - start.xyz );
				vec3 tmpFwd = perspective ? normalize( mix( start.xyz, end.xyz, 0.5 ) ) : vec3( 0.0, 0.0, - 1.0 );
				vec3 worldUp = normalize( cross( worldDir, tmpFwd ) );
				vec3 worldFwd = cross( worldDir, worldUp );
				worldPos = position.y < 0.5 ? start: end;

				// height offset
				float hw = linewidth * 0.5;
				worldPos.xyz += position.x < 0.0 ? hw * worldUp : - hw * worldUp;

				// don't extend the line if we're rendering dashes because we
				// won't be rendering the endcaps
				#ifndef USE_DASH

					// cap extension
					worldPos.xyz += position.y < 0.5 ? - hw * worldDir : hw * worldDir;

					// add width to the box
					worldPos.xyz += worldFwd * hw;

					// endcaps
					if ( position.y > 1.0 || position.y < 0.0 ) {

						worldPos.xyz -= worldFwd * 2.0 * hw;

					}

				#endif

				// project the worldpos
				vec4 clip = projectionMatrix * worldPos;

				// shift the depth of the projected points so the line
				// segments overlap neatly
				vec3 clipPose = ( position.y < 0.5 ) ? ndcStart : ndcEnd;

				// only shift the depth of vertices in front of the camera (#35137)
				if ( clip.w > 0.0 ) clip.z = clipPose.z * clip.w;

			#else

				vec2 offset = vec2( dir.y, - dir.x );
				// undo aspect ratio adjustment
				dir.x /= aspect;
				offset.x /= aspect;

				// sign flip
				if ( position.x < 0.0 ) offset *= - 1.0;

				// endcaps
				if ( position.y < 0.0 ) {

					offset += - dir;

				} else if ( position.y > 1.0 ) {

					offset += dir;

				}

				// adjust for linewidth
				offset *= linewidth;

				// adjust for clip-space to screen-space conversion // maybe resolution should be based on viewport ...
				offset /= resolution.y;

				// select end
				vec4 clip = ( position.y < 0.5 ) ? clipStart : clipEnd;

				// back to clip space
				offset *= clip.w;

				clip.xy += offset;

			#endif

			gl_Position = clip;

			vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation

			#include <logdepthbuf_vertex>
			#include <clipping_planes_vertex>
			#include <fog_vertex>

		}
		`,fragmentShader:`
		uniform vec3 diffuse;
		uniform float opacity;
		uniform float linewidth;

		#ifdef USE_DASH

			uniform float dashOffset;
			uniform float dashSize;
			uniform float gapSize;

		#endif

		varying float vLineDistance;

		#ifdef WORLD_UNITS

			varying vec4 worldPos;
			varying vec3 worldStart;
			varying vec3 worldEnd;

			#ifdef USE_DASH

				varying vec2 vUv;

			#endif

		#else

			varying vec2 vUv;

		#endif

		#include <common>
		#include <color_pars_fragment>
		#include <fog_pars_fragment>
		#include <logdepthbuf_pars_fragment>
		#include <clipping_planes_pars_fragment>

		vec2 closestLineToLine(vec3 p1, vec3 p2, vec3 p3, vec3 p4) {

			float mua;
			float mub;

			vec3 p13 = p1 - p3;
			vec3 p43 = p4 - p3;

			vec3 p21 = p2 - p1;

			float d1343 = dot( p13, p43 );
			float d4321 = dot( p43, p21 );
			float d1321 = dot( p13, p21 );
			float d4343 = dot( p43, p43 );
			float d2121 = dot( p21, p21 );

			float denom = d2121 * d4343 - d4321 * d4321;

			float numer = d1343 * d4321 - d1321 * d4343;

			mua = numer / denom;
			mua = clamp( mua, 0.0, 1.0 );
			mub = ( d1343 + d4321 * ( mua ) ) / d4343;
			mub = clamp( mub, 0.0, 1.0 );

			return vec2( mua, mub );

		}

		void main() {

			float alpha = opacity;
			vec4 diffuseColor = vec4( diffuse, alpha );

			#include <clipping_planes_fragment>

			#ifdef USE_DASH

				if ( vUv.y < - 1.0 || vUv.y > 1.0 ) discard; // discard endcaps

				if ( mod( vLineDistance + dashOffset, dashSize + gapSize ) > dashSize ) discard; // todo - FIX

			#endif

			#ifdef WORLD_UNITS

				float len;

				if ( isOrthographic ) {

					// View rays are parallel to the z axis so the distance reduces to camera-space XY
					vec2 lineDir = worldEnd.xy - worldStart.xy;
					float t = clamp( dot( worldPos.xy - worldStart.xy, lineDir ) / dot( lineDir, lineDir ), 0.0, 1.0 );
					len = length( worldStart.xy + lineDir * t - worldPos.xy );

				} else {

					// Find the closest points on the view ray and the line segment
					vec3 rayEnd = normalize( worldPos.xyz ) * 1e5;
					vec3 lineDir = worldEnd - worldStart;
					vec2 params = closestLineToLine( worldStart, worldEnd, vec3( 0.0, 0.0, 0.0 ), rayEnd );

					vec3 p1 = worldStart + lineDir * params.x;
					vec3 p2 = rayEnd * params.y;
					vec3 delta = p1 - p2;
					len = length( delta );

				}

				float norm = len / linewidth;

				#ifndef USE_DASH

					#ifdef USE_ALPHA_TO_COVERAGE

						float dnorm = fwidth( norm );
						alpha = 1.0 - smoothstep( 0.5 - dnorm, 0.5 + dnorm, norm );

					#else

						if ( norm > 0.5 ) {

							discard;

						}

					#endif

				#endif

			#else

				#ifdef USE_ALPHA_TO_COVERAGE

					// artifacts appear on some hardware if a derivative is taken within a conditional
					float a = vUv.x;
					float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
					float len2 = a * a + b * b;
					float dlen = fwidth( len2 );

					if ( abs( vUv.y ) > 1.0 ) {

						alpha = 1.0 - smoothstep( 1.0 - dlen, 1.0 + dlen, len2 );

					}

				#else

					if ( abs( vUv.y ) > 1.0 ) {

						float a = vUv.x;
						float b = ( vUv.y > 0.0 ) ? vUv.y - 1.0 : vUv.y + 1.0;
						float len2 = a * a + b * b;

						if ( len2 > 1.0 ) discard;

					}

				#endif

			#endif

			#include <logdepthbuf_fragment>
			#include <color_fragment>

			gl_FragColor = vec4( diffuseColor.rgb, alpha );

			#include <tonemapping_fragment>
			#include <colorspace_fragment>
			#include <fog_fragment>
			#include <premultiplied_alpha_fragment>

		}
		`};var En=class extends Gn{constructor(e){super({type:"LineMaterial",uniforms:Us.clone(pr.line.uniforms),vertexShader:pr.line.vertexShader,fragmentShader:pr.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}};var Da=new Po,Yu=new D,Qu=new D,Tt=new Po,St=new Po,vn=new Po,Ia=new D,La=new vt,At=new fu,Ju=new D,Mi=new Ke,Ti=new Co,Mn=new Po,Tn,fo;function ef(t,e,n){return Mn.set(0,0,-e,1).applyMatrix4(t.projectionMatrix),Mn.multiplyScalar(1/Mn.w),Mn.x=fo/n.width,Mn.y=fo/n.height,Mn.applyMatrix4(t.projectionMatrixInverse),Mn.multiplyScalar(1/Mn.w),Math.abs(Math.max(Mn.x,Mn.y))}function jh(t,e){let n=t.matrixWorld,o=t.geometry,r=o.attributes.instanceStart,i=o.attributes.instanceEnd,s=Math.min(o.instanceCount,r.count);for(let c=0,l=s;c<l;c++){At.start.fromBufferAttribute(r,c),At.end.fromBufferAttribute(i,c),At.applyMatrix4(n);let u=new D,f=new D;Tn.distanceSqToSegment(At.start,At.end,f,u),f.distanceTo(u)<fo*.5&&e.push({point:f,pointOnLine:u,distance:Tn.origin.distanceTo(f),object:t,face:null,faceIndex:c,uv:null,uv1:null})}}function qh(t,e,n){let o=e.projectionMatrix,i=t.material.resolution,s=t.matrixWorld,c=t.geometry,l=c.attributes.instanceStart,u=c.attributes.instanceEnd,f=Math.min(c.instanceCount,l.count),p=-e.near;Tn.at(1,vn),vn.w=1,vn.applyMatrix4(e.matrixWorldInverse),vn.applyMatrix4(o),vn.multiplyScalar(1/vn.w),vn.x*=i.x/2,vn.y*=i.y/2,vn.z=0,Ia.copy(vn),La.multiplyMatrices(e.matrixWorldInverse,s);for(let h=0,m=f;h<m;h++){if(Tt.fromBufferAttribute(l,h),St.fromBufferAttribute(u,h),Tt.w=1,St.w=1,Tt.applyMatrix4(La),St.applyMatrix4(La),Tt.z>p&&St.z>p)continue;if(Tt.z>p){let A=Tt.z-St.z,v=(Tt.z-p)/A;Tt.lerp(St,v)}else if(St.z>p){let A=St.z-Tt.z,v=(St.z-p)/A;St.lerp(Tt,v)}Tt.applyMatrix4(o),St.applyMatrix4(o),Tt.multiplyScalar(1/Tt.w),St.multiplyScalar(1/St.w),Tt.x*=i.x/2,Tt.y*=i.y/2,St.x*=i.x/2,St.y*=i.y/2,At.start.copy(Tt),At.start.z=0,At.end.copy(St),At.end.z=0;let g=At.closestPointToPointParameter(Ia,!0);At.at(g,Ju);let E=Ln.lerp(Tt.z,St.z,g),x=E>=-1&&E<=1,T=Ia.distanceTo(Ju)<fo*.5;if(x&&T){At.start.fromBufferAttribute(l,h),At.end.fromBufferAttribute(u,h),At.start.applyMatrix4(s),At.end.applyMatrix4(s);let A=new D,v=new D;Tn.distanceSqToSegment(At.start,At.end,v,A),n.push({point:v,pointOnLine:A,distance:Tn.origin.distanceTo(v),object:t,face:null,faceIndex:h,uv:null,uv1:null})}}}var $n=class extends Ge{constructor(e=new Jt,n=new En({color:Math.random()*16777215})){super(e,n),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let e=this.geometry,n=e.attributes.instanceStart,o=e.attributes.instanceEnd,r=new Float32Array(2*n.count);for(let s=0,c=0,l=n.count;s<l;s++,c+=2)Yu.fromBufferAttribute(n,s),Qu.fromBufferAttribute(o,s),r[c]=c===0?0:r[c-1],r[c+1]=r[c]+Yu.distanceTo(Qu);let i=new ur(r,2,1);return e.setAttribute("instanceDistanceStart",new ln(i,1,0)),e.setAttribute("instanceDistanceEnd",new ln(i,1,1)),this}raycast(e,n){let o=this.material.worldUnits,r=e.camera;if(r===null&&!o&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),o===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2!==void 0&&e.params.Line2.threshold||0;Tn=e.ray;let s=this.matrixWorld,c=this.geometry,l=this.material;fo=l.linewidth+i,c.boundingSphere===null&&c.computeBoundingSphere(),Ti.copy(c.boundingSphere).applyMatrix4(s);let u;if(o)u=fo*.5;else{let p=Math.max(r.near,Ti.distanceToPoint(Tn.origin));u=ef(r,p,l.resolution)}if(Ti.radius+=u,Tn.intersectsSphere(Ti)===!1)return;c.boundingBox===null&&c.computeBoundingBox(),Mi.copy(c.boundingBox).applyMatrix4(s);let f;if(o)f=fo*.5;else{let p=Math.max(r.near,Mi.distanceToPoint(Tn.origin));f=ef(r,p,l.resolution)}Mi.expandByScalar(f),Tn.intersectsBox(Mi)!==!1&&(o?jh(this,n):qh(this,r,n))}onBeforeRender(e){let n=this.material.uniforms;n&&n.resolution&&(e.getViewport(Da),this.material.uniforms.resolution.value.set(Da.z,Da.w))}};var No=class extends Jt{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){let n=e.length-3,o=new Float32Array(2*n);for(let r=0;r<n;r+=3)o[2*r]=e[r],o[2*r+1]=e[r+1],o[2*r+2]=e[r+2],o[2*r+3]=e[r+3],o[2*r+4]=e[r+4],o[2*r+5]=e[r+5];return super.setPositions(o),this}setColors(e){let n=e.length-3,o=new Float32Array(2*n);for(let r=0;r<n;r+=3)o[2*r]=e[r],o[2*r+1]=e[r+1],o[2*r+2]=e[r+2],o[2*r+3]=e[r+3],o[2*r+4]=e[r+4],o[2*r+5]=e[r+5];return super.setColors(o),this}setFromPoints(e){let n=e.length-1,o=new Float32Array(6*n);for(let r=0;r<n;r++)o[6*r]=e[r].x,o[6*r+1]=e[r].y,o[6*r+2]=e[r].z||0,o[6*r+3]=e[r+1].x,o[6*r+4]=e[r+1].y,o[6*r+5]=e[r+1].z||0;return super.setPositions(o),this}fromLine(e){let n=e.geometry;return this.setPositions(n.attributes.position.array),this}};var Si=class extends $n{constructor(e=new No,n=new En({color:Math.random()*16777215})){super(e,n),this.isLine2=!0,this.type="Line2"}};var $h='-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',Kh=420,Xh=36,Zh=new D,tf=new D,nf=new D,Ha=new D,po=new D,Kn=new D;function Ba(t){return new D(t[0]*.001,t[2]*.001,-t[1]*.001)}function Oa(t,e){if(typeof t=="number"&&Number.isFinite(t))return t;if(typeof t!="string")return e;let n=t.trim().replace("#","");return/^[0-9a-fA-F]{6}$/.test(n)?Number.parseInt(n,16):e}function of(t){let e=[];if(Array.isArray(t.anchor)&&t.anchor.length>=3&&e.push(t.anchor),Array.isArray(t.tips))for(let n of t.tips)Array.isArray(n)&&n.length>=3&&e.push(n);return e.length?e:[t.anchor]}function Yh(t){let e=Math.abs(t)*1e3;return Number.isFinite(e)?Math.abs(e-Math.round(e))<.05?`${Math.round(e)} mm`:e>=100?`${e.toFixed(1)} mm`:`${e.toFixed(2)} mm`:""}function Ai(t,e){return t==null?"":typeof t=="string"?t:String(t[e==="cs"?"cs":"en"]||t.en||t.cs||"")}function Qh(t){if(!Number.isFinite(t)||t<=0)return"";let e=t*1e3/Kh,n=Math.max(1,Math.round(e));return Number.isFinite(n)?`1:${n}`:""}function Jh(t,e){if(e==="plate")return Xh;let n=Math.min(Math.max(1,t.clientWidth),Math.max(1,t.clientHeight));return Math.round(Math.min(14,Math.max(12,n*.034)))}function Bo(t,e,n,o="center",r=null,i=1){let s=Number.isFinite(i)&&i>0?i:1,c=Math.max(8,Math.round(n*s)),l=t.map(I=>String(I)).filter(I=>I.length),u=document.createElement("canvas"),f=u.getContext("2d"),p=`600 ${c}px ${$h}`,h=Math.ceil(c*.35),m=Math.ceil(c*.2),y=Math.ceil(c*1.25);f&&(f.font=p);let g=c;if(f)for(let I of l)g=Math.max(g,f.measureText(I).width);let E=Math.ceil(g+h*2),x=Math.ceil(Math.max(l.length,1)*y+m*2),T=2;u.width=E*T,u.height=x*T;let A=u.getContext("2d");if(A){A.scale(T,T),A.clearRect(0,0,E,x);let I=e==="plate";A.font=p,A.textAlign="left",A.textBaseline="middle",A.lineJoin="round",A.miterLimit=2,A.lineWidth=Math.max(2,c*.28),A.strokeStyle=I?"#ffffff":"rgba(0,0,0,0.92)",A.fillStyle=r||(I?"#141414":"#f7f7f8"),l.forEach((N,j)=>{let te=h,F=m+y*j+y*.5;A.strokeText(N,te,F),A.fillText(N,te,F)})}let v=new ai(u);v.colorSpace=Nt,v.flipY=!0,v.needsUpdate=!0;let S=new Mt({map:v,depthTest:!1,depthWrite:!1,transparent:!0,toneMapped:!1,side:Et}),C=new Ge(new Hn(1,1),S);return C.renderOrder=30,C.frustumCulled=!1,C.userData.cssWidth=E,C.userData.cssHeight=x,C.userData.anchor=o,C.userData.fill=r,C.userData.fontScale=s,C}function Na(t){return`#${(t>>>0).toString(16).padStart(6,"0")}`}function Sn(t,e=!1){let n=new No;n.setPositions([0,0,0,0,0,0]);let o=new En({color:t,linewidth:e?2.4:1.75,depthTest:!1,depthWrite:!1,transparent:!0,toneMapped:!1,worldUnits:!1,dashed:!!e,dashSize:.08,gapSize:.06,dashScale:1});e&&(o.dashed=!0);let r=new Si(n,o);return r.renderOrder=25,r.frustumCulled=!1,r.computeLineDistances(),r}function Nn(t,e,n){t.geometry.setPositions([e.x,e.y,e.z,n.x,n.y,n.z]),t.computeLineDistances()}function rf(t){let{scene:e,getCamera:n,getCanvas:o,getLocale:r,getVisibleWidthM:i,getTarget:s}=t,c=t.getExaggeration||(()=>1),l=new Fe;l.name="Annotations",l.userData.blueprintAnnotations=!0,e.add(l);let u=null,f="viewer",p=!0,h=0,m=[],y=null,g=null,E=null;function x(){return f==="plate"?1315860:15921908}function T(K){return K&&K.color!=null?Oa(K.color,x()):u&&u.annotationColor!=null?Oa(u.annotationColor,x()):x()}function A(K){return Na(T(K))}function v(K){let V=Number(K&&K.size);return Number.isFinite(V)&&V>0?V:1}function S(K){K.traverse(V=>{V.geometry&&V.geometry.dispose();let me=V.material;me&&(me.map&&me.map.dispose(),me.dispose())})}function C(){for(let K of[...l.children])l.remove(K),S(K);m=[],y=null,g=null,E=null}function I(){return Jh(o(),f)}function N(){l.visible=!!u&&p}function j(){if(C(),h=I(),!u){N();return}let K=r(),V=x(),me=h,we=Array.isArray(u.annotations)?u.annotations:[];for(let Y of we)if(!(!Y||typeof Y!="object")){if(Y.kind==="callout"&&Array.isArray(Y.anchor)){let he=Ai(Y.text,K);if(!he)continue;let fe=Bo(he.split(`
`),f,me,"center",A(Y),v(Y)),Ae=(Y.leader===!1?[]:of(Y)).map(()=>Sn(T(Y)));l.add(...Ae,fe),m.push({kind:"callout",sprite:fe,lines:Ae,data:Y})}else if(Y.kind==="dim"&&Array.isArray(Y.a)&&Array.isArray(Y.b)){let he=T(Y),fe=Bo(["0"],f,me,"center",Na(he),v(Y)),Ae=Sn(he),Se=Sn(he),ge=Sn(he),xe=Sn(he),pe=Sn(he);l.add(Ae,Se,ge,xe,pe,fe),m.push({kind:"dim",sprite:fe,lines:[Ae,Se,ge,xe,pe],data:Y})}else if(Y.kind==="line"&&Array.isArray(Y.points)&&Y.points.length>=2){let he=Oa(Y.color,x()),Ae=[Sn(he,!!Y.dashed)];Y.arrow&&Ae.push(Sn(he,!1),Sn(he,!1));let Se=null,ge=Ai(Y.text,K);ge&&(Se=Bo(ge.split(`
`),f,me,"center",Na(he),v(Y))),l.add(...Ae),Se&&l.add(Se),m.push({kind:"line",sprite:Se,lines:Ae,data:Y})}}let ee=Ai(u.title,K),Ce=u.project?String(u.project):"",oe=[...ee.split(`
`),Ce].filter(Boolean);oe.length&&(y=Bo(oe,f,me,"topleft"),l.add(y)),g=Bo(["1:1"],f,me,"bottomleft"),E=Sn(V),l.add(E,g),N()}function te(K){let V=Ba(K),me=c();return me!==1&&(V.y*=me),V}function F(K,V=Zh){return V.copy(K).project(n())}function k(K,V,me,we=new D){return we.set(K,V,me).unproject(n())}function _(K){let V=n(),me=o(),we=Math.max(1,me.clientHeight);if(V.isOrthographicCamera){let oe=Math.max(V.zoom,1e-6);return(V.top-V.bottom)/oe/we}let ee=Math.max(V.position.distanceTo(K),1e-4),Ce=(V.fov||45)*Math.PI/180;return 2*Math.tan(Ce/2)*ee/we}let O=new D,M=new D;function H(K,V){let me=n(),we=_(V),ee=we*K.userData.cssWidth,Ce=we*K.userData.cssHeight;O.set(1,0,0).applyQuaternion(me.quaternion),M.set(0,1,0).applyQuaternion(me.quaternion);let oe=K.userData.anchor||"center";K.position.copy(V),oe==="topleft"?(K.position.addScaledVector(O,ee*.5),K.position.addScaledVector(M,-Ce*.5)):oe==="bottomleft"&&(K.position.addScaledVector(O,ee*.5),K.position.addScaledVector(M,Ce*.5)),K.quaternion.copy(me.quaternion),K.scale.set(ee,Ce,1)}function $(){let K=o(),V=Math.max(1,K.width),me=Math.max(1,K.height);l.traverse(we=>{let ee=we.material;ee&&ee.resolution&&ee.resolution.set(V,me)})}function le(K,V){let me=Bo(V,f,h||I(),K.userData.anchor,K.userData.fill,K.userData.fontScale||1);K.material.map?.dispose(),K.material.dispose(),K.material=me.material,K.userData.cssWidth=me.userData.cssWidth,K.userData.cssHeight=me.userData.cssHeight,me.geometry.dispose()}function re(){if(!u||!p||(I()!==h&&j(),!l.visible))return;$();let V=r();n().updateMatrixWorld();for(let oe of m)if(oe.kind==="callout"){let Y=te(oe.data.anchor),he=F(Y,tf),fe=Array.isArray(oe.data.offset)?oe.data.offset:[.08,.06],Ae=he.x+Number(fe[0]||0)*2,Se=he.y+Number(fe[1]||0)*2,ge=k(Ae,Se,he.z,nf);H(oe.sprite,ge);let xe=_(ge),pe=xe*oe.sprite.userData.cssWidth*.5,ft=of(oe.data);for(let qe=0;qe<oe.lines.length;qe+=1){let Ye=te(ft[qe]||oe.data.anchor);po.copy(ge).sub(Ye);let Ve=po.length();Ve>pe+xe?(po.setLength(Ve-pe),po.add(Ye)):po.copy(ge),Nn(oe.lines[qe],Ye,po)}}else if(oe.kind==="dim"){let Y=te(oe.data.a),he=te(oe.data.b),fe=F(Y,tf),Ae=F(he,nf),Se=Ae.x-fe.x,ge=Ae.y-fe.y,xe=Math.hypot(Se,ge)||1e-6;Se/=xe,ge/=xe;let pe=Number(oe.data.offset)||.04,ft=-ge*pe*2,qe=Se*pe*2,Ye=(fe.z+Ae.z)*.5,Ve=k(fe.x+ft,fe.y+qe,Ye,new D),pt=k(Ae.x+ft,Ae.y+qe,Ye,new D),W=_(Ve),Ee=W*6,Te=W*8;Kn.copy(Ve).sub(Y);let Le=Kn.length()||1;Kn.multiplyScalar((Le+Te)/Le);let ht=Y.clone().add(Kn);Kn.copy(pt).sub(he);let B=Kn.length()||1;Kn.multiplyScalar((B+Te)/B);let q=he.clone().add(Kn),G=Y.clone().lerp(Ve,Math.min(.85,Ee/Le)),de=he.clone().lerp(pt,Math.min(.85,Ee/B));Nn(oe.lines[0],G,ht),Nn(oe.lines[1],de,q),Nn(oe.lines[2],Ve,pt);let ie=W*10,ue=k(fe.x+ft-ge*.012,fe.y+qe+Se*.012,Ye,new D).sub(Ve);ue.lengthSq()<1e-16?ue.set(0,ie,0):ue.setLength(ie),Nn(oe.lines[3],Ve.clone().sub(ue),Ve.clone().add(ue)),Nn(oe.lines[4],pt.clone().sub(ue),pt.clone().add(ue)),Ha.copy(Ve).lerp(pt,.5);let Q=k(fe.x+ft-ge*.03,fe.y+qe+Se*.03,Ye,new D).sub(k(fe.x+ft,fe.y+qe,Ye,new D));Q.lengthSq()>1e-12&&Ha.add(Q);let $e=Ai(oe.data.text,V)||Yh(Y.distanceTo(he));oe.sprite.userData.labelText!==$e&&(le(oe.sprite,[$e]),oe.sprite.userData.labelText=$e),H(oe.sprite,Ha)}else if(oe.kind==="line"){let Y=oe.data.points.map(fe=>te(fe)),he=[];for(let fe of Y)he.push(fe.x,fe.y,fe.z);if(oe.lines[0].geometry.setPositions(he),oe.lines[0].computeLineDistances(),oe.data.arrow&&Y.length>=2&&oe.lines.length>=3){let fe=Y[Y.length-2],Ae=Y[Y.length-1],Se=Ae.clone().sub(fe);if(Se.lengthSq()>1e-12){Se.normalize();let ge=_(Ae),xe=Se.clone().multiplyScalar(-ge*16),pe=new D().crossVectors(Se,n().up).normalize().multiplyScalar(ge*7);pe.lengthSq()<1e-16&&pe.set(ge*7,0,0),Nn(oe.lines[1],Ae,Ae.clone().add(xe).add(pe)),Nn(oe.lines[2],Ae,Ae.clone().add(xe).sub(pe))}}if(oe.sprite){let fe=Y[0].clone().lerp(Y[Y.length-1],.5);H(oe.sprite,fe)}}let we=F(s(),po).z;if(y){let oe=k(-.94,.9,we,new D);H(y,oe)}let ee=i(),Ce=Qh(ee??NaN);if(g&&E){let oe=ee!=null&&ee>8?2:1,Y=k(-.9,-.86,we,new D),he=k(-.9+.08,-.86,we,new D).sub(Y),fe=_(Y),Ae=ee&&ee>0?oe/ee*Math.max(1,o().clientWidth):80;he.lengthSq()>1e-12?he.setLength(Math.max(Ae*fe,fe*40)):he.set(fe*80,0,0),Nn(E,Y,Y.clone().add(he));let Se=g.userData.labelText,ge=Ce?`${Ce}  \xB7  ${Math.round(oe*1e3)} mm`:"";Se!==ge&&(le(g,ge?[ge]:["\u2014"]),g.userData.labelText=ge);let xe=k(-.9,-.8,we,new D).sub(Y);H(g,Y.clone().add(xe))}}return{group:l,setSpec(K){u=K&&typeof K=="object"?K:null,j(),re()},setInk(K){f=K==="plate"?"plate":"viewer",j(),re()},setVisible(K){p=!!K,N(),l.visible&&re()},isVisible(){return p},relocalize(){j(),re()},glyphBoundsNdc(){let K=o(),V=Math.max(1,K.clientWidth),me=Math.max(1,K.clientHeight),we=1/0,ee=-1/0,Ce=1/0,oe=-1/0,Y=!1;for(let he of m){let fe=he.sprite;if(!fe||fe===y||fe===g||he.kind!=="callout"&&he.kind!=="dim"&&he.kind!=="line")continue;let Ae=F(fe.position),Se=(fe.userData.cssWidth||0)/V,ge=(fe.userData.cssHeight||0)/me;we=Math.min(we,Ae.x-Se),ee=Math.max(ee,Ae.x+Se),Ce=Math.min(Ce,Ae.y-ge),oe=Math.max(oe,Ae.y+ge),Y=!0}return Y?{minX:we,maxX:ee,minY:Ce,maxY:oe}:null},update:re,clear(){u=null,C(),l.visible=!1}}}var em=2,tm=.45,sf=.015;function za(t){let e=new Ke().setFromObject(t);if(e.isEmpty())return{cx:0,cz:0,minY:0,spanM:0,scale:1,liftM:sf};let n=new D;e.getSize(n);let o=Math.max(n.x,n.y,n.z,1e-9),r=o>em?tm/o:1;return{cx:(e.min.x+e.max.x)/2,cz:(e.min.z+e.max.z)/2,minY:e.min.y,spanM:o,scale:r,liftM:sf}}function af(t,e=za(t)){let{cx:n,cz:o,minY:r,scale:i,liftM:s}=e;return t.position.set(-n*i,-r*i+s,-o*i),t.scale.setScalar(i),t.updateMatrixWorld(!0),e}var nm=6e4,om=.02,Fa=new D,cf=new lt;function lf(t){let e=Math.min(1,Math.max(0,Number(t)/100));return Math.max(om,e)}function uf(t,e){return t===1?e<=0:t===2?e>=100:!0}function ff(t,e){let n=Array.isArray(t)?t.filter(S=>S&&S.id):[],o=e.now||(()=>performance.now()),r=e.travelMs??nm,i=e.requestFrame||(typeof requestAnimationFrame=="function"?requestAnimationFrame.bind(globalThis):null),s=e.cancelFrame||(typeof cancelAnimationFrame=="function"?cancelAnimationFrame.bind(globalThis):null),c=new Map,l=new Map,u=null;for(let S of n)c.set(String(S.id),{record:S,pivot:null,pct:50,motion:0,t0:0,pct0:50}),S.actuator&&l.set(String(S.actuator),String(S.id));function f(S){if(S.pivot)return S.pivot;let C=e.findMeshesById(S.record.id)||[];if(!C.length)return null;let I=C[0].parent;if(!I)return null;I.updateWorldMatrix(!0,!1);let N=Array.isArray(S.record.top)?S.record.top.map(Number):null;if(N&&N.length>=3)Fa.set(N[0],N[1],N[2]);else{let te=new Ke;for(let F of C)te.expandByObject(F);Fa.set((te.min.x+te.max.x)/2,te.max.y,(te.min.z+te.max.z)/2)}let j=new Fe;j.name=`blind-pivot:${S.record.id}`,I.add(j),j.position.copy(I.worldToLocal(Fa.clone())),I.getWorldQuaternion(cf),j.quaternion.copy(cf).invert(),j.updateWorldMatrix(!0,!1);for(let te of C)j.attach(te);return S.pivot=j,j}function p(S,C){let I=f(S);I&&(I.scale.y=lf(C),S.pct=C)}function h(S,C=o()){if(!S.motion)return S.pct;let I=100/r,N=(C-S.t0)*I*(S.motion===2?1:-1);return Math.min(100,Math.max(0,S.pct0+N))}function m(){u=null;let S=!1,C=o();for(let I of c.values()){if(!I.motion)continue;let N=h(I,C);p(I,N),uf(I.motion,N)||(S=!0)}S&&(e.onFrame?.(),i&&(u=i(m)))}function y(){if(u!=null||!i)return;let S=!1;for(let C of c.values())if(C.motion&&!uf(C.motion,h(C))){S=!0;break}S&&(u=i(m))}function g(S,C,I=0){let N=c.get(String(S));if(!N)return;let j=Math.min(100,Math.max(0,Number(C)));N.pct0=j,N.t0=o(),N.motion=I===1||I===2?I:0,p(N,j),y()}function E(S,C,I=0){let N=l.get(String(S));N&&g(N,C,I)}function x(S,C,I=0,N){for(let j of S||[]){let te=N?.(j)||j;E(te,C,I),te!==j&&E(j,C,I)}}function T(S){if(S)for(let C of Object.values(S)){if(!C?.id||!C?.globalId)continue;let I=l.get(String(C.id));I&&l.set(String(C.globalId),I)}}function A(){for(let S of c.values())p(S,h(S));y()}function v(){u!=null&&(s?.(u),u=null)}return{records:n,setCloth:g,setActuator:E,setActuators:x,bindActuatorGlobalIds:T,scaleForPct:lf,resync:A,pctOf(S){let C=c.get(String(S));return C?h(C):null},destroy:v}}var rm="blueprints.camera.";var im=new Set([1]),sm=50;function df(t){return`${rm}${String(t||"").trim()}`}function mr(t){if(!Array.isArray(t)||t.length<3)return null;let e=Number(t[0]),n=Number(t[1]),o=Number(t[2]);return!Number.isFinite(e)||!Number.isFinite(n)||!Number.isFinite(o)?null:[e,n,o]}function Va(t,e){let n=t[0]-e[0],o=t[1]-e[1],r=t[2]-e[2];return n*n+o*o+r*r}function am(t){if(!t||typeof t!="object")return null;let e=mr(t.min),n=mr(t.max);if(e&&n)return{center:[(e[0]+n[0])/2,(e[1]+n[1])/2,(e[2]+n[2])/2],span:Math.max(n[0]-e[0],n[1]-e[1],n[2]-e[2],0)};let o=mr(t.center),r=Number(t.span);return o&&Number.isFinite(r)&&r>=0?{center:o,span:r}:null}function cm(t,e,n){let o=am(n);if(!o)return!0;let r=Math.max(o.span,1)*sm,i=r*r;return Va(t,o.center)<=i&&Va(e,o.center)<=i}function pf(t,e){let n=t&&typeof t=="object"?t:null;if(!n)return null;let o=mr(n.position),r=mr(n.target);if(!o||!r)return null;let i=n.mode==="walk"?"walk":n.mode==="orbit"?"orbit":null;if(!i||i==="orbit"&&Va(o,r)<1e-12||!cm(o,r,e))return null;let s={v:1,mode:i,position:o,target:r},c=Number(n.heightCm);return Number.isFinite(c)&&c>=50&&c<=250&&(s.heightCm=c),s}function hf(t,e,n){if(!t||!e)return null;try{let o=t.getItem(df(e));if(!o)return null;let r=JSON.parse(o);return!r||typeof r!="object"||!im.has(r.v)?null:pf(r,n)}catch{return null}}function mf(t,e,n){if(!t||!e)return!1;let o=pf(n);if(!o)return!1;try{return t.setItem(df(e),JSON.stringify(o)),!0}catch{return!1}}var lm=`
:root {
  color-scheme: light dark;
  --safe-t: env(safe-area-inset-top, 0px);
  --safe-r: env(safe-area-inset-right, 0px);
  --safe-b: env(safe-area-inset-bottom, 0px);
  --safe-l: env(safe-area-inset-left, 0px);
  --bg: #e8e8ed;
  --fg: #1c1c1e;
  --fg-secondary: rgba(60, 60, 67, 0.78);
  --glass: rgba(255, 255, 255, 0.28);
  --glass-strong: rgba(255, 255, 255, 0.72);
  --glass-border: rgba(255, 255, 255, 0.55);
  --hairline: rgba(60, 60, 67, 0.16);
  --fill: rgba(120, 120, 128, 0.18);
  --fill-active: rgba(120, 120, 128, 0.32);
  --accent: #007aff;
  --accent-fg: #fff;
  --danger-fg: #ff3b30;
  --shadow: 0 10px 36px rgba(0, 0, 0, 0.1), 0 1px 2px rgba(0, 0, 0, 0.05);
  --radius: 20px;
  --radius-sm: 12px;
  --blur: 40px;
  --sheet-w: min(22rem, 42vw);
  --sheet-partial-h: 40vh;
  --sheet-full-h: calc(100dvh - var(--safe-t) - 3.5rem);
  --sheet-peek-h: 2.15rem;
  --chrome-pad: 12px;
}

@media (prefers-color-scheme: dark) {
  :root {
    --bg: #1c1c1e;
    --fg: #f5f5f7;
    --fg-secondary: rgba(235, 235, 245, 0.68);
    --glass: rgba(28, 28, 30, 0.38);
    --glass-strong: rgba(58, 58, 60, 0.82);
    --glass-border: rgba(255, 255, 255, 0.14);
    --hairline: rgba(84, 84, 88, 0.55);
    --fill: rgba(120, 120, 128, 0.28);
    --fill-active: rgba(120, 120, 128, 0.42);
    --shadow: 0 12px 40px rgba(0, 0, 0, 0.4), 0 1px 2px rgba(0, 0, 0, 0.28);
  }
}

html, body {
  margin: 0;
  height: 100%;
  overflow: hidden;
  background: var(--bg);
  color: var(--fg);
  font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", sans-serif;
  -webkit-font-smoothing: antialiased;
  position: relative;
}

canvas {
  position: absolute;
  inset: 0;
  z-index: 0;
  display: block;
  width: 100%;
  height: 100%;
  touch-action: none;
}

.top-chrome {
  position: fixed;
  z-index: 4;
  top: calc(var(--safe-t) + var(--chrome-pad));
  left: calc(var(--safe-l) + var(--chrome-pad));
  right: calc(var(--safe-r) + var(--chrome-pad));
  display: flex;
  gap: 8px;
  align-items: flex-start;
  justify-content: space-between;
  pointer-events: none;
}

.top-chrome-start,
.top-chrome-end {
  display: flex;
  gap: 8px;
  align-items: center;
  pointer-events: none;
}

.top-chrome-start {
  flex: 1 1 auto;
  flex-wrap: wrap;
  min-width: 0;
}

.top-chrome-end { flex: 0 0 auto; }

.top-chrome-start > *,
.top-chrome-end > * { pointer-events: auto; }

.chrome-btn {
  appearance: none;
  position: relative;
  z-index: 1;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 2.75rem;
  height: 2.75rem;
  padding: 0 0.95rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--fg);
  font: inherit;
  font-size: 0.95rem;
  font-weight: 600;
  letter-spacing: -0.01em;
  text-decoration: none;
  cursor: pointer;
  box-shadow: var(--shadow);
  -webkit-backdrop-filter: blur(var(--blur)) saturate(1.6);
  backdrop-filter: blur(var(--blur)) saturate(1.6);
  transition: background 0.15s ease, transform 0.12s ease;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}

.chrome-btn:active { transform: scale(0.96); }
.chrome-btn:disabled { opacity: 0.55; cursor: wait; }
.chrome-btn.is-active {
  background: var(--glass-strong);
  box-shadow: inset 0 0 0 1.5px var(--accent), var(--shadow);
  color: var(--accent);
}
.chrome-btn.is-live {
  min-width: 5.5rem;
  font-variant-numeric: tabular-nums;
  font-feature-settings: "tnum" 1;
  letter-spacing: -0.02em;
}
#ar:not([hidden]),
#measure:not([hidden]),
#walk:not([hidden]),
#labels:not([hidden]),
#drawing:not([hidden]) { min-width: auto; }

@media (max-width: 720px) {
  .chrome-btn {
    height: 2.25rem;
    padding: 0 0.65rem;
    font-size: 0.82rem;
  }
}

.measure-crosshair {
  position: fixed;
  z-index: 2;
  width: 0;
  height: 0;
  pointer-events: none;
  transform: translate(-50%, -50%);
}
.measure-crosshair-h,
.measure-crosshair-v {
  position: absolute;
  left: 50%;
  top: 50%;
  background: rgba(255, 214, 10, 0.95);
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.35);
}
.measure-crosshair-h {
  width: 28px;
  height: 2px;
  transform: translate(-50%, -50%);
}
.measure-crosshair-v {
  width: 2px;
  height: 28px;
  transform: translate(-50%, -50%);
}
.measure-crosshair-dot {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #fff;
  border: 1.5px solid rgba(0, 0, 0, 0.45);
  transform: translate(-50%, -50%);
}
.measure-crosshair[data-snap="vertex"] .measure-crosshair-h,
.measure-crosshair[data-snap="vertex"] .measure-crosshair-v {
  background: rgba(255, 69, 58, 0.95);
}
.measure-crosshair[data-snap="edge"] .measure-crosshair-h,
.measure-crosshair[data-snap="edge"] .measure-crosshair-v,
.measure-crosshair[data-snap="perp"] .measure-crosshair-h,
.measure-crosshair[data-snap="perp"] .measure-crosshair-v {
  background: rgba(255, 214, 10, 0.95);
}
.measure-crosshair[data-snap="face"] .measure-crosshair-h,
.measure-crosshair[data-snap="face"] .measure-crosshair-v {
  background: rgba(100, 210, 255, 0.95);
}

/* After .chrome-btn so display:none wins on narrow viewports */
.sheet-toggle { display: none; }

@media (min-width: 768px) {
  .sheet-toggle { display: inline-flex; }
}

.sheet {
  position: fixed;
  z-index: 3;
  display: flex;
  flex-direction: column;
  color: var(--fg);
  background: var(--glass);
  border: 1px solid var(--glass-border);
  box-shadow: var(--shadow);
  -webkit-backdrop-filter: blur(var(--blur)) saturate(1.7);
  backdrop-filter: blur(var(--blur)) saturate(1.7);
  transition: transform 0.34s cubic-bezier(0.32, 0.72, 0, 1),
    height 0.34s cubic-bezier(0.32, 0.72, 0, 1),
    max-height 0.34s cubic-bezier(0.32, 0.72, 0, 1),
    opacity 0.24s ease;
  will-change: transform, height;
}

.sheet.is-dragging {
  transition: none;
}

.sheet-handle {
  appearance: none;
  flex: 0 0 auto;
  align-self: center;
  width: 100%;
  max-width: 100%;
  height: 1.35rem;
  margin: 0;
  padding: 0.4rem 0 0.15rem;
  border: 0;
  background: transparent;
  cursor: grab;
  touch-action: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  outline: none;
}

.sheet-handle:active { cursor: grabbing; }

.sheet-handle::after {
  content: "";
  display: block;
  width: 2.35rem;
  height: 0.32rem;
  margin: 0 auto;
  border-radius: 999px;
  background: var(--fg-secondary);
  opacity: 0.55;
  transition: opacity 0.12s ease, background 0.12s ease;
}

.sheet-handle:active::after {
  opacity: 0.95;
  background: var(--fg);
}

.sheet-scroll {
  flex: 1 1 auto;
  min-height: 0;
  overflow: auto;
  -webkit-overflow-scrolling: touch;
  padding: 0.15rem 1rem calc(1rem + var(--safe-b));
  overscroll-behavior: contain;
  /* Vertical pans scroll the sheet; children opt into horizontal (sliders). */
  touch-action: pan-y;
}

.sheet[data-detent="peek"]:not(.is-dragging) .sheet-scroll {
  pointer-events: none;
  opacity: 0;
}

.sheet.is-dragging .sheet-scroll {
  opacity: 1;
  pointer-events: none;
}

.sheet-section + .sheet-section {
  margin-top: 1.1rem;
  padding-top: 1rem;
  border-top: 1px solid var(--hairline);
}

.sheet-title {
  margin: 0 0 0.55rem;
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--fg-secondary);
}

/* Narrow: bottom sheet \u2014 flush to bottom, only top corners rounded */
@media (max-width: 767px) {
  .sheet {
    left: 0;
    right: 0;
    bottom: 0;
    height: var(--sheet-peek-h);
    max-height: var(--sheet-full-h);
    border-radius: var(--radius) var(--radius) 0 0;
    border-bottom: 0;
  }
  .sheet[data-detent="peek"] {
    height: calc(var(--sheet-peek-h) + var(--safe-b));
  }
  .sheet[data-detent="partial"] {
    height: calc(var(--sheet-partial-h) + var(--safe-b));
  }
  .sheet[data-detent="full"] {
    height: var(--sheet-full-h);
  }
}

/* Wide: classic right pane (no grabber) */
@media (min-width: 768px) {
  .sheet {
    top: 0;
    right: 0;
    bottom: 0;
    width: var(--sheet-w);
    border-radius: 0;
    border-right: 0;
    height: auto;
    padding-top: calc(var(--safe-t) + 4.25rem);
  }
  .sheet-handle { display: none; }
  .sheet-scroll {
    padding-top: 0.35rem;
    padding-right: calc(1rem + var(--safe-r));
    padding-bottom: calc(1rem + var(--safe-b));
  }
  .sheet[data-detent="closed"] {
    transform: translateX(100%);
    opacity: 1;
    pointer-events: none;
  }
  .sheet[data-detent="open"] {
    transform: translateX(0);
    opacity: 1;
  }
  .sheet.is-dragging {
    pointer-events: auto;
  }
}

.seg {
  display: flex;
  gap: 2px;
  padding: 3px;
  border-radius: var(--radius-sm);
  background: var(--fill);
}

.seg + .seg {
  margin-top: 0.55rem;
}

.edges-block {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin-top: 0.55rem;
}

.edges-label {
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--fg-secondary);
}

.seg button {
  appearance: none;
  flex: 1 1 0;
  min-width: 0;
  margin: 0;
  padding: 0.55rem 0.35rem;
  border: 0;
  border-radius: 10px;
  background: transparent;
  color: var(--fg);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.15s ease, box-shadow 0.15s ease;
}

.seg button.is-active,
.seg button:active {
  background: var(--glass-strong);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

.scene-list {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 0.55rem;
}

.scene-list button {
  appearance: none;
  flex: 0 1 auto;
  max-width: 100%;
  margin: 0;
  padding: 0.5rem 0.7rem;
  border: 0;
  border-radius: 10px;
  background: var(--fill);
  color: var(--fg);
  font: inherit;
  font-size: 0.82rem;
  font-weight: 600;
  line-height: 1.25;
  text-align: center;
  cursor: pointer;
}

.scene-list button.is-active,
.scene-list button:active {
  background: var(--glass-strong);
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.12);
}

.parts {
  display: flex;
  flex-direction: column;
  gap: 0;
}

.part-group {
  display: flex;
  flex-direction: column;
}

.part-children {
  display: flex;
  flex-direction: column;
}

.part-children[hidden] {
  display: none;
}

.part-row {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  min-height: 2.65rem;
  padding: 0.15rem 0.15rem 0.15rem calc(0.15rem + var(--part-depth, 0) * 0.95rem);
  font-size: 0.95rem;
  font-weight: 500;
  letter-spacing: -0.01em;
  user-select: none;
  -webkit-user-select: none;
}

.part-group-row {
  cursor: pointer;
  border-radius: 0.45rem;
}

.part-group-row:active {
  background: var(--fill);
}

.part-disclosure {
  appearance: none;
  flex: 0 0 auto;
  width: 1.35rem;
  height: 1.35rem;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 0.3rem;
  background: transparent;
  color: var(--fg-secondary);
  cursor: pointer;
  position: relative;
}

.part-disclosure::before {
  content: "";
  position: absolute;
  top: 50%;
  left: 50%;
  width: 0.42rem;
  height: 0.42rem;
  border-right: 2px solid currentColor;
  border-bottom: 2px solid currentColor;
  transform: translate(-60%, -60%) rotate(-45deg);
  transition: transform 0.2s cubic-bezier(0.32, 0.72, 0, 1);
}

.part-group.is-expanded > .part-group-row > .part-disclosure::before {
  transform: translate(-50%, -70%) rotate(45deg);
}

.part-row .part-name {
  flex: 0 0 var(--part-name-col, auto);
  width: var(--part-name-col, auto);
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.part-group-row .part-name {
  font-weight: 600;
}

.part-disclosure-spacer {
  flex: 0 0 auto;
  width: 1.35rem;
  height: 1.35rem;
  pointer-events: none;
}

.part-opacity-wrap {
  flex: 1 1 0;
  min-width: 5rem;
  display: flex;
  align-items: center;
  /* Tall hit area; thumb stays visually moderate. */
  min-height: 2.85rem;
  margin: 0;
}

.part-opacity-wrap .coop-range.part-opacity {
  flex: 1 1 auto;
  width: 100%;
  height: 2.85rem;
}

.part-sync {
  appearance: none;
  flex: 0 0 auto;
  margin: 0 0 0 0.35rem;
  padding: 0.2rem 0.45rem;
  border: 0;
  border-radius: 0.35rem;
  background: var(--fill);
  color: var(--accent);
  font: inherit;
  font-size: 0.72rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 1.2;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}

.part-sync:active {
  background: var(--fill-active);
}

.part-sync[hidden] {
  display: none !important;
}

/* Padlock (visibilityState.js locks; docs/viewer/VisibilityState.md).
   44 pt target. Open and faint when unlocked, closed and accent-filled
   when locked, closed and dimmed when a parent group holds the lock. */
.part-lock {
  appearance: none;
  flex: 0 0 auto;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  margin: 0 -0.35rem 0 0;
  padding: 0;
  border: 0;
  border-radius: 0.6rem;
  background: transparent;
  color: var(--fg-secondary);
  opacity: 0.45;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
  touch-action: manipulation;
}
.part-lock:active { background: var(--fill); }
.part-lock.is-on {
  color: var(--accent);
  opacity: 1;
}
.part-lock.is-inherited {
  color: var(--accent);
  opacity: 0.4;
  cursor: default;
}
/* The wrap still swallows taps (so a locked group row does not fold);
   only the slider inside ignores them. */
.part-row.is-locked .part-opacity-wrap {
  opacity: 0.4;
}
.part-row.is-locked .part-opacity-wrap > * {
  pointer-events: none;
}
.part-row.is-locked .part-sync { display: none !important; }

.parts-footer {
  display: flex;
  justify-content: flex-end;
  padding: 0.5rem 0 0.15rem;
}
.parts-reset {
  appearance: none;
  min-height: 2.75rem;
  padding: 0 1rem;
  border: 0;
  border-radius: 0.6rem;
  background: var(--fill);
  color: var(--accent);
  font: inherit;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.parts-reset:active { background: var(--fill-active); }

.cuts {
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
}

.cut-row {
  display: flex;
  gap: 0.55rem;
  align-items: center;
  min-height: 2rem;
}

.cut-label {
  flex: 0 0 auto;
  min-width: 5.5rem;
  font-size: 0.82rem;
  font-variant-numeric: tabular-nums;
  color: var(--fg-secondary);
}

/* Cooperative horizontal slider: UA scrolls vertically (touch-action: pan-y);
   JS only scrubs on horizontal drag (no tap-to-seek). Replaces native range,
   which steals the whole touch on many mobile browsers (esp. iOS). */
.coop-range {
  flex: 1;
  min-width: 0;
  height: 1.75rem;
  margin: 0;
  padding: 0;
  display: flex;
  align-items: center;
  touch-action: pan-y;
  cursor: pointer;
  outline: none;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
}

.coop-range:focus-visible .coop-range-thumb {
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--accent) 45%, transparent);
}

.coop-range-track {
  position: relative;
  width: 100%;
  height: 0.28rem;
  border-radius: 999px;
  background: var(--fill-active);
}

.coop-range-fill {
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 0%;
  border-radius: inherit;
  background: var(--accent);
  pointer-events: none;
}

.coop-range-thumb {
  position: absolute;
  top: 50%;
  left: 0%;
  width: 1.35rem;
  height: 1.35rem;
  margin-top: -0.675rem;
  margin-left: -0.675rem;
  border-radius: 50%;
  background: #fff;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.28), 0 0 0 1px rgba(0, 0, 0, 0.06);
  pointer-events: none;
}

.fov {
  margin-top: 0.65rem;
}

.fov-row {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  min-height: 2rem;
}

.fov-label,
.fov-value {
  flex: 0 0 auto;
  font-size: 0.82rem;
  font-variant-numeric: tabular-nums;
  color: var(--fg-secondary);
}

.fov-value {
  min-width: 2.6rem;
  text-align: right;
  color: var(--fg);
}

.fov-range .fov-detent {
  position: absolute;
  top: 50%;
  width: 2px;
  height: 0.55rem;
  margin-top: -0.275rem;
  margin-left: -1px;
  border-radius: 1px;
  background: var(--fg-secondary);
  opacity: 0.55;
  pointer-events: none;
}

.cut-remove {
  appearance: none;
  flex: 0 0 auto;
  width: 2rem;
  height: 2rem;
  padding: 0;
  border: 0;
  border-radius: 999px;
  background: var(--fill);
  color: var(--danger-fg);
  font: inherit;
  font-size: 1.15rem;
  line-height: 1;
  cursor: pointer;
}

.cut-remove:active {
  background: var(--fill-active);
}

#err {
  display: none;
  position: fixed;
  z-index: 5;
  top: calc(var(--safe-t) + 4.25rem);
  left: calc(var(--safe-l) + 12px);
  right: calc(var(--safe-r) + 12px);
  max-width: 28rem;
  margin: 0;
  padding: 0.85rem 1rem;
  border-radius: var(--radius-sm);
  border: 1px solid rgba(255, 59, 48, 0.35);
  background: rgba(255, 59, 48, 0.16);
  color: var(--fg);
  font: inherit;
  font-size: 0.9rem;
  white-space: pre-wrap;
  -webkit-backdrop-filter: blur(16px);
  backdrop-filter: blur(16px);
}

@media (min-width: 768px) {
  #err { right: auto; }
}

.ifc-entry {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin: 1.1rem 0 0.2rem;
  padding: 0.75rem 0.9rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--fill);
  color: var(--fg);
  font: inherit;
  font-size: 1rem;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ifc-entry:active { background: var(--fill-active); }
.ifc-entry-chevron {
  color: var(--fg-secondary);
  font-size: 1.25rem;
  line-height: 1;
}
.ifc-head {
  position: sticky;
  top: 0;
  z-index: 2;
  margin: 0 -1rem;
  padding: 0 0.85rem 0.2rem;
  background: var(--bg);
}
.ifc-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}
.ifc-back, .ifc-show-all, .ifc-crumb, .ifc-action, .ifc-menu-btn {
  appearance: none;
  border: 0;
  background: transparent;
  color: var(--accent, #0a84ff);
  font: inherit;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ifc-back {
  min-height: 2.75rem;
  padding: 0.2rem 0.35rem;
  font-size: 1.05rem;
  font-weight: 560;
}
.ifc-show-all {
  min-height: 2.75rem;
  padding: 0.2rem 0.45rem;
  font-size: 0.95rem;
}
.ifc-crumbs {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.15rem 0.2rem;
  color: var(--fg-secondary);
  font-size: 0.78rem;
}
.ifc-crumb {
  max-width: 9rem;
  padding: 0.15rem 0.2rem;
  overflow: hidden;
  color: var(--fg-secondary);
  font-size: 0.78rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ifc-crumb-sep { opacity: 0.6; }
.ifc-list { position: relative; }
.ifc-list-window { position: absolute; left: 0; right: 0; top: 0; }
.ifc-row {
  display: flex;
  align-items: center;
  gap: 0.2rem;
  box-sizing: border-box;
  border-bottom: 1px solid var(--hairline);
  touch-action: manipulation;
  -webkit-user-select: none;
  user-select: none;
  -webkit-tap-highlight-color: transparent;
  cursor: pointer;
}
.ifc-row.is-target { background: rgba(10, 132, 255, 0.28); }
.ifc-row-lock {
  appearance: none;
  flex: 0 0 auto;
  margin-left: auto;
  min-width: 2.75rem;
  height: 100%;
  min-height: 2.75rem;
  padding: 0;
  border: 0;
  background: transparent;
  font-size: 0.95rem;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ifc-row-lock.is-inherited { opacity: 0.4; cursor: default; }
.ifc-row.is-hidden .ifc-row-name {
  opacity: 0.4;
  text-decoration: line-through;
}
.ifc-disclosure, .ifc-disclosure-spacer {
  flex: 0 0 1.7rem;
  width: 1.7rem;
  height: 1.7rem;
}
.ifc-disclosure {
  appearance: none;
  border: 0;
  border-radius: 0.4rem;
  background: transparent;
  color: var(--fg-secondary);
  font: inherit;
  font-size: 0.95rem;
  cursor: pointer;
}
.ifc-row-text {
  display: flex;
  flex-direction: column;
  min-width: 0;
  gap: 0.05rem;
}
.ifc-row-name {
  overflow: hidden;
  font-size: 0.98rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ifc-row-meta {
  overflow: hidden;
  color: var(--fg-secondary);
  font-size: 0.72rem;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.ifc-menu {
  position: fixed;
  z-index: 6;
  box-sizing: border-box;
  max-width: min(20rem, calc(100vw - 1rem));
  max-height: min(70vh, 28rem);
  overflow: auto;
  padding: 0.75rem 0.8rem;
  border: 1px solid var(--glass-border);
  border-radius: var(--radius);
  background: var(--glass);
  color: var(--fg);
  box-shadow: var(--shadow);
  -webkit-backdrop-filter: blur(var(--blur)) saturate(1.7);
  backdrop-filter: blur(var(--blur)) saturate(1.7);
  -webkit-overflow-scrolling: touch;
}
.ifc-menu[hidden] { display: none; }
/* .seg { display: flex } and .ifc-crumbs { display: flex } beat the HTML
   hidden attribute on their own; force the picker and path bar off when
   JS sets hidden (info screens, and the Groups tab has no path bar). */
.seg[hidden],
.ifc-tabs[hidden],
.ifc-crumbs[hidden] { display: none; }
.ifc-info-swap {
  appearance: none;
  display: block;
  width: 100%;
  margin: 0;
  padding: 0;
  border: 0;
  background: transparent;
  color: inherit;
  font: inherit;
  text-align: left;
  cursor: pointer;
  touch-action: manipulation;
  -webkit-tap-highlight-color: transparent;
}
.ifc-name {
  margin-top: 0.05rem;
  font-size: 1.05rem;
  font-weight: 650;
  overflow-wrap: anywhere;
}
.ifc-kicker {
  color: var(--fg-secondary);
  font-size: 0.68rem;
  font-weight: 650;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}
.ifc-gid, .ifc-value, .ifc-note {
  margin-top: 0.12rem;
  font-size: 0.92rem;
  overflow-wrap: anywhere;
}
.ifc-gid { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 0.78rem; }
.ifc-note { white-space: pre-wrap; }
.ifc-line { margin-top: 0.55rem; }
.ifc-actions, .ifc-menu { display: flex; flex-direction: column; gap: 0.35rem; }
.ifc-info .ifc-actions { margin-top: 0.75rem; }
.ifc-action, .ifc-menu-btn {
  min-height: 2.75rem;
  padding: 0.45rem 0.7rem;
  border-radius: var(--radius-sm);
  background: var(--fill);
  color: var(--fg);
  font-size: 1rem;
  text-align: center;
}
.ifc-action:active, .ifc-menu-btn:active { background: var(--fill-active); }
.bp-switch-host, .bp-switch-panel { margin-top: 0.65rem; }
.bp-switch-diagram {
  display: block;
  width: 100%;
  height: auto;
  margin: 0.35rem 0 0.5rem;
  overflow: visible;
}
.bp-sw-lane { fill: var(--fg-secondary); font-size: 10px; }
.bp-sw-node rect { fill: var(--fill); stroke: var(--fg-secondary); stroke-width: 1; }
.bp-sw-node.is-current rect { fill: var(--fill-active); stroke: var(--fg); stroke-width: 1.5; }
.bp-sw-node-label { fill: var(--fg); font-size: 8px; font-family: ui-monospace, SFMono-Regular, Menlo, monospace; }
.bp-sw-edge { stroke: var(--fg-secondary); stroke-width: 1; opacity: 0.55; }
.bp-sw-edge.is-active { stroke: var(--fg); stroke-width: 1.75; opacity: 1; }
.bp-sw-edge-label { fill: var(--fg-secondary); font-size: 7px; }
.bp-sw-edge-label.is-active { fill: var(--fg); }
.bp-sw-hold { fill: #3b82f6; }
.bp-sw-idle { fill: #f59e0b; }
.ifc-menu { z-index: 8; padding: 0.45rem; touch-action: manipulation; }
.ifc-tabs {
  margin: 0.15rem 0 0.35rem;
}
.ifc-panes {
  position: relative;
  overflow: hidden;
}
.ifc-panes-track {
  display: flex;
  width: 200%;
  will-change: transform;
  transition: transform 0.32s ease;
}
.ifc-panes-track.is-groups {
  transform: translateX(-50%);
}
.ifc-panes-track.is-instant {
  transition: none;
}
.ifc-pane {
  box-sizing: border-box;
  flex: 0 0 50%;
  width: 50%;
  min-width: 0;
}
@media (prefers-reduced-motion: reduce) {
  .ifc-panes-track { transition: none; }
}
.ifc-info {
  padding: 0.2rem 0 1.25rem;
}
.ifc-info-title {
  margin: 0.15rem 0 0.7rem;
}
.ifc-info-section {
  margin-top: 0.85rem;
}
.ifc-info-link {
  appearance: none;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.05rem;
  width: 100%;
  min-height: 2.75rem;
  margin-top: 0.3rem;
  padding: 0.4rem 0.7rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--fill);
  color: var(--fg);
  font: inherit;
  text-align: left;
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.ifc-info-link:active { background: var(--fill-active); }
`,gf=!1;function um(){if(gf)return;gf=!0;let t=document.createElement("style");t.id="bp-viewer-chrome",t.textContent=lm,document.head.appendChild(t)}function yf(t){um();let e=document.getElementById("sheet"),n=document.getElementById("sheet-handle"),o=document.getElementById("sheet-scroll"),r=window.matchMedia("(min-width: 768px)"),i=window.matchMedia("(prefers-color-scheme: dark)"),s=[],c="peek";function l(){return r.matches}function u(){return c}function f(){for(let W of s)W(c)}function p(W){s.push(W),W(c)}function h(){if(!e||!o)return;let W=document.getElementById("sheet-inspector"),Ee=document.getElementById("sheet-main");if(W&&!W.hidden&&Ee?.hidden){let Q=parseFloat(e.style.getPropertyValue("--sheet-partial-h"));if(Number.isFinite(Q)&&Q>0)return Q}let Te=document.getElementById("section-view"),Le=document.getElementById("section-cuts"),ht=n?.offsetHeight||22,B=16,q=0;if(Te&&(q+=Te.offsetHeight),Le){let Q=Le.querySelector(".sheet-title"),Pe=Le.querySelector(".cut-row");q+=32,Q&&(q+=Q.offsetHeight+8),Pe?q+=Pe.offsetHeight:q+=Le.offsetHeight}let G=ht+q+B,de=window.innerHeight||640,ie=Math.round(de*.28),se=Math.round(de*.45),ue=Math.max(ie,Math.min(se,Math.round(G)));return e.style.setProperty("--sheet-partial-h",`${ue}px`),ue}function m(){h(),!l()&&c==="partial"&&f()}function y(W){let Ee=getComputedStyle(document.documentElement).getPropertyValue(`--safe-${W}`).trim(),Te=parseFloat(Ee);return Number.isFinite(Te)?Te:0}function g(){let W={top:0,right:0,bottom:0,left:0};if(!e)return W;if(l()){if(c!=="open")return W;let Te=e.offsetWidth||0;return{top:0,right:Math.max(0,Math.round(Te)),bottom:0,left:0}}if(c!=="partial")return W;let Ee=Math.round(ee()+y("b"));return{top:0,right:0,bottom:Math.max(0,Math.min(window.innerHeight-80,Ee)),left:0}}function E(W,Ee={}){if(!e)return;(l()?["closed","open"]:["peek","partial","full"]).includes(W)||(W=l()?"open":"peek"),c=W,e.dataset.detent=W,e.classList.toggle("sheet-open",W!=="peek"&&W!=="closed"),document.body.classList.toggle("sheet-open",W!=="peek"&&W!=="closed"),v(),Ee.silent||f()}function x(){l()?E("open"):E("peek"),h()}let T=document.getElementById("top-chrome"),A=document.getElementById("sheet-toggle");if(!A&&T){let W=T.querySelector(".top-chrome-end");W||(W=document.createElement("div"),W.className="top-chrome-end",T.append(W)),A=document.createElement("button"),A.type="button",A.id="sheet-toggle",A.className="chrome-btn sheet-toggle",W.append(A)}function v(){if(!A)return;let W=c==="open";A.setAttribute("aria-expanded",W?"true":"false"),A.setAttribute("aria-label",W?"Hide controls":"Show controls"),A.title=W?"Hide controls":"Show controls",A.textContent=W?"\u203A":"\u2039"}A?.addEventListener("click",()=>{l()&&E(c==="open"?"closed":"open")});let S=!1,C=null,I=!1,N=!1,j=0,te=0,F=0,k=0,_="peek",O=0,M=0,H=0,$=0,le=0,re=null,K=12,V=28,me='input, button, a, textarea, select, label, .seg, [role="slider"], [data-no-sheet-drag]';function we(){return Math.max(n?.offsetHeight||34,34)+8}function ee(){return h()||window.innerHeight*.38}function Ce(){let W=window.innerHeight||640;return Math.min(W*.92,W-72)}function oe(){return e?.offsetWidth||0}function Y(W){return W instanceof Element?!!W.closest(me):!1}function he(){if(l()){E(c==="open"?"closed":"open");return}E(c==="peek"?"partial":c==="partial"?"full":"peek")}function fe(){e&&(e.style.transform="",e.style.opacity="",e.style.pointerEvents="")}function Ae(W,Ee,Te){if(e){S=!0,I=!1,C=Ee,N=!1,_=c,j=W.clientY,te=W.clientX,O=j,M=te,H=performance.now(),$=0,le=0,k=Te,re=W.pointerId,e.classList.add("is-dragging"),e.style.transform=`translateX(${k}px)`,e.style.pointerEvents="auto";try{e.setPointerCapture(W.pointerId)}catch{}}}function Se(W){if(!(!e||!n)&&!(W.target!==n&&!n.contains(W.target)&&W.target!==e)){S=!0,I=!1,C="narrow",N=!1,_=c,e.classList.add("is-dragging"),j=W.clientY,te=W.clientX,O=j,M=te,H=performance.now(),$=0,le=0,F=e.getBoundingClientRect().height,re=W.pointerId;try{n.setPointerCapture(W.pointerId)}catch{}W.preventDefault()}}function ge(W){if(!e||W.pointerType==="mouse"&&W.button!==0||W.target instanceof Element&&W.target.closest(".chrome-btn"))return;let Ee=oe();if(c==="closed"){let Te=window.innerWidth-V-y("r");if(W.clientX<Te)return;Ae(W,"wide-open",Ee),W.preventDefault();return}e.contains(W.target)&&(Y(W.target)||(S=!0,I=!0,C="wide-close",N=!1,_=c,j=W.clientY,te=W.clientX,O=j,M=te,H=performance.now(),$=0,le=0,k=0,re=W.pointerId))}function xe(W){l()?ge(W):Se(W)}function pe(W){if(!S||!e||re!=null&&W.pointerId!==re)return;let Ee=performance.now(),Te=Math.max(1,Ee-H),Le=Math.hypot(W.clientX-te,W.clientY-j);if(I){if(Le<=K)return;let G=W.clientX-te,de=W.clientY-j;if(Math.abs(G)<Math.abs(de)*1.15||G<=0){S=!1,I=!1,C=null,re=null;return}I=!1,N=!0,e.classList.add("is-dragging"),o&&(o.style.overflow="hidden");try{e.setPointerCapture(W.pointerId)}catch{}W.preventDefault()}if(Le>K&&(N=!0),C==="narrow"){let G=j-W.clientY;$=(O-W.clientY)/Te*1e3,O=W.clientY,H=Ee;let de=we(),ie=Ce(),se=Math.max(de,Math.min(ie,F+G));e.style.height=`${se}px`;return}let ht=W.clientX-te;le=(W.clientX-M)/Te*1e3,M=W.clientX,H=Ee;let B=oe(),q=Math.max(0,Math.min(B,k+ht));e.style.transform=`translateX(${q}px)`}function ft(W,Ee){let Te=[{name:"peek",h:we()},{name:"partial",h:ee()},{name:"full",h:Ce()}],Le=Math.max(0,Te.findIndex(ie=>ie.name===_)),ht=Te[Le].h;if(Math.abs(W-ht)<36&&Math.abs(Ee)<1100)return _;let B=W+Ee*.05,q=(Te[0].h+Te[1].h)/2,G=(Te[1].h+Te[2].h)/2,de=B<q?0:B<G?1:2;if(de>Le+1&&(de=Le+1),de<Le-1&&(de=Le-1),de===2&&Le<2){let ie=G+(Te[2].h-G)*.25;W<ie&&Ee<1400&&(de=1)}return Te[de].name}function qe(W,Ee){let Te=oe();return Te<=0||Math.abs(W-(_==="closed"?Te:0))<28&&Math.abs(Ee)<800?_:Ee>900?"closed":Ee<-900?"open":W>Te*.45?"closed":"open"}function Ye(W){if(!S||!e||re!=null&&W.pointerId!==re)return;let Ee=C,Te=I;if(S=!1,I=!1,C=null,re=null,e.classList.remove("is-dragging"),o&&(o.style.overflow=""),Te&&!N)return;if(!N){Ee==="narrow"?(e.style.height="",he()):Ee==="wide-open"?(fe(),E("open")):fe();return}if(Ee==="narrow"){let B=e.getBoundingClientRect().height;e.style.height="",E(ft(B,$));return}let Le=/translateX\(([-\d.]+)px\)/.exec(e.style.transform||""),ht=Le?parseFloat(Le[1]):0;fe(),E(qe(ht,le))}n?.addEventListener("pointerdown",W=>{l()||xe(W)}),n?.addEventListener("pointermove",pe),n?.addEventListener("pointerup",Ye),n?.addEventListener("pointercancel",Ye),n&&n.setAttribute("aria-label","Sheet handle \u2014 tap to resize, drag to adjust"),document.addEventListener("pointerdown",W=>{l()&&ge(W)},{capture:!0}),document.addEventListener("pointermove",pe,{capture:!0}),document.addEventListener("pointerup",Ye,{capture:!0}),document.addEventListener("pointercancel",Ye,{capture:!0});let Ve=()=>{e&&(e.style.height=""),fe(),o&&(o.style.overflow=""),x()};r.addEventListener?r.addEventListener("change",Ve):r.addListener(Ve);function pt(){t(i.matches)}return pt(),i.addEventListener?i.addEventListener("change",pt):i.addListener(pt),window.addEventListener("resize",()=>{h(),f()}),x(),v(),{getDetent:u,getSafeInsets:g,onDetentChange:p,refreshPartialHeight:m,setDetent:E}}function fm(t,e){if(!t.isMesh||t.isInstancedMesh||t.isSkinnedMesh||t.isBatchedMesh||t.children.length||Array.isArray(t.material)||!t.material)return!1;let n=t.geometry;return!(!n||!n.isBufferGeometry||!n.getAttribute("position")||Object.keys(n.morphAttributes).length||n.groups.length||e&&!e(t))}function dm(t){let e=[t.index?"i":"n"];for(let n of Object.keys(t.attributes).sort()){let o=t.attributes[n],r=(o.isInterleavedBufferAttribute?o.data.array:o.array).constructor.name;e.push(`${n}:${o.itemSize}:${o.normalized?1:0}:${r}`)}return e.join("|")}function pm(t,e,n){if(!t.isInterleavedBufferAttribute&&t.array.length===t.count*t.itemSize){e.set(t.array,n);return}let o=t.itemSize;for(let r=0;r<t.count;r++)for(let i=0;i<o;i++)e[n+r*o+i]=t.getComponent(r,i)}function hm(t){let e=t[0].geometry,n=Object.keys(e.attributes),o=0,r=0;for(let y of t){let g=y.geometry;o+=g.getAttribute("position").count,r+=g.index?g.index.count:g.getAttribute("position").count}let i=new zt,s={};for(let y of n){let g=e.attributes[y],E=(g.isInterleavedBufferAttribute?g.data.array:g.array).constructor;s[y]=new E(o*g.itemSize)}let c=o>65535?Uint32Array:Uint16Array,l=new c(r),u=0,f=0,p=new Uint32Array(t.length*4),h=new D,m=new oi;for(let y of t){let g=y.geometry,E=g.getAttribute("position").count;y.updateMatrix();let x=mm(y.matrix);for(let A of n){let v=g.attributes[A];if(pm(v,s[A],u*v.itemSize),!x&&(A==="position"||A==="normal")&&v.itemSize===3){let S=s[A];A==="normal"&&m.getNormalMatrix(y.matrix);for(let C=0;C<E;C++){let I=(u+C)*3;h.set(S[I],S[I+1],S[I+2]),A==="position"?h.applyMatrix4(y.matrix):h.applyMatrix3(m).normalize(),S[I]=h.x,S[I+1]=h.y,S[I+2]=h.z}}}let T=t.indexOf(y)*4;if(p[T]=u,p[T+1]=E,p[T+2]=f,p[T+3]=g.index?g.index.count:E,g.index){let A=g.index;for(let v=0;v<A.count;v++)l[f+v]=A.getX(v)+u;f+=A.count}else{for(let A=0;A<E;A++)l[f+A]=u+A;f+=E}u+=E}for(let y of n){let g=e.attributes[y];i.setAttribute(y,new yt(s[y],g.itemSize,g.normalized))}return i.setIndex(new yt(l,1)),i.computeBoundingBox(),i.computeBoundingSphere(),Object.assign(i.userData,e.userData),i.userData.bpPrimitiveRanges=p,i}function mm(t){let e=t.elements,n=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(let o=0;o<16;o++)if(Math.abs(e[o]-n[o])>1e-9)return!1;return!0}function Ua(t,e={}){let n=0,o=0,r=[];t.traverse(s=>{s.isMesh&&(n+=1),s.children.length>1&&r.push(s)});let i=new Set;for(let s of r){if(e.keepSeparate&&e.keepSeparate(s))continue;let c=new Map;for(let l of s.children){if(!fm(l,e.isPrimitive))continue;let u=[l.material.uuid,dm(l.geometry),l.castShadow?1:0,l.receiveShadow?1:0,l.renderOrder,l.visible?1:0,l.layers.mask].join("#"),f=c.get(u);f||c.set(u,f=[]),f.push(l)}for(let l of c.values()){if(l.length<2)continue;let u=l[0],f=hm(l),p=new Ge(f,u.material);p.name=u.name,p.castShadow=u.castShadow,p.receiveShadow=u.receiveShadow,p.renderOrder=u.renderOrder,p.visible=u.visible,p.frustumCulled=u.frustumCulled,p.layers.mask=u.layers.mask,Object.assign(p.userData,u.userData),p.userData.bpMergedPrimitives=l.length;let h=s.children.indexOf(u);for(let m of l)i.add(m.geometry),m.removeFromParent();s.children.splice(Math.min(h,s.children.length),0,p),p.parent=s,p.dispatchEvent({type:"added"})}}for(let s of i)s.dispose();return t.traverse(s=>{s.isMesh&&(o+=1)}),{before:n,after:o}}function Wa(t){let e=t?.parser?.associations;return e?n=>{let o=e.get(n);return!!o&&o.primitives!==void 0&&o.nodes===void 0}:()=>!1}function Ga(t){let e=t?.userData?.bpPrimitiveRanges,n=t?.getAttribute?.("position");if(!e||!n||e.length<8||n.isInterleavedBufferAttribute)return[t];let o=t.index,r=[];for(let i=0;i+3<e.length;i+=4){let s=e[i],c=e[i+1],l=e[i+2],u=e[i+3],f=new zt;if(f.setAttribute("position",new yt(n.array.subarray(s*3,(s+c)*3),3)),o){let p=new Uint32Array(u);for(let h=0;h<u;h++)p[h]=o.getX(l+h)-s;f.setIndex(new yt(p,1))}r.push(f)}return r}var wf="blueprints.edgeMode",gm="blueprints.edgesEnabled",ho="none",mo="transparent",yr="opaque",ym=20,Ef=2.5,vf=0,Ri=35e-5,qa=2e-6;function bm(t){let n=(Array.isArray(t?.material)?t.material[0]:t?.material)?.userData?.layerDepthBias??0;return(Number(n)+1)*qa}var gr=1,Mf=4,xm=.0012,wm=.0036,Em=.02,vm=.0035,bf=.012;function xf(t){return t===ho||t===mo||t===yr?t:t==="1"||t==="true"?mo:t==="0"||t==="false"?ho:null}function Tf(){try{let t=xf(localStorage.getItem(wf));if(t)return t;let e=xf(localStorage.getItem(gm));if(e)return Ka(e),e}catch{}return mo}function Ka(t){try{localStorage.setItem(wf,t)}catch{}}function Dt(t){return!!(t&&t.userData&&t.userData.isEdgeOverlay)}function Mm(t){return Ga(t).map(e=>Tm(e))}function ki(t){if(t.length===1)return t[0];let e=0;for(let r of t)e+=r.length;let n=new Float32Array(e),o=0;for(let r of t)n.set(r,o),o+=r.length;return n}function Tm(t){let e=t?.getAttribute?.("position");if(!e||!e.count)return new Float32Array(0);let n=new Jl(t,ym),o=n.getAttribute("position"),r=o&&o.array?o.array instanceof Float32Array?o.array.slice():Float32Array.from(o.array):new Float32Array(0);return n.dispose(),r}function Sm(t,e){if(!e.length)return t;if(!t.length)return e;let n=new Float32Array(t.length+e.length);return n.set(t,0),n.set(e,t.length),n}var _i=new D;function Sf(t){let e=[];for(let n=0;n+5<t.length;n+=6){let o=t[n],r=t[n+1],i=t[n+2],s=t[n+3],c=t[n+4],l=t[n+5],u=s-o,f=c-r,p=l-i,h=Math.hypot(u,f,p);h<1e-6||e.push({ax:o,ay:r,az:i,bx:s,by:c,bz:l,dx:u/h,dy:f/h,dz:p/h,len:h})}return e}function Am(t,e,n,o,r,i){let s=m=>Math.round(m/5e-4),c=s(t),l=s(e),u=s(n),f=s(o),p=s(r),h=s(i);if(c>f||c===f&&l>p||c===f&&l===p&&u>h){let m=c;c=f,f=m;let y=l;l=p,p=y;let g=u;u=h,h=g}return`${c},${l},${u},${f},${p},${h}`}function Af(t){let e=Sf(t),n=[],o=new Set;for(let r=0;r<e.length;r++){let i=e[r];for(let s=r+1;s<e.length;s++){let c=e[s];if(Math.abs(i.dx*c.dx+i.dy*c.dy+i.dz*c.dz)<.985)continue;let u=i.ax-c.ax,f=i.ay-c.ay,p=i.az-c.az,h=u*i.dx+f*i.dy+p*i.dz,m=u-h*i.dx,y=f-h*i.dy,g=p-h*i.dz,E=Math.hypot(m,y,g);if(E<xm||E>wm)continue;let x=(c.ax-i.ax)*i.dx+(c.ay-i.ay)*i.dy+(c.az-i.az)*i.dz,T=(c.bx-i.ax)*i.dx+(c.by-i.ay)*i.dy+(c.bz-i.az)*i.dz,A=Math.max(0,Math.min(x,T)),v=Math.min(i.len,Math.max(x,T));if(v-A<Em)continue;let S=-m/E*(E*.5),C=-y/E*(E*.5),I=-g/E*(E*.5),N=i.ax+i.dx*A+S,j=i.ay+i.dy*A+C,te=i.az+i.dz*A+I,F=i.ax+i.dx*v+S,k=i.ay+i.dy*v+C,_=i.az+i.dz*v+I,O=Am(N,j,te,F,k,_);o.has(O)||(o.add(O),n.push(N,j,te,F,k,_))}}return new Float32Array(n)}function _m(t){let e=t.getAttribute("position"),n=t.getIndex(),o=0,r=0,i=0,s=n?n.count:e.count,c=u=>{let f=n?n.getX(u):u;return[e.getX(f),e.getY(f),e.getZ(f)]};for(let u=0;u+2<s;u+=3){let f=c(u),p=c(u+1),h=c(u+2),m=p[0]-f[0],y=p[1]-f[1],g=p[2]-f[2],E=h[0]-f[0],x=h[1]-f[1],T=h[2]-f[2];o+=y*T-g*x,r+=g*E-m*T,i+=m*x-y*E}let l=Math.hypot(o,r,i)||1;return{x:o/l,y:r/l,z:i/l}}function Rm(t,e){let n=t.getAttribute("position"),o,r,i;Math.abs(e.z)<.9?(o=-e.y,r=e.x,i=0):(o=0,r=-e.z,i=e.y);let s=Math.hypot(o,r,i)||1;o/=s,r/=s,i/=s;let c=e.y*i-e.z*r,l=e.z*o-e.x*i,u=e.x*r-e.y*o,f=1/0,p=-1/0,h=1/0,m=-1/0;for(let y=0;y<n.count;y++){let g=n.getX(y),E=n.getY(y),x=n.getZ(y),T=g*o+E*r+x*i,A=g*c+E*l+x*u;T<f&&(f=T),T>p&&(p=T),A<h&&(h=A),A>m&&(m=A)}return Math.min(p-f,m-h)}function km(t){let e=t.getAttribute("position");if(!e||e.count<3)return!1;let n=_m(t),o=Rm(t,n);return n.z>.5?o>bf:n.z<-.5||(t.boundingBox||t.computeBoundingBox(),t.boundingBox.max.z-t.boundingBox.min.z<.05)?!1:o>bf}function _f(t,e){t.updateWorldMatrix(!0,!1);let n=t.matrixWorld,o=new Float32Array(e.length);for(let r=0;r<e.length;r+=3)_i.set(e[r],e[r+1],e[r+2]).applyMatrix4(n),o[r]=_i.x,o[r+1]=_i.y,o[r+2]=_i.z;return o}function Pm(t,e,n){if(!n||n.length<6)return t;let o=_f(e,t),r=Sf(n),i=[];for(let s=0;s+5<t.length;s+=6){let c=o[s],l=o[s+1],u=o[s+2],f=o[s+3],p=o[s+4],h=o[s+5],m=f-c,y=p-l,g=h-u,E=Math.hypot(m,y,g);if(E<1e-6)continue;let x=m/E,T=y/E,A=g/E,v=!1;for(let S of r){if(Math.abs(x*S.dx+T*S.dy+A*S.dz)<.95)continue;let I=c-S.ax,N=l-S.ay,j=u-S.az,te=I*S.dx+N*S.dy+j*S.dz,F=I-te*S.dx,k=N-te*S.dy,_=j-te*S.dz;if(Math.hypot(F,k,_)>vm)continue;let O=(c-S.ax)*S.dx+(l-S.ay)*S.dy+(u-S.az)*S.dz,M=(f-S.ax)*S.dx+(p-S.ay)*S.dy+(h-S.az)*S.dz,H=Math.min(O,M),$=Math.max(O,M);if(Math.min($,S.len)-Math.max(H,0)>.01){v=!0;break}}v||i.push(t[s],t[s+1],t[s+2],t[s+3],t[s+4],t[s+5])}return new Float32Array(i)}function Cm(t,e){if(!t)return;let n=Math.max(0,Math.min(1,Number(e)||0));n<1?(t.transparent=!0,t.opacity=n,t.depthWrite=!1):(t.transparent=!1,t.opacity=1),t.needsUpdate=!0}function Dm(t){if(!t?.visible)return 0;let e=Array.isArray(t.material)?t.material[0]:t.material;return e&&e.transparent&&typeof e.opacity=="number"?e.opacity:1}function Im(t,e=mo){return e===ho?0:e===yr?t?.visible===!1?0:1:Dm(t)}function $a(t,e,n=1,o=qa){let r=Math.max(0,Math.min(1,Number(n)||0)),i=Number.isFinite(o)?o:qa,s=new En({color:vf,linewidth:Ef,worldUnits:!1,toneMapped:!1,depthTest:!0,depthWrite:!1,transparent:r<1,opacity:r<1?r:1,clippingPlanes:t,clipIntersection:!1});return s.onBeforeCompile=c=>{c.vertexShader=c.vertexShader.replace(`vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );`,`vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );
			start.z += ${Ri};
			end.z += ${Ri};`),c.fragmentShader=c.fragmentShader.replace("#include <logdepthbuf_fragment>",`#include <logdepthbuf_fragment>
			#if ${Ya}
				gl_FragDepth -= ${i};
			#else
				gl_FragDepth = gl_FragCoord.z - ${i};
			#endif`)},s.customProgramCacheKey=()=>`bp-edge-depth-bias-r${Mf}-${i}-${Ri}`,e&&s.resolution.set(e.x,e.y),s}function Rf(t,e,n,o){let r=Math.max(0,Math.min(1,Number(e)||0)),i=$a(n,null,r);i.depthTest=!1,i.depthWrite=!1,i.transparent=!0,i.opacity=r;let s=i.onBeforeCompile?.bind(i),c=i.customProgramCacheKey?.bind(i);i.customProgramCacheKey=()=>`${c?c():"edge"}|peelEdge1`,i.onBeforeCompile=(f,p)=>{s?.(f,p),f.uniforms.uPeelStage=o.stage,f.uniforms.tPrevViewZ=o.prevZ,f.uniforms.tPeelViewZ=o.peelZ,f.uniforms.tOpaqueViewZ=o.opaqueZ,f.uniforms.uViewZEps=o.eps,f.uniforms.uBpPeelRes=o.resolution,f.vertexShader=f.vertexShader.replace("void main() {",`varying float vBpEdgeViewZ;
void main() {`),f.vertexShader=f.vertexShader.replace("vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation",`vec4 mvPosition = ( position.y < 0.5 ) ? start : end; // this is an approximation
			vBpEdgeViewZ = -mvPosition.z;`),f.fragmentShader=f.fragmentShader.replace("void main() {",`uniform float uPeelStage;
			uniform sampler2D tPrevViewZ;
			uniform sampler2D tPeelViewZ;
			uniform sampler2D tOpaqueViewZ;
			uniform float uViewZEps;
			uniform vec2 uBpPeelRes;
			varying float vBpEdgeViewZ;
			void main() {`),f.fragmentShader=f.fragmentShader.replace("gl_FragColor = vec4( diffuseColor.rgb, alpha );",`if (uPeelStage > 0.5) {
				vec2 peelUv = gl_FragCoord.xy / uBpPeelRes;
				float opaqueZ = texture2D(tOpaqueViewZ, peelUv).r;
				float prevZ = texture2D(tPrevViewZ, peelUv).r;
				float edgeZ = vBpEdgeViewZ;
				float eps = max(uViewZEps, 1e-3 * max(edgeZ, 1.0));
				if (opaqueZ > 1e-4 && edgeZ >= opaqueZ - eps) discard;
				if (edgeZ <= prevZ + eps) discard;
				if (uPeelStage >= 1.5) {
					float peelZ = texture2D(tPeelViewZ, peelUv).r;
					if (peelZ > 50000.0) discard;
					float peelEps = max(uViewZEps, 1e-2 * max(peelZ, 1.0));
					if (edgeZ > peelZ + peelEps) discard;
				}
			}
			gl_FragColor = vec4( diffuseColor.rgb, alpha );`)},i.needsUpdate=!0;let l=new Jt;l.setPositions(t);let u=new $n(l,i);return u.frustumCulled=!1,u.matrixAutoUpdate=!1,u.renderOrder=1e3,u.raycast=()=>{},u.userData.isPeeledEdgeBatch=!0,u}function Pi(t){if(!t)return;t.parent?.remove(t),t.geometry?.dispose?.();let e=t.material;if(Array.isArray(e))for(let n of e)n?.dispose?.();else e?.dispose?.()}function kf(t){if(!t)return;let e=[];t.traverse(n=>{Dt(n)&&e.push(n)});for(let n of e)Pi(n)}function Xn(t,e){t&&t.traverse(n=>{Dt(n)&&(n.visible=e)})}function Pf(t,e,n){if(!t)return;let o=Math.max(1,e),r=Math.max(1,n);t.traverse(i=>{if(!Dt(i)||!i.material)return;let s=Array.isArray(i.material)?i.material:[i.material];for(let c of s)c?.resolution&&c.resolution.set(o,r)})}function Xa(t,e){if(!t)return;let n=e||[];t.traverse(o=>{if(!Dt(o)||!o.material)return;let r=Array.isArray(o.material)?o.material:[o.material];for(let i of r){if(!i)continue;let s=i.clippingPlanes?i.clippingPlanes.length:0;i.clippingPlanes=n,i.clipIntersection=!1,s!==n.length&&(i.needsUpdate=!0)}})}function Lm(t,e,n){let o=Cf(t);if(e==="grout")return ki(o.map(r=>Af(r)));if(e==="tile"||e==="floor_tile"||e==="wall_tile"){let r=t.userData.bpTileCapMask;(!Array.isArray(r)||r.length!==o.length)&&(r=Ga(t.geometry).map(s=>km(s)),t.userData.bpTileCapMask=r);let i=o.filter((s,c)=>r[c]);return i.length?Pm(ki(i),t,n):new Float32Array(0)}return ki(o)}function Cf(t){let e=t.userData.bpHardEdgeParts;return(!Array.isArray(e)||t.userData.bpHardEdgeGeometry!==t.geometry)&&(e=Mm(t.geometry),t.userData.bpHardEdgeParts=e,delete t.userData.bpTileCapMask,t.userData.bpHardEdgeGeometry=t.geometry),e}function Hm(t,e){if(t.bpPackedSource===e)return;t.bpPackedSource=e;let n=new Jt,o=t.geometry;e.length>=6?(n.setPositions(e),t.geometry=n,t.computeLineDistances()):t.geometry=n,o?.dispose?.()}function Om(t,e,n,o,r){t.updateWorldMatrix(!0,!1),e.bpPackedSource=null;let i=Lm(t,o,r),s=Ci(n,t.matrixWorld),c=If(t.geometry,s),l=Sm(i,c),u=new Jt,f=e.geometry;l.length>=6?(u.setPositions(l),e.geometry=u,e.computeLineDistances()):e.geometry=u,f?.dispose?.()}function Nm(t){let e=[],n=t.get("grout")||[];for(let o of n){if(!o||!o.isMesh||!o.geometry)continue;let r=ki(Cf(o).map(s=>Af(s)));if(r.length<6)continue;let i=_f(o,r);for(let s=0;s<i.length;s++)e.push(i[s])}return new Float32Array(e)}function Df(t,e,n={}){let o=n.clippingPlanes??[],r=n.resolution||null,i=n.edgeMode??mo,s=e?Nm(t):new Float32Array(0);for(let[c,l]of t)for(let u of l){if(!u||!u.isMesh||!u.geometry||Dt(u))continue;let f=null;for(let y of u.children)if(Dt(y)){f=y;break}let p=u.userData.bpModelReplaced?u.userData.bpModelEdgePositions:null;if(!e||u.userData.bpModelReplaced&&!(p instanceof Float32Array)){f&&Pi(f);continue}f&&!f.isLineSegments2&&(Pi(f),f=null);let h=Im(u,i),m=bm(u);if(f){let y=f.material,g=y?.customProgramCacheKey?.(),E=`bp-edge-depth-bias-r${Mf}-${m}-${Ri}`;if(!y||typeof y.customProgramCacheKey!="function"||g!==E){Pi(f);let x=$a(o,r,h,m),T=new Jt;f=new $n(T,x),f.name=`${c}__edges`,f.userData.isEdgeOverlay=!0,f.userData.edgeLabel=c,f.raycast=()=>{},f.renderOrder=1e3,f.layers.set(gr),u.add(f)}else y.color&&y.color.setHex(vf),typeof y.linewidth=="number"&&(y.linewidth=Ef),y.clippingPlanes=o,y.clipIntersection=!1,r&&y.resolution&&y.resolution.set(r.x,r.y),Cm(y,h),y.needsUpdate=!0}else{let y=$a(o,r,h,m),g=new Jt;f=new $n(g,y),f.name=`${c}__edges`,f.userData.isEdgeOverlay=!0,f.userData.edgeLabel=c,f.raycast=()=>{},f.renderOrder=1e3,f.layers.set(gr),u.add(f)}f.layers.set(gr),p instanceof Float32Array?Hm(f,p):Om(u,f,o,c,s)}}function Bm(t){if(!t.isMesh||Dt(t))return!1;let e=Array.isArray(t.material)?t.material[0]:t.material;return!!(e&&e.transparent&&e.opacity<1-1e-4)}function Za(t,e,n,o,r={}){if(!o)return;let i=!!r.reuseDepth,s=!1;if(o.traverse(g=>{Dt(g)&&(s=!0)}),!s){ja(t);return}let c=t.autoClear,l=e.background,u=e.overrideMaterial,f=n.layers.mask;if(e.background=null,t.autoClear=!1,i){Xn(o,!0),n.layers.set(gr),t.render(e,n),n.layers.mask=f,e.background=l,e.overrideMaterial=u,t.autoClear=c,ja(t);return}Xn(o,!1);let p=[];o.traverse(g=>{!Bm(g)||g.visible===!1||(p.push(g),g.visible=!1)});let h=[],m=new Set;e.traverse(g=>{if(!g.isMesh||Dt(g)||g.visible===!1)return;let E=Array.isArray(g.material)?g.material:[g.material];for(let x of E)!x||m.has(x)||(m.add(x),h.push({mat:x,colorWrite:x.colorWrite!==!1,depthWrite:x.depthWrite!==!1}),x.colorWrite=!1,x.depthWrite=!0)}),e.overrideMaterial=null,t.clearDepth();try{t.render(e,n)}finally{for(let g of h)g.mat.colorWrite=g.colorWrite,g.mat.depthWrite=g.depthWrite;for(let g of p)g.visible=!0}Xn(o,!0);let y=[];r.opaqueEdgesOnly&&o.traverse(g=>{if(!Dt(g))return;let E=Array.isArray(g.material)?g.material[0]:g.material;E&&E.transparent&&E.opacity<1-1e-4&&(y.push(g),g.visible=!1)}),n.layers.set(gr);try{t.render(e,n)}finally{for(let g of y)g.visible=!0}n.layers.mask=f,e.background=l,e.overrideMaterial=u,t.autoClear=c,ja(t)}function ja(t){t.state.buffers.color.setMask(!0),t.state.buffers.depth.setMask(!0)}function Qa(t){return!!(t?.userData?.bpStage||t?.userData?.bpSceneContent)}function Nf(t){let e=Number(t);return Number.isFinite(e)&&e>1e-4&&e<1-1e-4}var Lf=!0,Hf=5,tc=12,zm=tc,Bf=.001,Fm=.5,Vm=1;function Of(t){let e=String(t.length);for(let n of t){let o=Array.isArray(n.material)?"m":n.material?.id??0;e+=`|${n.id}:${o}:${n.geometry?.id??0}`;let r=n.children;if(r)for(let i=0;i<r.length;i++){let s=r[i];s?.userData?.isEdgeOverlay&&(e+=`>${s.id}:${s.geometry?.id??0}`)}}return e}var Di=1e5,un={value:0},ut={tPrevViewZ:{value:null},tPeelViewZ:{value:null},tOpaqueViewZ:{value:null},uViewZEps:{value:Bf},uResolution:{value:new Je(1,1)}};function Ja(t){let e=t?.userData?.shader;if(!e?.uniforms)return;let n=e.uniforms;n.uPeelStage&&(n.uPeelStage.value=un.value),n.tPrevViewZ&&(n.tPrevViewZ.value=ut.tPrevViewZ.value),n.tPeelViewZ&&(n.tPeelViewZ.value=ut.tPeelViewZ.value),n.tOpaqueViewZ&&(n.tOpaqueViewZ.value=ut.tOpaqueViewZ.value),n.uViewZEps&&(n.uViewZEps.value=ut.uViewZEps.value),n.uResolution&&n.uResolution.value.copy(ut.uResolution.value)}function br(t){if(!t||t.userData.depthPeelPatched)return;t.userData.depthPeelPatched=!0;let e=t.customProgramCacheKey?.bind(t);t.customProgramCacheKey=()=>`${e?e():t.type}|depthPeel11|${t.defines?.USE_BP_PEEL?1:0}`;let n=t.onBeforeCompile?.bind(t);t.onBeforeCompile=(o,r)=>{n?.(o,r),o.uniforms.uPeelStage=un,o.uniforms.tPrevViewZ=ut.tPrevViewZ,o.uniforms.tPeelViewZ=ut.tPeelViewZ,o.uniforms.tOpaqueViewZ=ut.tOpaqueViewZ,o.uniforms.uViewZEps=ut.uViewZEps,o.uniforms.uResolution=ut.uResolution,t.userData.shader=o,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
#ifdef USE_BP_PEEL
varying float vPeelViewZ;
#endif`),o.vertexShader=o.vertexShader.replace("#include <project_vertex>",`#include <project_vertex>
#ifdef USE_BP_PEEL
	vPeelViewZ = -mvPosition.z;
#endif`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
#ifdef USE_BP_PEEL
uniform float uPeelStage;
uniform sampler2D tPrevViewZ;
uniform sampler2D tPeelViewZ;
uniform sampler2D tOpaqueViewZ;
uniform float uViewZEps;
uniform vec2 uResolution;
varying float vPeelViewZ;
#endif`);let i=`
#ifdef USE_BP_PEEL
	if (uPeelStage > 0.5) {
		vec2 peelUv = gl_FragCoord.xy / uResolution;
		float opaqueZ = texture2D(tOpaqueViewZ, peelUv).r;
		float prevZ = texture2D(tPrevViewZ, peelUv).r;
		float eps = max(uViewZEps, 1e-3 * max(vPeelViewZ, 1.0));
		if (opaqueZ > 1e-4 && vPeelViewZ >= opaqueZ - eps) discard;
		if (vPeelViewZ <= prevZ + eps) discard;
		if (uPeelStage >= 1.5) {
			float peelZ = texture2D(tPeelViewZ, peelUv).r;
			if (peelZ > ${(Di*.5).toFixed(1)}) discard;
			float peelEps = max(uViewZEps, 1e-3 * max(peelZ, 1.0));
			if (vPeelViewZ > peelZ + peelEps) discard;
		}
	}
#endif`,s="#include <alphahash_fragment>";o.fragmentShader.includes(s)&&(o.fragmentShader=o.fragmentShader.replace(s,`${s}
${i}`)),o.fragmentShader=o.fragmentShader.replace("#include <dithering_fragment>",`#include <dithering_fragment>
#ifdef USE_BP_PEEL
	if (uPeelStage > 0.5 && uPeelStage < 1.5) {
		gl_FragColor = vec4(vPeelViewZ, 0.0, 0.0, 1.0);
	}
#endif`)},t.needsUpdate=!0}function ec(t,e){for(let n of t){if(!n)continue;let o=!!(n.defines&&Object.prototype.hasOwnProperty.call(n.defines,"USE_BP_PEEL"));e!==o&&(n.defines||(n.defines={}),e?n.defines.USE_BP_PEEL="1":delete n.defines.USE_BP_PEEL,n.needsUpdate=!0)}}function zf(t){let e=new Je,n=new it,o=null,r=null,i=null,s=null,c=null,l=null,u=new Do(-1,1,1,-1,0,1),f=new Yt,p=new Gn({uniforms:{tOpaque:{value:null},tAccum:{value:null},uBackground:{value:new it(1118481)}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,fragmentShader:`
      uniform sampler2D tOpaque;
      uniform sampler2D tAccum;
      uniform vec3 uBackground;
      varying vec2 vUv;
      // The peel targets hold linear, not yet tone-mapped colour (three.js
      // skips tone mapping and output encoding when drawing into a render
      // target). Finish here what an ordinary frame does on screen: tone map
      // the geometry, encode to the output colour space, and leave the
      // background colour un-tone-mapped like the clear colour. Before this the
      // still frame wrote linear values straight out, so every faded view
      // went darker and more saturated the moment the camera stopped, and the
      // theme background (#1c1c1e) came out near black.
      vec3 toDisplay(vec3 c) {
        #ifdef TONE_MAPPING
        c = toneMapping(c);
        #endif
        return linearToOutputTexel(vec4(c, 1.0)).rgb;
      }
      void main() {
        vec4 opaque = texture2D(tOpaque, vUv);
        vec4 accum = texture2D(tAccum, vUv);
        vec3 base = opaque.a > 0.001
          ? toDisplay(opaque.rgb)
          : linearToOutputTexel(vec4(uBackground, 1.0)).rgb;
        // accum is premultiplied; tone map the un-premultiplied colour.
        vec3 layers = accum.a > 1e-4 ? toDisplay(accum.rgb / accum.a) * accum.a : vec3(0.0);
        vec3 color = layers + (1.0 - accum.a) * base;
        gl_FragColor = vec4(color, 1.0);
      }
    `,depthTest:!1,depthWrite:!1,toneMapped:!0}),h=new Ge(new Hn(2,2),p);f.add(h);let m=new Gn({uniforms:{tSrc:{value:null}},vertexShader:`
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,fragmentShader:`
      uniform sampler2D tSrc;
      varying vec2 vUv;
      void main() {
        vec4 c = texture2D(tSrc, vUv);
        // Colour pass uses NormalBlending into a cleared target, so rgb is
        // already premultiplied. Multiplying by alpha again crushes the tint
        // (a 0.35 wash of the mineral wool landed as muddy grey on the plate).
        gl_FragColor = vec4(c.rgb, c.a);
      }
    `,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:Pl,blendSrc:Os,blendDst:Ro,blendSrcAlpha:Os,blendDstAlpha:Ro,blendEquation:Jr}),y=new Ge(new Hn(2,2),m),g=new Yt;g.add(y);let E=new Gn({uniforms:{uValue:{value:0}},vertexShader:`
      void main() {
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,fragmentShader:`
      uniform float uValue;
      void main() {
        gl_FragColor = vec4(uValue, 0.0, 0.0, 1.0);
      }
    `,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:ir}),x=new Ge(new Hn(2,2),E),T=new Yt;T.add(x);let A=new Gn({vertexShader:`
      void main() {
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,fragmentShader:`
      void main() {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
      }
    `,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:ir}),v=new Ge(new Hn(2,2),A),S=new Yt;S.add(v);function C(){t.state.buffers.color.setMask(!0),t.state.buffers.depth.setMask(!0)}function I(B){C();let q=t.autoClear;t.setRenderTarget(B),t.autoClear=!1,t.render(S,u),t.autoClear=q}let N=new Gn({vertexShader:`
      #include <common>
      #include <batching_pars_vertex>
      #include <uv_pars_vertex>
      #include <displacementmap_pars_vertex>
      #include <morphtarget_pars_vertex>
      #include <skinning_pars_vertex>
      #include <clipping_planes_pars_vertex>
      varying float vViewZ;
      void main() {
        #include <uv_vertex>
        #include <batching_vertex>
        #include <skinbase_vertex>
        #include <begin_vertex>
        #include <morphtarget_vertex>
        #include <skinning_vertex>
        #include <displacementmap_vertex>
        #include <project_vertex>
        #include <clipping_planes_vertex>
        vViewZ = -mvPosition.z;
      }
    `,fragmentShader:`
      #include <common>
      #include <clipping_planes_pars_fragment>
      varying float vViewZ;
      void main() {
        #include <clipping_planes_fragment>
        gl_FragColor = vec4(vViewZ, 0.0, 0.0, 1.0);
      }
    `,depthTest:!0,depthWrite:!0,toneMapped:!1,side:Et,clipping:!0,blending:ir});function j(B,q,G={}){E.uniforms.uValue.value=q;let de=t.autoClear;C(),t.setRenderTarget(B),G.clearDepth&&(t.setClearColor(0,1),t.clear(!1,!0,!1)),t.autoClear=!1,t.render(T,u),t.autoClear=de}function te(){o?.dispose(),r?.dispose(),i?.dispose(),s?.dispose(),c?.dispose(),l?.dispose(),o=null,r=null,i=null,s=null,c=null,l=null}let F=0;function k(B,q,G){let de=Math.max(1,Math.floor(B)),ie=Math.max(1,Math.floor(q)),se=Math.min(1,Math.max(.25,G)),ue=Math.max(1,Math.floor(de*se)),Q=Math.max(1,Math.floor(ie*se));if(o&&o.width===de&&o.height===ie&&i&&i.width===ue&&i.height===Q&&F===se)return;te(),F=se,o=new ao(de,ie,{format:sr,type:ti,colorSpace:Bt,depthBuffer:!0,stencilBuffer:!1});let Pe={format:sr,type:Bl,depthBuffer:!0,stencilBuffer:!1,magFilter:ko,minFilter:ko};r=new ao(ue,Q,Pe),i=new ao(ue,Q,Pe),s=new ao(ue,Q,Pe),c=new ao(ue,Q,{format:sr,type:ti,colorSpace:Bt,depthBuffer:!1,stencilBuffer:!1,magFilter:In,minFilter:In}),l=new ao(ue,Q,{format:sr,type:ti,colorSpace:Bt,depthBuffer:!1,stencilBuffer:!1,magFilter:In,minFilter:In}),p.uniforms.tOpaque.value=o.texture,p.uniforms.tAccum.value=c.texture,ut.tOpaqueViewZ.value=r.texture,ut.uResolution.value.set(ue,Q)}function _(B){let q=[],G=[];return B?(B.traverse(de=>{if(!de.isMesh||!de.visible||Dt(de))return;let ie=de,se=Array.isArray(ie.material)?ie.material:[ie.material],ue=!1;for(let Q of se)if(Q&&Q.transparent&&Q.opacity<1-1e-4){ue=!0;break}ue?G.push(ie):q.push(ie)}),{opaque:q,transparent:G}):{opaque:q,transparent:G}}function O(B,q){for(let G of B)G.visible=q}function M(B,q){B.blending=q.blending,B.blendSrc=q.blendSrc,B.blendDst=q.blendDst,B.blendSrcAlpha=q.blendSrcAlpha,B.blendDstAlpha=q.blendDstAlpha,B.blendEquation=q.blendEquation,B.blendEquationAlpha=q.blendEquation}let H={meshes:[],sources:[],key:""},$={meshes:[],sources:[],key:""},le="",re="",K=new Yt,V=new Yt,me=new Yt,we=[];function ee(B){for(let q of B.meshes)q.geometry.dispose();B.meshes=[],B.sources=[],B.key=""}function Ce(){for(let B of we){me.remove(B),B.geometry?.dispose?.();let q=B.material;if(Array.isArray(q))for(let G of q)G?.dispose?.();else q?.dispose?.()}we=[]}function oe(){ee(H),ee($),Ce(),le="",re=""}function Y(B){if(Ce(),!B.length)return;let q=new Map,G=new D;for(let ie of B){let se=null;for(let Ie of ie.children)if(Dt(Ie)){se=Ie;break}if(!se?.geometry)continue;let ue=se.material,Q=ue&&ue.transparent&&typeof ue.opacity=="number"?ue.opacity:1;if(!(Q<1-1e-4))continue;let Pe=se.geometry.getAttribute("instanceStart"),$e=se.geometry.getAttribute("instanceEnd");if(!Pe||!$e||!Pe.count)continue;let _t=Q.toFixed(3),nt=q.get(_t);nt||(nt={opacity:Q,planes:ue.clippingPlanes||[],chunks:[]},q.set(_t,nt)),ie.updateWorldMatrix(!0,!1);let Vt=Pe.count,mt=new Float32Array(Vt*6);for(let Ie=0;Ie<Vt;Ie++)G.fromBufferAttribute(Pe,Ie).applyMatrix4(ie.matrixWorld),mt[Ie*6]=G.x,mt[Ie*6+1]=G.y,mt[Ie*6+2]=G.z,G.fromBufferAttribute($e,Ie).applyMatrix4(ie.matrixWorld),mt[Ie*6+3]=G.x,mt[Ie*6+4]=G.y,mt[Ie*6+5]=G.z;nt.chunks.push(mt)}let de={stage:un,prevZ:ut.tPrevViewZ,peelZ:ut.tPeelViewZ,opaqueZ:ut.tOpaqueViewZ,eps:ut.uViewZEps,resolution:ut.uResolution};for(let ie of q.values()){let se=0;for(let $e of ie.chunks)se+=$e.length;if(se<6)continue;let ue=new Float32Array(se),Q=0;for(let $e of ie.chunks)ue.set($e,Q),Q+=$e.length;let Pe=Rf(ue,ie.opacity,ie.planes,de);me.add(Pe),we.push(Pe)}}function he(B,q,G,de){if(!G.length)return;let ie=`${Of(G)}#${Of(q)}`;de&&de===le&&ie===re&&H.meshes.length||(Se(H,B,G),Se($,B,q),H.sources.length===G.length&&$.sources.length===q.length&&(Y(G),le=de||"",re=ie))}function fe(B){return Object.keys(B.attributes).sort().join(",")}function Ae(B){let q=B.geometry,G=q.index?q.toNonIndexed():q.clone();return G.applyMatrix4(B.matrixWorld),G}function Se(B,q,G){let de=String(G.length);for(let se of G){let ue=Array.isArray(se.material)?"m":se.material?.id||0;de+=`.${se.id}:${ue}`}if(de===B.key)return;q.updateWorldMatrix(!0,!0),ee(B),B.key=de;let ie=new Map;for(let se of G){if(!se.geometry||Array.isArray(se.material)||!se.material)continue;let ue=`${se.material.uuid}:${fe(se.geometry)}`,Q=ie.get(ue);Q||(Q={mat:se.material,meshes:[]},ie.set(ue,Q)),Q.meshes.push(se)}for(let se of ie.values()){let ue=[];try{for(let $e of se.meshes)ue.push(Ae($e));let Q=Uu(ue,!1);if(!Q)continue;let Pe=new Ge(Q,se.mat);Pe.frustumCulled=!1,Pe.matrixAutoUpdate=!1,Pe.renderOrder=0,Pe.castShadow=se.meshes.some($e=>$e.castShadow),Pe.receiveShadow=se.meshes.some($e=>$e.receiveShadow),Pe.userData.isPeelBatch=!0,B.meshes.push(Pe),B.sources.push(...se.meshes)}catch{}finally{for(let Q of ue)Q.dispose()}}}function ge(B,q,G,de,ie=[]){if(!B.meshes.length||B.sources.length!==q.length)return t.render(G,de),!1;K.environment=G.environment,K.environmentIntensity=G.environmentIntensity,K.fog=G.fog;let se=[];for(let Q of G.children)Q.isLight&&se.push(Q);for(let Q of se)K.add(Q);for(let Q of B.meshes)K.add(Q);let ue=ie.map(Q=>({obj:Q,parent:Q.parent}));for(let{obj:Q}of ue)K.add(Q);t.render(K,de);for(let{obj:Q,parent:Pe}of ue)(Pe||G).add(Q);for(let Q of B.meshes)K.remove(Q);for(let Q of se)G.add(Q);return!0}function xe(B,q,G){ge(H,G,B,q)}function pe(B,q,G,de=[]){!G.length&&!de.length||ge($,G,B,q,de)}function ft(B,q,G,de=[]){if(!$.meshes.length||$.sources.length!==q.length)return!1;V.overrideMaterial=G;for(let se of $.meshes)V.add(se);let ie=de.map(se=>({obj:se,parent:se.parent}));for(let{obj:se}of ie)V.add(se);t.render(V,B);for(let{obj:se,parent:ue}of ie)ue?.add(se);V.overrideMaterial=null;for(let se of $.meshes)V.remove(se);return!0}function qe(B){let q=new Set;for(let G of B){let de=Array.isArray(G.material)?G.material:[G.material];for(let ie of de)ie&&q.add(ie)}return[...q]}function Ye(B,q,G){if(!G)return;let de=G.visible,ie=B.background,se=t.autoClear;G.visible=!1;let ue=B.children.filter(Q=>Qa(Q)&&Q.visible);for(let Q of ue)Q.visible=!1;B.background=null,t.autoClear=!1,C(),t.clearDepth(),t.render(B,q);for(let Q of ue)Q.visible=!0;G.visible=de,B.background=ie,t.autoClear=se}function Ve(B){return B.children.filter(q=>q.userData?.blueprintAnnotations)}function pt(B,q){for(let G of B)G.visible=q}function W(B,q,G){Ve(B).some(de=>de.visible)&&Ye(B,q,G)}function Ee(B,q,G,de={}){Xn(G,!1);let ie=Ve(B),se=ie.map(ue=>ue.visible);pt(ie,!1),t.setRenderTarget(null),t.autoClear=!0,t.render(B,q),de.skipEdges||Za(t,B,q,G,{reuseDepth:!!de.reuseDepth}),ie.forEach((ue,Q)=>{ue.visible=se[Q]}),W(B,q,G)}function Te(B,q,G,de,ie={}){if(!(Lf&&(typeof de=="function"?de():!!de)))return Le(),un.value=0,Ee(B,q,G,{reuseDepth:!0}),!1;if(ie.quality!=="high"){un.value=0,Ee(B,q,G,{reuseDepth:!0});let z=ie.batchKey||"";if(G&&!ie.deferPrime&&z!==le){let ye=_(G);he(G,ye.opaque,ye.transparent,z)}return!0}let{opaque:ue,transparent:Q}=_(G);if(!Q.length)return un.value=0,Ee(B,q,G,{reuseDepth:!0}),!1;G&&he(G,ue,Q,ie.batchKey||"");let Pe=ie.quality==="high",$e=Pe?Vm:Fm,_t=Pe?tc:Hf;t.getDrawingBufferSize(e),k(e.x,e.y,$e);let nt=t.autoClear,Vt=t.toneMapping,mt=B.background;mt instanceof it?n.copy(mt):n.set(1118481),p.uniforms.uBackground.value.copy(n);let Ie=[];for(let z of[...ue,...Q])Ie.push({mesh:z,visible:z.visible});let Ut=qe(Q),P=[];for(let z of Ut)br(z),P.push({mat:z,snap:{blending:z.blending,blendSrc:z.blendSrc,blendDst:z.blendDst,blendSrcAlpha:z.blendSrcAlpha,blendDstAlpha:z.blendDstAlpha,blendEquation:z.blendEquation,blendEquationAlpha:z.blendEquationAlpha,depthWrite:z.depthWrite,depthTest:z.depthTest,transparent:z.transparent,opacity:z.opacity,colorWrite:z.colorWrite,side:z.side,forceSinglePass:z.forceSinglePass}});ec(Ut,!0);let ne=new Map;for(let z of Q)ne.set(z,z.onBeforeRender),z.onBeforeRender=function(jt,et,_n,It,qt,tn){let Rn=Array.isArray(qt)?qt:[qt];for(let kn of Rn)kn&&Ja(kn);let hn=ne.get(z);typeof hn=="function"&&hn.call(this,jt,et,_n,It,qt,tn)};let Z=null;for(let z of Ut)if(z.clippingPlanes?.length){Z=z.clippingPlanes;break}if(!Z)for(let z of ue){let ye=Array.isArray(z.material)?z.material:[z.material];for(let jt of ye)if(jt?.clippingPlanes?.length){Z=jt.clippingPlanes;break}if(Z)break}N.clippingPlanes=Z||[],N.clipIntersection=!1,B.background=null,t.autoClear=!0,un.value=0;let X=[];for(let z of B.children)z!==G&&(z.isLight||Qa(z)||(X.push({obj:z,visible:z.visible}),z.visible=!1));let ce=B.children.filter(z=>z!==G&&Qa(z)&&z.visible);function ve(){for(let[z,ye]of ne)z.onBeforeRender=ye}function ze(){for(let{mat:z,snap:ye}of P)M(z,ye),z.blendEquationAlpha=ye.blendEquationAlpha,z.depthWrite=ye.depthWrite,z.depthTest=ye.depthTest,z.transparent=ye.transparent,z.opacity=ye.opacity,z.colorWrite=ye.colorWrite!==!1,z.side=ye.side,z.forceSinglePass=ye.forceSinglePass,z.needsUpdate=!0;for(let{mesh:z,visible:ye}of Ie)z.visible=ye;for(let{obj:z,visible:ye}of X)z.visible=ye;for(let z of ce)z.visible=!0;return ve(),ec(Ut,!1),un.value=0,B.background=mt,B.overrideMaterial=null,t.toneMapping=Vt,t.setRenderTarget(null),t.autoClear=!0,Ee(B,q,G),t.autoClear=nt,!1}if(O(Q,!1),O(ue,!0),Xn(G,!1),C(),t.setRenderTarget(o),t.setClearColor(0,0),t.clear(),pe(B,q,ue,ce),t.setRenderTarget(r),t.setClearColor(0,1),j(r,Di,{clearDepth:!0}),Pe){let z=new Float32Array(4);try{t.readRenderTargetPixels(r,2,2,1,1,z)}catch{z[0]=0}if(!Number.isFinite(z[0])||z[0]<Di*.5)return ze()}let _e=B.overrideMaterial;t.setRenderTarget(r),t.autoClear=!1,ft(q,ue,N,ce)||(B.overrideMaterial=N,t.render(B,q),B.overrideMaterial=_e),t.autoClear=!0,ut.tOpaqueViewZ.value=r.texture,I(c),j(s,0),ut.tPrevViewZ.value=s.texture,O(ue,!1);for(let z of ce)z.visible=!1;O(Q,!0),Xn(G,!1);let be=!1;for(let z=0;z<_t;z++){ut.tPrevViewZ.value=s.texture,ut.tPeelViewZ.value=s.texture,un.value=1;for(let{mat:et}of P)et.depthWrite=!0,et.depthTest=!0,et.colorWrite=!0,et.transparent=!0,et.forceSinglePass=!0,M(et,{blending:ir,blendSrc:Ro,blendDst:Ls,blendSrcAlpha:Ro,blendDstAlpha:Ls,blendEquation:Jr}),Ja(et);C(),t.setRenderTarget(i),t.setClearColor(0,1),t.clear(!1,!0,!1),j(i,Di),t.setRenderTarget(i),t.autoClear=!1,xe(B,q,Q),t.autoClear=!0,ut.tPeelViewZ.value=i.texture,un.value=2;for(let{mat:et}of P)et.depthWrite=!1,et.depthTest=!1,et.colorWrite=!0,et.transparent=!0,et.forceSinglePass=!0,M(et,{blending:Qr,blendSrc:Cl,blendDst:Hs,blendSrcAlpha:Ro,blendDstAlpha:Hs,blendEquation:Jr}),Ja(et);I(l);let ye=t.autoClear;if(t.autoClear=!1,t.setRenderTarget(l),xe(B,q,Q),t.autoClear=ye,we.length&&l){for(let _n of we)_n.material?.resolution?.set(l.width,l.height);let et=q.layers.mask;q.layers.set(0),t.autoClear=!1,t.render(me,q),q.layers.mask=et,t.autoClear=!0}be=!0,m.uniforms.tSrc.value=l.texture,t.setRenderTarget(c),t.autoClear=!1,t.render(g,u),t.autoClear=!0;let jt=s;s=i,i=jt}if(!be)return ze();for(let{mat:z,snap:ye}of P)M(z,ye),z.blendEquationAlpha=ye.blendEquationAlpha,z.depthWrite=ye.depthWrite,z.depthTest=ye.depthTest,z.transparent=ye.transparent,z.opacity=ye.opacity,z.colorWrite=ye.colorWrite!==!1,z.side=ye.side,z.forceSinglePass=ye.forceSinglePass;for(let{mesh:z,visible:ye}of Ie)z.visible=ye;for(let{obj:z,visible:ye}of X)z.visible=ye;for(let z of ce)z.visible=!0;ve(),Xn(G,!0),ec(Ut,!1),un.value=0,B.background=mt,t.toneMapping=Vt,t.setRenderTarget(null),t.autoClear=!0,t.render(f,u);let Ue=Ve(B),ot=Ue.map(z=>z.visible);return pt(Ue,!1),Pe&&G&&Za(t,B,q,G,{opaqueEdgesOnly:we.length>0}),Ue.forEach((z,ye)=>{z.visible=ot[ye]}),W(B,q,G),t.autoClear=nt,!0}function Le(){(o||H.meshes.length||$.meshes.length||we.length)&&(oe(),te())}function ht(){oe(),te(),p.dispose(),h.geometry.dispose(),m.dispose(),y.geometry.dispose(),E.dispose(),x.geometry.dispose(),A.dispose(),v.geometry.dispose(),N.dispose()}return{render:Te,dispose:ht,MAX_PEELS:zm,MAX_PEELS_FAST:Hf,MAX_PEELS_HIGH:tc,VIEW_Z_EPSILON:Bf,USE_DEPTH_PEEL:Lf}}var Vf="blueprints.materialMode",Ii="solid",xr="shaded",go="realistic",Um=[Ii,xr,go],Wm={floor:[230,115,20],eps:[70,230,25],masonry:[225,70,40],column:[225,70,40],venec:[200,55,35],plaster:[255,225,120],furniture:[255,150,0],cabinet:[214,148,40],gridfinity:[150,154,160],worktop:[236,233,226],hob:[24,24,27],appliance:[176,190,205],sink:[40,185,195],rug:[150,70,175],light:[255,210,40],door:[210,140,70],wall_plate:[200,85,10],pocket_frame:[235,185,80],wall_gkf:[230,230,235],rafters:[200,85,10],plenum_wool:[0,210,155],racking_strap:[70,70,80],tie_rod:[35,38,44],slope_light:[28,28,30],roofing:[235,15,15],glazing:[140,210,255],slope_naturheld_140:[15,85,245],slope_gkf:[230,230,235],slope_cd:[120,120,130],slope_nonius:[90,90,100],soffit_naturheld_140:[15,85,245],soffit_mineral_wool:[0,210,155],soffit_ud:[120,120,130],soffit_gkf:[230,230,235],soffit_gkb:[230,230,235],soffit_cd:[120,120,130],soffit_nonius:[90,90,100],soffit_duct:[168,176,188],bass_mineral_wool:[0,210,155],bass_gkb:[230,230,235],bass_cd:[120,120,130],bass_wall_hanger:[90,90,100],tile:[222,205,176],grout:[48,46,44],drain:[176,184,190],fixture:[236,236,232],prewall:[196,184,168],screen:[170,210,220],profile:[190,196,200],vanity:[186,140,90],blind:[56,62,66],actuator:[140,80,180]},oc={floor:0,eps:1,masonry:2,column:2,venec:2,plaster:3,pocket_frame:4,wall_gkf:4,bass_gkb:4,slope_gkf:4,soffit_gkf:4,soffit_gkb:4,furniture:6,cabinet:6,gridfinity:7,worktop:6,hob:7,appliance:7,sink:7,rug:1,light:8,door:6,soffit_ud:8,slope_cd:8,soffit_cd:8,bass_cd:8,slope_nonius:9,soffit_nonius:9,soffit_duct:9,bass_wall_hanger:9,racking_strap:9,tie_rod:9,slope_light:8,wall_plate:9,plenum_wool:10,soffit_mineral_wool:10,bass_mineral_wool:10,rafters:11,roofing:12,slope_naturheld_140:13,soffit_naturheld_140:13,glazing:14,tile:0,grout:0,drain:0,fixture:6,prewall:5,screen:14,profile:7,vanity:6},Gm=2e-6,jm=3,Ya="defined( USE_LOGARITHMIC_DEPTH_BUFFER ) || defined( USE_LOGDEPTHBUF )";function rc(t,e=0){if(t.userData.layerDepthPatched)return;let n=Math.max(0,Math.round(Number(e)||0));if(t.userData.layerDepthBias=n,!(n>0))return;t.userData.layerDepthPatched=!0;let o=t.onBeforeCompile?.bind(t),r=t.customProgramCacheKey?.bind(t),i=Gm.toExponential(8);t.onBeforeCompile=(s,c)=>{o?.(s,c),s.fragmentShader=s.fragmentShader.replace("#include <logdepthbuf_fragment>",`#include <logdepthbuf_fragment>
#if ${Ya}
	{
		float bpFaceBias = ${n}.0 * ${i};
		float bpGraze = min(bpFaceBias, 0.35 * fwidth(gl_FragDepth));
		gl_FragDepth -= bpFaceBias + bpGraze;
	}
#endif`)},t.customProgramCacheKey=()=>`${r?r():t.type}|bpLayerDepth-r${jm}-${n}`,t.needsUpdate=!0}var qm=[];function ic(t,e,n){let o=new Set(t),r=Array.isArray(e)&&e.length?e:qm,i=typeof n=="function"?n:l=>l;function s(l){let u=[];for(let f of l){if(typeof f=="string"){if(!o.has(f))continue;o.delete(f),u.push({type:"leaf",id:f,label:i(f)});continue}let p=s(f.children||[]);p.length&&u.push({type:"group",id:f.id,label:i(f.id),children:p,...f.locked?{locked:!0}:{}})}return u}let c=s(r);if(o.size){let l=[...o].sort((u,f)=>u.localeCompare(f)).map(u=>({type:"leaf",id:u,label:i(u)}));c.push({type:"group",id:"other",label:i("other"),children:l})}return c}function Uf(t,e){if(!t||typeof t!="object")return{};let n=new Map;for(let r of e)r.type==="group"&&n.set(r.id,Li(r));let o={};for(let[r,i]of Object.entries(t)){let s=n.get(r);if(s&&s.length)for(let c of s)o[c]=i;else o[r]=i}return o}function Li(t){if(t.type==="leaf")return[t.id];let e=[];for(let n of t.children)e.push(...Li(n));return e}function $m(t,e,n="transparent"){if(n==="none")return;let o=n==="opaque"?1:Math.max(0,Math.min(1,Number(e)||0));for(let r of t.children||[]){if(!r?.userData?.isEdgeOverlay||!r.material)continue;let i=Array.isArray(r.material)?r.material:[r.material];for(let s of i)s&&(o<1?(s.transparent=!0,s.opacity=o,s.depthWrite=!1):(s.transparent=!1,s.opacity=1),s.needsUpdate=!0)}}function fn(t,e,n={}){let o=Math.max(0,Math.min(1,Number(e)||0)),r=n.edgeMode??"transparent";for(let i of t){if(!i)continue;if(o<=0||i.userData?.bpIfcHidden){i.visible=!1;continue}if(i.visible=!0,!i.isMesh)continue;let s=Array.isArray(i.material)?i.material:[i.material];for(let c of s){if(!c)continue;let l=c.userData?.presetOpacity,u=typeof l=="number"?o*Math.max(0,Math.min(1,l)):o;u<1?(c.transparent=!0,c.opacity=u,c.depthWrite=!1,c.depthTest=!0,c.side=Et,c.forceSinglePass=!0,c.userData.needsDepthPeel=!0):(c.transparent=!1,c.opacity=1,c.depthWrite=!0,c.depthTest=!0,c.side=Et,c.forceSinglePass=!1,c.blending=Qr,c.userData.needsDepthPeel=!1),c.needsUpdate=!0}typeof i.userData.opaqueRenderOrder!="number"&&(i.userData.opaqueRenderOrder=i.renderOrder||0),i.renderOrder=o<1?0:i.userData.opaqueRenderOrder,$m(i,o,r);for(let c of i.children||[]){if(!c?.userData?.isSectionCap||!c.material)continue;c.visible=!0,c.renderOrder=i.renderOrder;let l=Array.isArray(c.material)?c.material:[c.material];for(let u of l)u&&(u.opacity=o,u.transparent=o<1,u.depthWrite=o>=1,u.depthTest=!0,u.forceSinglePass=o<1,u.side=Et,u.needsUpdate=!0)}}}var Km={floor:{color:[230,115,20],roughness:.68,metalness:0,map:"wood"},eps:{color:[70,230,25],roughness:.94,metalness:0,map:"foam"},masonry:{color:[225,70,40],roughness:.9,metalness:0,map:"masonry"},column:{color:[225,70,40],roughness:.9,metalness:0,map:"masonry"},venec:{color:[200,55,35],roughness:.9,metalness:0,map:"masonry"},plaster:{color:[255,225,120],roughness:.92,metalness:0,map:"plaster"},furniture:{color:[255,150,0],roughness:.38,metalness:0,clearcoat:.35,clearcoatRoughness:.28,map:"wood"},cabinet:{color:[214,148,40],roughness:.4,metalness:0,clearcoat:.3,clearcoatRoughness:.3,map:"wood"},gridfinity:{color:[150,154,160],roughness:.6,metalness:0},worktop:{color:[236,233,226],roughness:.3,metalness:0,clearcoat:.4,clearcoatRoughness:.2,map:"plaster"},hob:{color:[24,24,27],roughness:.1,metalness:0,clearcoat:.8,clearcoatRoughness:.05,map:"none"},appliance:{color:[176,190,205],roughness:.28,metalness:.65,map:"metal"},sink:{color:[40,185,195],roughness:.22,metalness:.15,map:"none"},rug:{color:[150,70,175],roughness:.92,metalness:0,map:"none"},light:{color:[255,210,40],roughness:.35,metalness:.2,map:"metal"},wall_plate:{color:[200,85,10],roughness:.55,metalness:0,map:"wood"},pocket_frame:{color:[235,185,80],roughness:.7,metalness:0,map:"plaster"},wall_gkf:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},rafters:{color:[200,85,10],roughness:.55,metalness:0,map:"wood"},plenum_wool:{color:[0,210,155],roughness:.97,metalness:0,map:"wool"},racking_strap:{color:[70,70,80],roughness:.45,metalness:.8,map:"metal"},tie_rod:{color:[35,38,44],roughness:.35,metalness:.9,map:"metal"},slope_light:{color:[28,28,30],roughness:.4,metalness:.6,map:"metal"},roofing:{color:[235,15,15],roughness:.32,metalness:.45,map:"metal"},glazing:{color:[140,210,255],roughness:.08,metalness:.05,map:"none"},slope_naturheld_140:{color:[15,85,245],roughness:.78,metalness:.08,map:"plaster"},slope_gkf:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},slope_cd:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},slope_nonius:{color:[90,90,100],roughness:.4,metalness:.75,map:"metal"},soffit_mineral_wool:{color:[0,210,155],roughness:.97,metalness:0,map:"wool"},soffit_naturheld_140:{color:[15,85,245],roughness:.78,metalness:.08,map:"plaster"},soffit_ud:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},soffit_gkf:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},soffit_gkb:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},soffit_cd:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},soffit_nonius:{color:[90,90,100],roughness:.4,metalness:.75,map:"metal"},soffit_duct:{color:[168,176,188],roughness:.35,metalness:.85,map:"metal"},bass_mineral_wool:{color:[0,210,155],roughness:.97,metalness:0,map:"wool"},bass_gkb:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},bass_cd:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},bass_wall_hanger:{color:[90,90,100],roughness:.4,metalness:.75,map:"metal"},tile:{color:[222,205,176],roughness:.42,metalness:0,map:"none"},grout:{color:[48,46,44],roughness:.9,metalness:0,map:"none"},drain:{color:[176,184,190],roughness:.28,metalness:.7,map:"metal"},fixture:{color:[236,236,232],roughness:.35,metalness:0,map:"none"},prewall:{color:[196,184,168],roughness:.8,metalness:0,map:"none"},screen:{color:[170,210,220],roughness:.08,metalness:.05,map:"none"},profile:{color:[190,196,200],roughness:.25,metalness:.85,map:"metal"},vanity:{color:[186,140,90],roughness:.55,metalness:0,map:"wood"},blind:{color:[56,62,66],roughness:.45,metalness:0,map:"none"},actuator:{color:[140,80,180],roughness:.45,metalness:.1,map:"none"}},nc=new Map;function Xm(t){if(!t||t==="none")return null;let e=nc.get(t);if(e)return e;let n=128,o=document.createElement("canvas");o.width=n,o.height=n;let r=o.getContext("2d");if(!r)return null;if(t==="wood"){r.fillStyle="#c49858",r.fillRect(0,0,n,n);for(let s=0;s<n;s++){let c=Math.sin(s*.35)*8+Math.sin(s*.11)*4,l=130+s*17%50;r.strokeStyle=`rgba(${l-40}, ${l-60}, ${l-100}, 0.55)`,r.lineWidth=1.2,r.beginPath(),r.moveTo(0,s+c*.15),r.lineTo(n,s-c*.1),r.stroke()}for(let s=0;s<60;s++){let c=s*37%n,l=s*53%n;r.fillStyle="rgba(70, 40, 15, 0.22)",r.fillRect(c,l,2,7+s%5)}}else if(t==="foam"){r.fillStyle="#9ed468",r.fillRect(0,0,n,n);for(let s=0;s<n;s+=7)for(let c=0;c<n;c+=7){let l=s/7%2*3.5,u=2.4+c*s%5*.2;r.beginPath(),r.arc(c+l+3.5,s+3.5,u,0,Math.PI*2),r.fillStyle="rgba(255,255,255,0.55)",r.fill(),r.strokeStyle="rgba(40,90,30,0.35)",r.stroke()}}else if(t==="plaster"){let s=r.createImageData(n,n);for(let c=0;c<s.data.length;c+=4){let l=200+c*13%45;s.data[c]=l,s.data[c+1]=l-10,s.data[c+2]=l-22,s.data[c+3]=255}r.putImageData(s,0,0)}else if(t==="wool"){r.fillStyle="#88c860",r.fillRect(0,0,n,n);for(let s=0;s<1400;s++){let c=s*47%n,l=s*91%n;r.fillStyle=s%3===0?"rgba(255,255,255,0.4)":"rgba(30,70,20,0.28)",r.fillRect(c,l,1+s%2,2+s%3)}}else if(t==="metal"){let s=r.createLinearGradient(0,0,n,n);s.addColorStop(0,"#a02820"),s.addColorStop(.4,"#f07060"),s.addColorStop(.55,"#701810"),s.addColorStop(1,"#d04838"),r.fillStyle=s,r.fillRect(0,0,n,n);for(let c=0;c<n;c+=9)r.fillStyle="rgba(255,255,255,0.22)",r.fillRect(0,c,n,2),r.fillStyle="rgba(0,0,0,0.28)",r.fillRect(0,c+4,n,2)}else if(t==="masonry"){r.fillStyle="#b88868",r.fillRect(0,0,n,n);let s=16,c=32;for(let l=0;l<n/s;l++){let u=l%2*(c/2);for(let f=-1;f<n/c+1;f++){let p=f*c+u,h=l*s;r.fillStyle=`rgba(${170+(l+f)%3*18}, ${110+l%4*10}, ${70+f%3*12}, 0.75)`,r.fillRect(p+1,h+1,c-2,s-2),r.strokeStyle="rgba(70,45,30,0.55)",r.strokeRect(p+.5,h+.5,c-1,s-1)}}}else return null;let i=new ai(o);return i.colorSpace=Nt,i.wrapS=xn,i.wrapT=xn,i.repeat.set(2.5,2.5),i.needsUpdate=!0,nc.set(t,i),i}function Ff(t){return new it(t[0]/255,t[1]/255,t[2]/255)}function Zm(t){return Wm[t]||[160,160,160]}function wr(t,e,n=0){t.side=Et,n>0?(t.polygonOffset=!0,t.polygonOffsetFactor=-n,t.polygonOffsetUnits=-n*2):(t.polygonOffset=!1,t.polygonOffsetFactor=0,t.polygonOffsetUnits=0),e?(t.clippingPlanes=e,t.clipIntersection=!1):t.clippingPlanes=[],rc(t,n),br(t),t.needsUpdate=!0}function Wf(t){t.computeBoundingBox();let e=t.boundingBox,n=new D;e.getSize(n);let o=Math.max(n.x,1e-6),r=Math.max(n.y,1e-6),i=Math.max(n.z,1e-6),s=Math.max(o,r,i);t.getAttribute("normal")||t.computeVertexNormals();let c=t.getAttribute("position"),l=t.getAttribute("normal");if(!c)return s;let u=t.getAttribute("uv");if(u&&u.count===c.count)return s;let f=new Float32Array(c.count*2),p=new D;for(let h=0;h<c.count;h++){p.fromBufferAttribute(c,h);let m=Math.abs(l.getX(h)),y=Math.abs(l.getY(h)),g=Math.abs(l.getZ(h)),E,x;y>=m&&y>=g?(E=(p.x-e.min.x)/o,x=(p.z-e.min.z)/i):m>=g?(E=(p.z-e.min.z)/i,x=(p.y-e.min.y)/r):(E=(p.x-e.min.x)/o,x=(p.y-e.min.y)/r),f[h*2]=E,f[h*2+1]=x}return t.setAttribute("uv",new yt(f,2)),s}function Ym(t,e){let n=Xm(t);if(!n)return null;let o=n.clone();o.needsUpdate=!0;let r=Math.max(1.2,Math.min(12,e/400));return o.repeat.set(r,r),o}function Hi(t){let e=new Set(nc.values());for(let n of t)if(n){for(let o of["map","normalMap","roughnessMap","aoMap"]){let r=n[o];r&&(!e.has(r)&&!r.userData?.bpShared&&r.dispose?.(),n[o]=null)}n.dispose?.()}}function Gf(t,e,n={}){let o=n.clippingPlanes??null,r=e===xr,i=n.opacityByLabel??null,s=n.edgeMode??"transparent";for(let[c,l]of t){let u=Zm(c),f=oc[c]??0,p=1e3;if(r)for(let E of l)E.isMesh&&E.geometry&&(p=Math.max(p,Wf(E.geometry)));let h=1,m;if(r){let E=Km[c]||{color:u,roughness:.7,metalness:0,map:"none"};h=typeof E.opacity=="number"?E.opacity:1;let x=Ff(E.color),T=Ym(E.map||"none",p);E.clearcoat?m=new bt({color:x,map:T,roughness:E.roughness,metalness:E.metalness,clearcoat:E.clearcoat,clearcoatRoughness:E.clearcoatRoughness??.3,envMapIntensity:.85}):m=new Ht({color:x,map:T,roughness:E.roughness,metalness:E.metalness,envMapIntensity:E.metalness>.05?1.1:.55})}else m=new Mt({color:Ff(u)});wr(m,o,f),m.userData.presetOpacity=h;let y=new Set;for(let E of l){if(!E.isMesh)continue;let x=E.material;if(x){let T=Array.isArray(x)?x:[x];for(let A of T)y.add(A)}E.material=m,E.userData.opaqueRenderOrder=f,E.renderOrder=f}y.delete(m),Hi(y);let g=1;i&&(i instanceof Map?g=i.has(c)?i.get(c):1:typeof i[c]=="number"&&(g=i[c])),fn(l,Number(g)||0,{edgeMode:s})}}function jf(t,e){let o=(Array.isArray(t)?t:[t]).map(r=>{if(!r)return new Ht({color:13421772,roughness:.65,metalness:0,side:rr});let i=r.color?r.color.clone():new it(13421772),s=typeof r.roughness=="number"?r.roughness:.65,c=typeof r.metalness=="number"?r.metalness:0,l=null;r.map&&e&&(Wf(e),l=r.map.clone(),l.needsUpdate=!0);let u=new Ht({color:i,map:l,roughness:s,metalness:c,side:rr,transparent:!!r.transparent,opacity:typeof r.opacity=="number"?r.opacity:1});return u.clippingPlanes=null,u.clipIntersection=!1,u});return Array.isArray(t)?o:o[0]}function qf(){try{let t=localStorage.getItem(Vf);if(t&&Um.includes(t))return t}catch{}return Ii}function $f(t){try{localStorage.setItem(Vf,t)}catch{}}var An=1e-5,Kf=new WeakMap;function Gt(t,e,n,o){let r=n/(n-o);return t.clone().lerp(e,r)}function Qm(t,e,n){let[o,r,i]=t,s=e.distanceToPoint(o),c=e.distanceToPoint(r),l=e.distanceToPoint(i),u=s>=-An,f=c>=-An,p=l>=-An,h=(u?1:0)+(f?1:0)+(p?1:0);if(h===3){n.push([o,r,i]);return}if(h===0)return;let m=[o,r,i],y=[s,c,l],g=[u,f,p];if(h===1){let A=g.findIndex(Boolean),v=(A+1)%3,S=(A+2)%3,C=m[A],I=Gt(m[A],m[v],y[A],y[v]),N=Gt(m[A],m[S],y[A],y[S]);n.push([C,I,N]);return}let E=g.findIndex(A=>!A),x=(E+1)%3,T=(E+2)%3;if(g[x]){let A=m[x],v=m[T],S=Gt(m[E],m[x],y[E],y[x]),C=Gt(m[E],m[T],y[E],y[T]);n.push([A,v,S]),n.push([v,C,S])}else{let A=m[T],v=Gt(m[E],m[x],y[E],y[x]),S=Gt(m[E],m[T],y[E],y[T]);n.push([A,v,S])}}function Jm(t,e){let[n,o,r]=t,i=e.distanceToPoint(n),s=e.distanceToPoint(o),c=e.distanceToPoint(r),l=i>=-An,u=s>=-An,f=c>=-An,p=(l?1:0)+(u?1:0)+(f?1:0);if(p===0||p===3)return null;let h=[n,o,r],m=[i,s,c],y=[l,u,f];if(p===1){let T=y.findIndex(Boolean),A=(T+1)%3,v=(T+2)%3;return[Gt(h[T],h[A],m[T],m[A]),Gt(h[T],h[v],m[T],m[v])]}let g=y.findIndex(T=>!T),E=(g+1)%3,x=(g+2)%3;return y[E]?[Gt(h[g],h[E],m[g],m[E]),Gt(h[g],h[x],m[g],m[x])]:[Gt(h[g],h[E],m[g],m[E]),Gt(h[g],h[x],m[g],m[x])]}function eg(t,e,n){let o=t.clone(),r=e.clone();for(let i of n){let s=i.distanceToPoint(o),c=i.distanceToPoint(r),l=s>=-An,u=c>=-An;if(l&&u)continue;if(!l&&!u)return null;let f=Gt(o,r,s,c);l?r=f:o=f}return o.distanceToSquared(r)<An*An?null:[o,r]}function tg(t,e){let n=t;for(let o of e){let r=[];for(let i of n)Qm(i,o,r);if(n=r,n.length===0)break}return n}function ng(t,e){let n=t.getAttribute("position");if(!n)return[];let o=new D,r=[],i=t.getIndex();function s(c,l,u){r.push([o.fromBufferAttribute(n,c).applyMatrix4(e).clone(),o.fromBufferAttribute(n,l).applyMatrix4(e).clone(),o.fromBufferAttribute(n,u).applyMatrix4(e).clone()])}if(i)for(let c=0;c<i.count;c+=3)s(i.getX(c),i.getX(c+1),i.getX(c+2));else for(let c=0;c<n.count;c+=3)s(c,c+1,c+2);return r}function og(t){let e=t.getAttribute("position");if(!e)return[];let n=new D,o=[],r=t.getIndex();function i(s,c,l){o.push([n.fromBufferAttribute(e,s).clone(),n.fromBufferAttribute(e,c).clone(),n.fromBufferAttribute(e,l).clone()])}if(r)for(let s=0;s<r.count;s+=3)i(r.getX(s),r.getX(s+1),r.getX(s+2));else for(let s=0;s<e.count;s+=3)i(s,s+1,s+2);return o}var yo=1e-6,Xf=2e-4,rg=2e-4,Zf=new WeakMap;function ig(t){let e="";for(let n of t)e+=`${n.normal.x.toFixed(6)},${n.normal.y.toFixed(6)},${n.normal.z.toFixed(6)},${n.constant.toFixed(6)};`;return e}function Yf(t){let e=n=>Math.round(n/yo);return`${e(t.x)},${e(t.y)},${e(t.z)}`}function ed(t,e){let n=ig(e),o=Zf.get(t);if(o&&o.key===n)return o;let r=[],i=[],s=Kf.get(t);if(s||(s=og(t),Kf.set(t,s)),s.length&&e?.length)for(let l=0;l<e.length;l++){let u=e[l],f=e.filter((h,m)=>m!==l),p=[];for(let h of s){let m=Jm(h,u);if(!m)continue;let y=f.length?eg(m[0],m[1],f):m;y&&(p.push(y),r.push(y[0].x,y[0].y,y[0].z,y[1].x,y[1].y,y[1].z))}i.push(p)}let c={key:n,segments:new Float32Array(r),perPlane:i};return Zf.set(t,c),c}function sg(t,e,n){let o=new Map;for(let l of t.keys())o.set(l,l);function r(l){let u=l;for(;o.get(u)!==u;){let f=o.get(o.get(u));o.set(u,f),u=f}return u}function i(l){let u=r(l),f=0;for(let p of n.get(u)||[])e[p].dead||f++;return f}function s(){let l=[];for(let u of t.keys())r(u)===u&&i(u)%2&&l.push(u);return l}let c=Xf*Xf;for(let l=0;l<e.length+2;l++){let u=s();if(u.length<2)break;let f=-1,p=-1,h=1/0;for(let x=0;x<u.length;x++){let T=t.get(u[x]);for(let A=x+1;A<u.length;A++){let v=t.get(u[A]),S=T.x-v.x,C=T.y-v.y,I=T.z-v.z,N=S*S+C*C+I*I;N<h&&(h=N,f=x,p=A)}}if(h>c)break;let m=u[f],y=u[p],g=t.get(m),E=t.get(y);g.add(E).multiplyScalar(.5);for(let x of n.get(y)||[]){let T=e[x];if(T.dead)continue;let A=r(T.a===y?T.b:T.a);if(A===m){T.dead=!0;continue}T.a=m,T.b=A,n.has(m)||n.set(m,[]),n.get(m).push(x)}o.set(y,m)}}function ag(t){let e=new Map,n=[],o=new Map;for(let[s,c]of t){let l=Yf(s),u=Yf(c);if(l===u)continue;e.has(l)||e.set(l,s.clone()),e.has(u)||e.set(u,c.clone());let f=n.length;n.push({a:l,b:u,used:!1,dead:!1}),o.has(l)||o.set(l,[]),o.has(u)||o.set(u,[]),o.get(l).push(f),o.get(u).push(f)}sg(e,n,o);function r(s,c){let l=o.get(s)||[],u=-1,f=-1/0,p=e.get(s),h=c?e.get(c):null;for(let m of l){if(n[m].used||n[m].dead)continue;if(!h)return m;let y=n[m],g=y.a===s?y.b:y.a,E=e.get(g),x=p.x-h.x,T=p.y-h.y,A=p.z-h.z,v=E.x-p.x,S=E.y-p.y,C=E.z-p.z,I=x*v+T*S+A*C;I>f&&(f=I,u=m)}return u}let i=[];for(let s=0;s<n.length;s++){if(n[s].used||n[s].dead)continue;let c=[],l=[],u=s,f=n[u].a,p=f,h=null,m=!1,y=n.length+2;for(let g=0;g<y;g++){n[u].used=!0,l.push(u),c.push(e.get(f).clone());let E=n[u].a===f?n[u].b:n[u].a;if(E===p){m=!0;break}let x=r(E,f);if(x<0)break;h=f,f=E,u=x}m&&c.length>=3&&i.push(c)}return i}function cg(t){let e=t.clone().normalize(),n=Math.abs(e.x)<.9?new D(1,0,0):new D(0,1,0),o=new D().crossVectors(n,e).normalize(),r=new D().crossVectors(e,o).normalize();return{u:o,v:r,n:e}}function lg(t,e,n,o){return t.map(r=>{let i=r.clone().sub(e);return{x:i.dot(n),y:i.dot(o),p3:r}})}function ug(t){let e=0;for(let n=0;n<t.length;n++){let o=(n+1)%t.length;e+=t[n].x*t[o].y-t[o].x*t[n].y}return e*.5}function fg(t){return ug(t)<0&&t.reverse(),t}function Qf(t,e,n){let o=!1;for(let r=0,i=n.length-1;r<n.length;i=r++){let s=n[r].y,c=n[i].y,l=n[r].x,u=n[i].x;s>e!=c>e&&t<(u-l)*(e-s)/(c-s+0)+l&&(o=!o)}return o}function Bn(t,e,n){return(e.x-t.x)*(n.y-t.y)-(e.y-t.y)*(n.x-t.x)}function dg(t,e,n,o){let r=Bn(t,e,n),i=Bn(t,e,o),s=Bn(n,o,t),c=Bn(n,o,e);return r*i<0&&s*c<0}function Jf(t,e,n,o){let r=n.length;for(let i=0;i<r;i++){let s=(i+1)%r;if(!(o>=0&&(i===o||s===o))&&dg(t,e,n[i],n[s]))return!0}return!1}function pg(t,e){let n=0;for(let h=1;h<e.length;h++)e[h].x>e[n].x&&(n=h);let o=e[n],r=-1,i=1/0,s=t.length;for(let h=0;h<s;h++){let m=t[h],y=t[(h+1)%s];if(m.y>o.y==y.y>o.y)continue;let g=y.y-m.y;if(Math.abs(g)<1e-15)continue;let E=(o.y-m.y)/g;if(E<-1e-8||E>1+1e-8)continue;let x=m.x+E*(y.x-m.x);x>=o.x-1e-8&&x<i&&(i=x,r=h)}let c=[];r>=0&&c.push(r,(r+1)%s);let l=0,u=1/0;for(let h=0;h<s;h++){let m=(t[h].x-o.x)**2+(t[h].y-o.y)**2;m<u&&(u=m,l=h)}c.push(l);let f=-1;for(let h of c)if(!Jf(o,t[h],t,h)&&!Jf(o,t[h],e,n)){f=h;break}if(f<0)return null;let p=[];for(let h=0;h<s;h++)if(p.push(t[h]),h===f){for(let m=0;m<e.length;m++)p.push(e[(n-m+e.length)%e.length]);p.push(e[n]),p.push(t[h])}return p}function sc(t,e){return(t.x-e.x)**2+(t.y-e.y)**2<=yo*yo}function hg(t,e,n,o){if(sc(t,e)||sc(t,n)||sc(t,o))return!1;let r=Bn(e,n,t),i=Bn(n,o,t),s=Bn(o,e,t),c=r<-1e-14||i<-1e-14||s<-1e-14,l=r>1e-14||i>1e-14||s>1e-14;return!(c&&l)}function mg(t){let e=[];for(let r of t){let i=e[e.length-1];i&&(i.x-r.x)**2+(i.y-r.y)**2<yo*yo||e.push(r)}if(e.length>=2){let r=e[0],i=e[e.length-1];(r.x-i.x)**2+(r.y-i.y)**2<yo*yo&&e.pop()}let n=[],o=e.length*e.length+8;for(;e.length>3&&o-- >0;){let r=!1,i=e.length;for(let s=0;s<i;s++){let c=(s+i-1)%i,l=(s+1)%i,u=e[c],f=e[s],p=e[l],h=Bn(u,f,p);if(h<-1e-14)continue;if(h<=1e-14){e.splice(s,1),r=!0;break}let m=!1;for(let y=0;y<i;y++)if(!(y===s||y===c||y===l)&&hg(e[y],u,f,p)){m=!0;break}if(!m){n.push([u.p3,f.p3,p.p3]),e.splice(s,1),r=!0;break}}if(!r)break}return e.length===3&&Bn(e[0],e[1],e[2])>1e-14&&n.push([e[0].p3,e[1].p3,e[2].p3]),n}function gg(t,e,n){if(!t.length)return[];let{u:o,v:r,n:i}=cg(e.normal),s=t[0][0],c=t.map(f=>fg(lg(f,s,o,r))),l=c.map((f,p)=>{let h=f[0],m=0;for(let y=0;y<c.length;y++)y!==p&&Qf(h.x,h.y,c[y])&&m++;return m}),u=[];for(let f=0;f<c.length;f++){if(l[f]%2!==0)continue;let p=c[f].slice();for(let m=0;m<c.length;m++){if(l[m]!==l[f]+1||!Qf(c[m][0].x,c[m][0].y,p))continue;let y=pg(p,c[m]);y&&(p=y)}let h=mg(p);for(let m of h)u.push(m.map(y=>y.clone().addScaledVector(i,n)))}return u}function td(t,e){return!t||!e?.length?[]:ed(t,e).perPlane}function nd(t,e,n=0){if(!t?.length||!e)return new Float32Array(0);let o=ag(t),r=gg(o,e,rg+Math.max(0,n));if(!r.length)return new Float32Array(0);let i=new Float32Array(r.length*9),s=0;for(let[c,l,u]of r)i[s++]=c.x,i[s++]=c.y,i[s++]=c.z,i[s++]=l.x,i[s++]=l.y,i[s++]=l.z,i[s++]=u.x,i[s++]=u.y,i[s++]=u.z;return i}function If(t,e){return!t||!e?.length?new Float32Array(0):ed(t,e).segments}function Ci(t,e){if(!t?.length)return[];let n=new vt().copy(e).invert();return t.map(o=>o.clone().applyMatrix4(n))}function yg(t){let e=new Float32Array(t.length*9),n=0;for(let[r,i,s]of t)e[n++]=r.x,e[n++]=r.y,e[n++]=r.z,e[n++]=i.x,e[n++]=i.y,e[n++]=i.z,e[n++]=s.x,e[n++]=s.y,e[n++]=s.z;let o=new zt;return o.setAttribute("position",new yt(e,3)),o.computeVertexNormals(),o}function od(t,e){if(!t.visible||!t.geometry)return null;let n=ng(t.geometry,t.matrixWorld);if(n.length===0)return null;let o=e.length?tg(n,e):n;if(o.length===0)return null;let r=yg(o),i=jf(t.material,r),s=new Ge(r,i);return s.name=t.name,s}function vr(t={}){let e=t.min??0,n=t.max??1,o=t.step??.001,r=!!t.thumbScrubOnly,i=Er(t.value??e,e,n),s=document.createElement("div");s.className="coop-range",s.setAttribute("role","slider"),s.tabIndex=0,t.ariaLabel&&s.setAttribute("aria-label",t.ariaLabel),s.setAttribute("aria-valuemin",String(e)),s.setAttribute("aria-valuemax",String(n));let c=document.createElement("div");c.className="coop-range-track";let l=document.createElement("div");l.className="coop-range-fill";let u=document.createElement("div");u.className="coop-range-thumb",c.append(l,u),s.append(c);let f=10,p=14,h=null,m=0,y=0,g=!1,E=!1,x=!1,T=!0;function A(){let O=`${(n===e?0:(i-e)/(n-e))*100}%`;l.style.width=O,u.style.left=O,s.setAttribute("aria-valuenow",String(i));let M=t.formatAriaValue?.(i)??String(i);s.setAttribute("aria-valuetext",M)}function v(_,O){let M=typeof u.getBoundingClientRect=="function"?u.getBoundingClientRect():null;return!M||!(M.width>0)||!(M.height>0)?!0:_>=M.left-p&&_<=M.right+p&&O>=M.top-p&&O<=M.bottom+p}function S(_,O="input"){let M=bg(Er(_,e,n),e,n,o);if(M===i&&O==="silent"){A();return}i=M,A(),(O==="input"||O==="change")&&t.onInput?.(i),O==="change"&&t.onChange?.(i)}function C(_){let O=c.getBoundingClientRect(),M=Math.max(O.width,1),H=Er((_-O.left)/M,0,1);return e+H*(n-e)}function I(_){if(h==null)return;let O=E;h=null,g=!1,E=!1,T=!0,O&&t.onScrubEnd?.(),_&&O&&t.onChange?.(i)}function N(_){h==null&&(_.pointerType==="mouse"&&_.button!==0||(h=_.pointerId,m=_.clientX,y=_.clientY,x=!1,g=!1,E=!1,T=!r||v(_.clientX,_.clientY)))}function j(_){if(h!==_.pointerId)return;let O=_.clientX-m,M=_.clientY-y;if(!x&&Math.hypot(O,M)>f&&(x=!0),!g){if(!x)return;if(_.pointerType==="touch"&&Math.abs(M)>=Math.abs(O)){I(!1);return}if(!T){I(!1);return}g=!0,E=!0,t.onScrubStart?.();try{s.setPointerCapture(_.pointerId)}catch{}}S(C(_.clientX),"input"),_.preventDefault()}function te(_){if(h===_.pointerId){if(!x&&!E){h=null,g=!1,E=!1,T=!0,t.onTap?.();return}I(!0)}}function F(_){h===_.pointerId&&I(!1)}function k(_){let O=n-e,M=o>0?o:O/100,H=O/10,$=i;switch(_.key){case"ArrowLeft":case"ArrowDown":$=i-M;break;case"ArrowRight":case"ArrowUp":$=i+M;break;case"PageDown":$=i-H;break;case"PageUp":$=i+H;break;case"Home":$=e;break;case"End":$=n;break;case"Enter":case" ":_.preventDefault(),t.onTap?.();return;default:return}_.preventDefault(),S($,"change")}return s.addEventListener("pointerdown",N),s.addEventListener("pointermove",j),s.addEventListener("pointerup",te),s.addEventListener("pointercancel",F),s.addEventListener("keydown",k),A(),{el:s,get value(){return i},set value(_){S(_,"silent")},refresh(){A()}}}function Er(t,e,n){return Math.min(n,Math.max(e,t))}function bg(t,e,n,o){if(!(o>0))return Er(t,e,n);let r=Math.round((t-e)/o),i=Number((e+r*o).toPrecision(12));return Er(i,e,n)}function Oi(t){if(t.blocked||t.modifiers||t.button!==void 0&&t.button!==0||(t.pointers??1)>1||t.consumed)return"ignore";if(Math.hypot(t.dx??0,t.dy??0)>(t.slop??12))return"drag";let n=t.longPressMs??500;return!t.released&&(t.dt??0)>=n?"longpress":t.released?"tap":"pending"}var Bi=12,ld=500,xg=Math.PI/2,ud=.03,rd=.001;function wg(t){let e=Math.min(1,Math.max(0,t));return e<.5?4*e*e*e:1-(-2*e+2)**3/2}function Eg(t){return t.blocked||t.modifiers||t.button!==void 0&&t.button!==0||(t.pointers??1)>1?"ignore":Math.hypot(t.dx,t.dy)>Bi?"drag":"tap"}function zi(t,e){return(e>=0?1:-1)*t*xg}function vg(t,e=null){let n=t.length,o=new Map,r=c=>{let l=o.has(c)?o.get(c):c;return l!==c?(l=r(l),o.set(c,l)):o.has(c)||o.set(c,c),l},i=(c,l)=>{let u=r(c),f=r(l);u!==f&&o.set(u,f)};if(e){let c=new Map,l=1e4,u=e.count??t.reduce((f,p)=>Math.max(f,p),0)+1;for(let f=0;f<u;f++){let p=`${Math.round(e.getX(f)*l)},${Math.round(e.getY(f)*l)},${Math.round(e.getZ(f)*l)}`,h=c.get(p);h===void 0?c.set(p,f):i(f,h)}}for(let c=0;c+2<n;c+=3)i(t[c],t[c+1]),i(t[c+1],t[c+2]);let s=new Map;for(let c=0;c+2<n;c+=3){let l=r(t[c]),u=s.get(l);u||(u=[],s.set(l,u)),u.push(c)}return[...s.values()]}function id(t){let e=t.geometry,n=e?.getIndex?.(),o=e?.getAttribute?.("position");if(!n||!o||!t.parent)return[t];let r=vg(n.array,o);if(r.length<2)return[t];let i=e.getAttribute("normal"),s=[];for(let c of r){let l=new Map,u=[],f=[],p=[],h=g=>{let E=l.get(g);return E!==void 0||(E=u.length/3,l.set(g,E),u.push(o.getX(g),o.getY(g),o.getZ(g)),i&&f.push(i.getX(g),i.getY(g),i.getZ(g))),E};for(let g of c)p.push(h(n.getX(g)),h(n.getX(g+1)),h(n.getX(g+2)));let m=new zt;m.setAttribute("position",new co(u,3)),f.length&&m.setAttribute("normal",new co(f,3)),m.setIndex(p);let y=new Ge(m,t.material);y.name=t.name,y.position.copy(t.position),y.quaternion.copy(t.quaternion),y.scale.copy(t.scale),y.visible=t.visible,t.parent.add(y),s.push(y)}return t.parent.remove(t),e.dispose?.(),s}function Mg(t,e=[]){let n=[];t.traverse(i=>{let s=i.name||"";if(Pt(s).part!=="door")return;let c=i.parent?.name||"";Pt(c).part!=="door"&&n.push(i)});let o=new Set((e||[]).filter(i=>i&&(i.kind==="drawer"||i.kind==="hinged")&&i.element).map(i=>String(i.element)));for(let i of e||[])if(cc(i))for(let s of i.joints)for(let c of s.elements)o.add(String(c.element));o.size&&t.traverse(i=>{let s=Pt(i.name||"");!s.element||!o.has(s.element)||Pt(i.parent?.name||"").element!==s.element&&n.push(i)});let r=[];for(let i of n){if(i.isMesh){r.push(...id(i));continue}let s=[];if(i.traverse(c=>{c.isMesh&&s.push(c)}),s.length===1&&!s[0].userData.bpMergedPrimitives){let c=id(s[0]);if(c.length>1){r.push(...c);continue}}r.push(i)}return r}function Tg(t,e,n=ud){let o=[];for(let c of t)for(let l of e){if(!l)continue;let u=l.kind==="drawer"&&Array.isArray(l.slide),f=dd(l)||pd(l);if(!u&&!f&&(l.kind!=="hinged"||!l.hinge))continue;let p=l.center;if(!Array.isArray(p)||p.length<3)continue;let h=c.center.x-Number(p[0]),m=c.center.y-Number(p[1]),y=c.center.z-Number(p[2]),g=Math.hypot(h,m,y);g<=n&&o.push({distance:g,entry:c,record:l})}o.sort((c,l)=>c.distance-l.distance);let r=new Set,i=new Set,s=[];for(let c of o)r.has(c.entry)||i.has(c.record.id)||(r.add(c.entry),i.add(c.record.id),s.push({entry:c.entry,record:c.record}));return s}function Sg(t){return t.updateWorldMatrix(!0,!0),new Ke().setFromObject(t).getCenter(new D)}function Ag(t,e){let n=t.parent;if(!n)return null;if(e.kind==="drawer")return _g(t,e);if(dd(e))return Hg(t,e);if(pd(e))return Lg(t,e);let o=new Fe;o.name=`hinge:${e.id}`,n.add(o),n.updateWorldMatrix(!0,!1);let r=new D(Number(e.hinge[0]),Number(e.hinge[1]),Number(e.hinge[2]));o.position.copy(n.worldToLocal(r)),o.updateWorldMatrix(!0,!1),o.attach(t);let i={id:e.id,pivot:o,host:t,sign:Number(e.sign)>=0?1:-1,goal:0,anim:null},s=c=>{c.userData.bpDoor=i};return s(o),t.traverse(s),i}function _g(t,e){let n=t.parent;if(!n)return null;let o=new Fe;o.name=`drawer:${e.id}`,n.add(o),n.updateWorldMatrix(!0,!1);let r=e.center.map(Number),i=e.slide.map(Number),s=n.worldToLocal(new D(r[0],r[1],r[2])),c=n.worldToLocal(new D(r[0]+i[0],r[1]+i[1],r[2]+i[2]));o.updateWorldMatrix(!0,!1),o.attach(t);let l={id:e.id,kind:"drawer",pivot:o,host:t,slideLocal:c.sub(s),sign:1,goal:0,anim:null,parentId:e.parent?String(e.parent):null,ridesId:e.rides?String(e.rides):null,coupledDefault:!!e.coupled,coupled:!!e.coupled,parent:null,children:[]},u=f=>{f.userData.bpDoor=l};return u(o),t.traverse(u),l}function cc(t){return!!(t&&t.kind==="linkage"&&Array.isArray(t.joints)&&t.joints.length>0&&t.joints.every((e,n)=>e&&Array.isArray(e.elements)&&Array.isArray(e.pivot)&&Array.isArray(e.axis)&&Array.isArray(e.angles)&&e.angles.length>0&&(e.parent===null||e.parent===void 0||Number.isInteger(e.parent)&&e.parent>=0&&e.parent<n)))}function ac(t,e){let n=t.length;if(!n)return 0;if(n===1)return Number(t[0]);let o=Math.min(1,Math.max(0,e))*(n-1),r=Math.min(n-2,Math.floor(o)),i=o-r;return Number(t[r])*(1-i)+Number(t[r+1])*i}function Rg(t,e,n=new Set,o=ud){return e.joints.map(r=>{let i=[];for(let s of r.elements){let c=Array.isArray(s?.center)?s.center.map(Number):null;if(!c||c.length<3)continue;let l=null,u=o;for(let f of t){if(n.has(f)||Pt(f.host.name||"").element!==String(s.element))continue;let p=Math.hypot(f.center.x-c[0],f.center.y-c[1],f.center.z-c[2]);p<=u&&(l=f,u=p)}l&&(n.add(l),i.push(l.host))}return i})}var kg=new D(0,1,0);function Pg(t,e){if(!cc(t))return null;let n=e[0]?.[0];if(!n?.parent)return null;let o=n.parent,r=[],i=[],s=new lt;t.joints.forEach((u,f)=>{let p=e[f]||[],h=u.parent===null||u.parent===void 0?null:r[u.parent];if(!p.length||u.parent!==null&&u.parent!==void 0&&!h){r.push(null);return}let m=h?h.pivot:p[0].parent||o;m.updateWorldMatrix(!0,!1),m.getWorldQuaternion(s).invert();let y=new Fe;y.name=`linkage:${t.id}:${f}`,m.add(y),y.position.copy(m.worldToLocal(new D(...u.pivot.map(Number))));let g=new D(...u.axis.map(Number)).applyQuaternion(s);if(g.lengthSq()<1e-12){m.remove(y),r.push(null);return}g.normalize();let E=y,x=null,T=u.stretch;if(T&&Array.isArray(T.along)&&Array.isArray(T.scales)&&T.scales.length){let S=new D(...T.along.map(Number)).applyQuaternion(s);if(S.lengthSq()>1e-12){let C=new lt().setFromUnitVectors(kg,S.normalize()),I=new Fe;I.quaternion.copy(C);let N=new Fe,j=new Fe;j.quaternion.copy(C).invert(),y.add(I),I.add(N),N.add(j),E=j,x={group:N,scales:T.scales.map(Number)}}}let A=null,v=u.slide;if(v&&Array.isArray(v.along)&&Array.isArray(v.amounts)&&v.amounts.length){let S=m.worldToLocal(new D(...u.pivot.map(Number))),C=m.worldToLocal(new D(...u.pivot.map((I,N)=>Number(I)+Number(v.along[N]))));A={base:S.clone(),along:C.sub(S),amounts:v.amounts.map(Number)}}E.updateWorldMatrix(!0,!1);for(let S of p)E.attach(S),i.push(S);r.push({pivot:y,axis:g,angles:u.angles.map(Number),stretch:x,slide:A})});let c=r.filter(Boolean);if(!c.length)return null;let l={id:t.id,kind:"linkage",pivot:c[0].pivot,host:n,hosts:i,joints:c,duration:Number(t.duration_ms)>0?Number(t.duration_ms):ld,sign:1,goal:0,anim:null};fd(l,0);for(let u of c)u.pivot.traverse(f=>{f.userData.bpDoor=l});return l}function fd(t,e){for(let n of t.joints)n.pivot.quaternion.setFromAxisAngle(n.axis,ac(n.angles,e)),n.stretch&&n.stretch.group.scale.set(1,ac(n.stretch.scales,e),1),n.slide&&n.pivot.position.copy(n.slide.base).addScaledVector(n.slide.along,ac(n.slide.amounts,e))}function dd(t){return!!(t&&t.kind==="sliding"&&Array.isArray(t.start)&&Array.isArray(t.end)&&Array.isArray(t.panels)&&t.panels.length>0)}var Cg=new D(1,0,0);function pd(t){return!!(t&&t.kind==="sectional"&&["start","end","bottom","top","inward"].every(e=>Array.isArray(t[e]))&&Number(t.sections)>=1)}function Dg(t,e,n){if(t<=e||n<=0)return{y:t,z:0,tilt:0};let o=Math.PI/2*n;if(t<=e+o){let r=(t-e)/n;return{y:e+n*Math.sin(r),z:n*(1-Math.cos(r)),tilt:r}}return{y:e+n,z:n+(t-e-o),tilt:Math.PI/2}}function Ig(t,e){return t+Math.PI/2*Math.max(0,e)}function Lg(t,e){let n=t.parent;if(!n)return null;n.updateWorldMatrix(!0,!1),t.updateWorldMatrix(!0,!0);let o=S=>n.worldToLocal(new D(Number(S[0]),Number(S[1]),Number(S[2]))),r=o(e.start),i=o(e.end),s=o(e.bottom),c=o(e.top),l=o([Number(e.bottom[0])+Number(e.inward[0]),Number(e.bottom[1])+Number(e.inward[1]),Number(e.bottom[2])+Number(e.inward[2])]),u=i.clone().sub(r),f=c.clone().sub(s),p=f.length();if(u.lengthSq()<1e-12||p<1e-6)return null;u.normalize(),f.normalize();let h=l.sub(s);if(h.addScaledVector(f,-h.dot(f)).addScaledVector(u,-h.dot(u)),h.lengthSq()<1e-12)return null;h.normalize();let m=new D().crossVectors(f,h),y=new vt().makeBasis(m,f,h),g=new Fe;g.name=t.name,g.position.copy(s),g.quaternion.setFromRotationMatrix(y),n.add(g),g.updateWorldMatrix(!0,!1),g.attach(t);let E=Math.max(1,Math.round(Number(e.sections))),x=p/E,T=Math.max(0,Number(e.bend)||0),A=[];for(let S=0;S<E;S++){let C=S===0?t:t.clone(!0),I=new Fe;I.name=`section:${e.id}:${S}`;let N=new Fe;N.position.y=-x/2,N.scale.y=1/E,I.add(N),g.add(I),N.add(C),A.push({pivot:I,s0:(S+.5)*x})}let v={id:e.id,kind:"sectional",pivot:g,host:g,sections:A,rise:p,bend:T,travel:Ig(p,T),sign:1,goal:0,anim:null};return hd(v,0),g.traverse(S=>{S.userData.bpDoor=v}),v}function hd(t,e){for(let n of t.sections){let o=Dg(n.s0+e*t.travel,t.rise,t.bend);n.pivot.position.set(0,o.y,o.z),n.pivot.rotation.set(o.tilt,0,0)}}function Hg(t,e){let n=t.parent;if(!n)return null;n.updateWorldMatrix(!0,!1),t.updateWorldMatrix(!0,!0);let o=m=>n.worldToLocal(new D(Number(m[0]),Number(m[1]),Number(m[2]))),r=o(e.start),s=o(e.end).clone().sub(r);if(s.lengthSq()<1e-12)return null;let c=s.clone().normalize(),l=new lt().setFromUnitVectors(Cg,c),u=new Fe;u.name=t.name,n.add(u);let f=e.panels.map((m,y)=>y===0?t:t.clone(!0)),p=[];e.panels.forEach((m,y)=>{let g=Array.isArray(m.span)?m.span.map(Number):[0,1],E=Array.isArray(m.slide)?m.slide:[0,0,0],x=o([Number(e.start[0])+Number(E[0]),Number(e.start[1])+Number(E[1]),Number(e.start[2])+Number(E[2])]).sub(r),T=new Fe;T.name=`slide:${e.id}:${y}`,u.add(T);let A=new Fe;A.position.copy(r),A.quaternion.copy(l),T.add(A),T.updateWorldMatrix(!0,!0);let v=f[y];v!==t&&(n.add(v),v.updateWorldMatrix(!0,!0)),A.attach(v),A.scale.x=Math.max(.001,g[1]-g[0]);let S=s.clone().multiplyScalar(g[0]);T.position.copy(S),p.push({pivot:T,base:S,slideLocal:x,span:g})});let h={id:e.id,kind:"sliding",pivot:u,host:u,panels:p,sign:1,goal:0,anim:null};return u.traverse(m=>{m.userData.bpDoor=h}),h}function dn(t,e){let n=t.anim;if(!n)return t.goal;let o=(e-n.t0)/(t.duration||ld);return o>=1?(t.anim=null,t.goal=n.to,n.to):n.from+(n.to-n.from)*wg(o)}var sd=new lt,Mr=new D;function Og(t,e){if(t.quaternion.identity(),Math.abs(e)<=1e-8)return;let n=t.parent;Mr.set(0,1,0),n&&(n.updateWorldMatrix(!0,!1),n.getWorldQuaternion(sd).invert(),Mr.applyQuaternion(sd)),!(Mr.lengthSq()<1e-12)&&(Mr.normalize(),t.rotateOnAxis(Mr,e))}function Ng(t,e){let n=dn(t,e);if(t.joints)return fd(t,n),n;if(t.sections)return hd(t,n),n;if(t.panels){for(let o of t.panels)o.pivot.position.copy(o.base).addScaledVector(o.slideLocal,n);return n}return t.slideLocal?(t.pivot.position.copy(t.slideLocal).multiplyScalar(n),n):(Og(t.pivot,zi(n,t.sign)),n)}function Bg(t,e){let n=dn(t,e),o=t.goal>.5?0:1;t.goal=o,t.anim={from:n,to:o,t0:e}}function zg(t){let e=new Map(t.map(n=>[n.id,n]));for(let n of t){if(!n.parentId)continue;let o=e.get(n.parentId);!o||o===n||(n.parent=o,o.children=o.children||[],o.children.includes(n)||o.children.push(n))}}function Fg(t){let e=new Map(t.map(o=>[o.id,o])),n=[];for(let o of t){let r=o.ridesId?e.get(o.ridesId):null;if(!r||r===o||!r.pivot||!o.pivot){n.push(o);continue}r.pivot.updateWorldMatrix(!0,!1),r.pivot.attach(o.pivot);let i=s=>{s.userData.bpDoor=r};o.pivot.traverse(i),r.riders=r.riders||[],r.riders.push(o.id)}return n}function md(t,e){let n=[],o=(s,c)=>{let l=dn(s,e);s.goal===c&&!s.anim&&Math.abs(l-c)<1e-6||(s.goal=c,s.anim={from:l,to:c,t0:e},n.push([s,l,c]))},r=t.parent;if(r)return r.goal>.5?(t.goal>.5?(t.coupled=!1,o(t,0)):o(t,1),n):md(r,e);let i=!(t.goal>.5);o(t,i?1:0);for(let s of t.children||[])i?s.coupled&&o(s,1):(o(s,0),s.coupled=s.coupledDefault);return n}function Vg(t,e){let n=dn(t,e);return n<=.001?!1:(t.goal>.5&&(t.goal=0,t.anim={from:n,to:0,t0:e}),!0)}var Ni=new D,Ug=new Mt({side:Et,transparent:!0,opacity:0,depthWrite:!1});function Wg(t){let e=[];if(t.updateWorldMatrix(!0,!0),t.traverse(E=>{E.isMesh&&E.geometry?.getAttribute?.("position")&&e.push(E)}),!e.length)return null;let n=new D,o=new D,r=new D;if(e[0].updateWorldMatrix(!0,!1),e[0].matrixWorld.extractBasis(n,o,r),n.lengthSq()<1e-12||o.lengthSq()<1e-12||r.lengthSq()<1e-12)return null;n.normalize(),o.normalize(),r.normalize();let i=1/0,s=1/0,c=1/0,l=-1/0,u=-1/0,f=-1/0;for(let E of e){let x=E.geometry;x.boundingBox||x.computeBoundingBox();let T=x.boundingBox,A=[T.min.x,T.max.x],v=[T.min.y,T.max.y],S=[T.min.z,T.max.z];for(let C of A)for(let I of v)for(let N of S){Ni.set(C,I,N).applyMatrix4(E.matrixWorld);let j=Ni.dot(n),te=Ni.dot(o),F=Ni.dot(r);j<i&&(i=j),te<s&&(s=te),F<c&&(c=F),j>l&&(l=j),te>u&&(u=te),F>f&&(f=F)}}let p=[(l-i)/2,(u-s)/2,(f-c)/2];if(p.some(E=>!(E>1e-6)))return null;let h=(i+l)/2,m=(s+u)/2,y=(c+f)/2;return{center:new D(n.x*h+o.x*m+r.x*y,n.y*h+o.y*m+r.y*y,n.z*h+o.z*m+r.z*y),axes:[n,o,r],half:p}}function Gg(t,e){let n=new ci(t.half[0]*2,t.half[1]*2,t.half[2]*2),o=new Ge(n,Ug);return o.name=e||"opening",o.matrix.makeBasis(t.axes[0],t.axes[1],t.axes[2]),o.matrix.setPosition(t.center),o.matrixAutoUpdate=!1,o.matrixWorld.copy(o.matrix),o.matrixWorldNeedsUpdate=!1,o.visible=!1,o.frustumCulled=!1,o.userData.bpHitProxy=!0,o.raycast=()=>{},o}function jg(t,e){let n=t.origin,o=t.direction,r=0,i=1/0;for(let s=0;s<3;s++){let c=e.axes[s],l=c.x*(e.center.x-n.x)+c.y*(e.center.y-n.y)+c.z*(e.center.z-n.z),u=c.x*o.x+c.y*o.y+c.z*o.z,f=e.half[s];if(Math.abs(u)>1e-8){let p=(l+f)/u,h=(l-f)/u;if(p>h){let m=p;p=h,h=m}if(p>r&&(r=p),h<i&&(i=h),r>i)return null}else if(-l-f>0||-l+f<0)return null}return i<0?null:{tEnter:r,tExit:i}}function qg(t){if(!t.length)return null;let e=t[0];for(let n of t)n.tEnter>e.tEnter&&(e=n);return e.binding}function ad(t){let e=t;for(;e;){if(e.userData?.bpDoor&&!di(e))return e.userData.bpDoor;e=e.parent}return null}function $g(t){for(let e=t;e;e=e.parent)if(!e.visible)return!1;return!0}function cd(t){return jn(t.object)}function Kg(t){t.proxy?.geometry?.dispose?.(),t.proxy=null,t.obb=null}function gd(t){let e=Array.isArray(t.records)?t.records:[],n=t.canvas,o=t.isBlocked||(()=>!1),r=[],i=new Lo,s=new Je,c=null,l=0,u=null;function f(){u&&clearTimeout(u),u=null}function p(k){if(k?.captured){try{n.releasePointerCapture?.(k.id)}catch{}k.captured=!1}}function h(k,_={}){k?.hold&&(p(k),t.onHoldEnd?.({clientX:_.clientX??k.x,clientY:_.clientY??k.y,pointerId:_.pointerId??k.id,cancelled:_.cancelled!==!1}))}function m(k,_,O){try{t.onToggle?.(k,{from:_,to:O})}catch(M){console.warn("door onToggle",M)}}let y=Eu();y.register({id:"door",priority:100,claim(k,_){let O=ad(k.object);if(!O||O.host?.userData?.bpIfcHidden)return null;let M=_.now??performance.now(),H=dn(O,M)>rd,$=()=>{let le=_.now??performance.now();if(O.kind==="drawer"&&(O.parent||O.children?.length)){for(let[K,V,me]of md(O,le))m(K,V,me);return}let re=dn(O,le);Bg(O,le),m(O,re,O.goal)};return{onTap:$,actions:[{id:"door",labelKey:H?"ui.close":"ui.open",run:$}]}},targets(){let k=[];for(let _ of r){let O=_.host;if(!O||O.userData?.bpIfcHidden||!$g(O))continue;let M=new Ke().setFromObject(O);if(M.isEmpty())continue;let H=M.getCenter(new D);k.push({center:H,group:`door:${_.id}`,hit:{object:O,point:H},owns:$=>ad($)===_})}return k}});function g(k){let _=[],O=Number.isFinite(k.maxT)?k.maxT:1/0;for(let M of r){if(!M.obb||M.host?.userData?.bpIfcHidden||dn(M,k.now)<=rd)continue;let H=jg(k.raycaster.ray,M.obb);!H||H.tEnter>O||_.push({binding:M,tEnter:H.tEnter})}return qg(_)}y.register({id:"opening",priority:10,probe:(k,_)=>!!g(_),fallback(k,_){let O=g(_);if(!O)return!1;let M=dn(O,_.now);return Vg(O,_.now)?(m(O,M,0),!0):!1}});function E(k){for(let H of r)Kg(H);if(r.length=0,!k||!e.length)return 0;k.updateWorldMatrix(!0,!0);let O=Mg(k,e).map(H=>({host:H,center:Sg(H)}));for(let H of Tg(O,e)){let $=Ag(H.entry.host,H.record);if(!$)continue;let le=$.kind==="drawer"?null:Wg($.host);$.obb=le,$.proxy=le?Gg(le,`opening:${$.id}`):null,r.push($)}zg(r);{let H=Fg(r);r.length=0,r.push(...H)}let M=new Set;for(let H of e){if(!cc(H))continue;let $=Pg(H,Rg(O,H,M));$&&r.push($)}return r.length}function x(k){let _=!1;for(let O of r){let M=!!O.anim;!M&&O.shown===O.goal||(Ng(O,k),O.shown=O.anim?null:O.goal,M&&(_=!0))}return _}function T(k){if(!(k.button!==void 0&&k.button!==0)){if(l+=1,l>1){let _=c;c=null,f(),_?.hold&&h(_,{cancelled:!0});return}if(c={id:k.pointerId,x:k.clientX,y:k.clientY,moved:0,pointers:1,modifiers:k.altKey||k.ctrlKey||k.metaKey||k.shiftKey,consumed:!1,hold:!1,captured:!1},f(),!o()&&t.onHoldStart){let _=t.onHoldStart({clientX:k.clientX,clientY:k.clientY,pointerId:k.pointerId});if(_){c.hold=!0;try{n.setPointerCapture?.(k.pointerId),c.captured=!0}catch{c.captured=!1}if(_.suppressLongPress){c.consumed=!0;return}}}u=setTimeout(()=>{u=null,!(!c||c.consumed||Oi({dt:500,dx:c.moved,dy:0,pointers:l,button:0,blocked:o(),modifiers:c.modifiers,released:!1})!=="longpress")&&(c.consumed=!0,c.hold&&(h(c,{clientX:c.x,clientY:c.y,pointerId:c.id,cancelled:!0}),c.hold=!1),t.onLongPress?.({clientX:c.x,clientY:c.y,pointerId:c.id}))},500)}}function A(k){if(!c||k.pointerId!==c.id)return;let _=Math.hypot(k.clientX-c.x,k.clientY-c.y);_>c.moved&&(c.moved=_),c.moved>Bi&&f()}function v(k){if(l=Math.max(0,l-1),f(),!c||k.pointerId!==c.id)return;let _=c;if(c=null,_.hold){p(_),t.onHoldEnd?.({clientX:k.clientX,clientY:k.clientY,pointerId:k.pointerId,cancelled:!1});return}if(_.consumed)return;let O=Math.max(_.moved,Math.hypot(k.clientX-_.x,k.clientY-_.y));Eg({dx:O,dy:0,pointers:l>0?2:1,button:k.button,blocked:o(),modifiers:k.altKey||k.ctrlKey||k.metaKey||k.shiftKey})==="tap"&&j(k)}function S(k){l=Math.max(0,l-1),f();let _=c;c=null,_?.hold&&h(_,{cancelled:!0,pointerId:k?.pointerId??_.id})}function C(k){if(!c||k.pointerId!==c.id||!c.hold)return;let _=c;c=null,f(),_.captured=!1,t.onHoldEnd?.({clientX:_.x,clientY:_.y,pointerId:_.id,cancelled:!0})}function I(){let k=t.getRoot?.()||r[0]?.pivot?.parent||null;for(;k?.parent;)k=k.parent;return k}function N(k){let _=t.getCamera();if(!_)return null;let O=n.getBoundingClientRect(),M=O.width||n.clientWidth||1,H=O.height||n.clientHeight||1;s.x=(k.clientX-O.left)/M*2-1,s.y=-((k.clientY-O.top)/H)*2+1,i.setFromCamera(s,_);let $=I();return{camera:_,top:$,hits:$?i.intersectObject($,!0):[],tapCtx:{raycaster:i,now:performance.now(),camera:_,root:$,tap:{x:k.clientX-O.left,y:k.clientY-O.top},size:{w:M,h:H}}}}function j(k){let _=N(k);_?.top&&y.dispatch(_.hits,_.tapCtx,cd)}function te(k){let _=N(k);return _?.top?y.resolve(_.hits,_.tapCtx,cd):null}n.addEventListener("pointerdown",T,!0),n.addEventListener("pointermove",A,!0),n.addEventListener("pointerup",v,!0),n.addEventListener("pointercancel",S,!0),n.addEventListener("lostpointercapture",C,!0),n.addEventListener("contextmenu",k=>k.preventDefault());function F(k,_){j({clientX:k,clientY:_})}return{bind:E,step:x,bindings:r,taps:y,pickAt:F,resolveAt:te}}function yd(t){return t/25.4*72}function lc(t,e){let n=URL.createObjectURL(t),o=document.createElement("a");o.href=n,o.download=e,document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(n),3e4)}function Xg(t){let e=document.createElement("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");return n?(n.drawImage(t,0,0),new Promise((o,r)=>{e.toBlob(i=>{i?o(i):r(new Error("PNG capture failed"))},"image/png")})):Promise.reject(new Error("2D canvas unavailable"))}async function Zg(t){let e=await createImageBitmap(t),n=document.createElement("canvas");n.width=e.width,n.height=e.height;let o=n.getContext("2d",{willReadFrequently:!0});if(!o)throw new Error("2D canvas unavailable");return o.drawImage(e,0,0),e.close?.(),o.getImageData(0,0,n.width,n.height)}async function Yg(t){if(typeof CompressionStream>"u")return{bytes:t,filter:""};let e=new Blob([t]).stream().pipeThrough(new CompressionStream("deflate"));return{bytes:new Uint8Array(await new Response(e).arrayBuffer()),filter:"/Filter /FlateDecode "}}function Sr(t){return typeof t=="string"?new TextEncoder().encode(t):t}async function Qg(t){let e=t.width,n=t.height,o=t.data,r=new Uint8Array(e*n*3);for(let v=0,S=0;v<o.length;v+=4,S+=3){let C=o[v+3]/255;r[S]=Math.round(o[v]*C+255*(1-C)),r[S+1]=Math.round(o[v+1]*C+255*(1-C)),r[S+2]=Math.round(o[v+2]*C+255*(1-C))}let{bytes:i,filter:s}=await Yg(r),c=yd(420),l=yd(297),u=`q
${c.toFixed(3)} 0 0 ${l.toFixed(3)} 0 0 cm
/Im0 Do
Q
`,f=new TextEncoder().encode(u),p=[],h=0;function m(v){p.push(v),h+=v.length}let y=[0];function g(v,S){y[v]=h,m(Sr(`${v} 0 obj
`));for(let C of S)m(Sr(C));m(Sr(`
endobj
`))}m(Sr(`%PDF-1.4
`)),g(1,["<< /Type /Catalog /Pages 2 0 R >>"]),g(2,["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"]),g(3,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${c.toFixed(3)} ${l.toFixed(3)}] `,"/Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>"]),g(4,[`<< /Length ${f.length} >>
stream
`,f,`
endstream`]),g(5,[`<< /Type /XObject /Subtype /Image /Width ${e} /Height ${n} `,`/ColorSpace /DeviceRGB /BitsPerComponent 8 ${s}/Length ${i.length} >>
stream
`,i,`
endstream`]);let E=h,x=`xref
0 6
0000000000 65535 f 
`;for(let v=1;v<=5;v++)x+=`${String(y[v]).padStart(10,"0")} 00000 n 
`;x+=`trailer
<< /Size 6 /Root 1 0 R >>
startxref
${E}
%%EOF
`,m(Sr(x));let T=new Uint8Array(h),A=0;for(let v of p)T.set(v,A),A+=v.length;return new Blob([T],{type:"application/pdf"})}async function bd(t){let e=await Xg(t),n=await Zg(e),o=await Qg(n);return{png:e,pdf:o}}var Jg=[{type:"IfcLightFixture",id:"light",priority:60,labelKey:(t,e)=>e.isOn?.(t)?"ui.turnOff":"ui.turnOn",run:(t,e,n,o)=>o.onLight?.(t,e,n)},{type:"IfcSwitchingDevice",id:"switch",priority:70,labelKey:()=>"ui.press",run:(t,e,n,o)=>o.onSwitch?.(t,e,n),actions:(t,e,n,o)=>o.switchActions?.(t,e,n)},{type:"IfcActuator",id:"cover",priority:55,liveOnly:!0,labelKey:(t,e)=>e.isOpen?.(t)?"ui.close":"ui.open",run:(t,e,n,o)=>o.onCover?.(t,e,n),actions:(t,e,n,o)=>o.coverActions?.(t,e,n)},{type:"IfcWindow",id:"window",priority:50,labelKey:(t,e)=>e.isOpen?.(t)?"ui.close":"ui.open",run:(t,e,n,o)=>o.onWindow?.(t,e,n),accepts:(t,e,n)=>n.windowAccepts?n.windowAccepts(t,e):!0}];function xd(t,e){for(let n of Jg)t.register({id:n.id,priority:n.priority,claim(o,r){let i=e.elementOf?.(o.object);if(!i||i.type!==n.type||n.liveOnly&&!e.isLive?.(i)||n.accepts&&!n.accepts(i,o,e))return null;let s=()=>n.run(i,o,r,e),c=n.actions?.(i,o,r,e);return{onTap:s,actions:Array.isArray(c)&&c.length?c:[{id:n.id,labelKey:n.labelKey(i,e),run:s}]}},targets(o){let r=e.targetsFor?.(n.type,o);return Array.isArray(r)?n.liveOnly?r.filter(i=>e.isLive?.(i.element)):r:[]}})}var e0=700,t0=36,zo=36;function n0(t,e=!1){let n=Math.min(Math.max(t,0),1),o=n<.2?1:1-(n-.2)/.8;if(e)return{opacity:o,rise:0,scale:1};let r=1-(1-n)*(1-n),i=n<.15?.7+.3*n/.15:1;return{opacity:o,rise:t0*r,scale:i}}function wd(t,e){let n=e.x-t.x,o=e.y-t.y;return Math.hypot(n,o)<1e-6?null:Math.atan2(o,n)*180/Math.PI}function o0(t){return t==="down"?90:-90}function Ed(t,e,n){let o=t[0]-e[0],r=t[2]-e[2],i=Math.cos(n),s=Math.sin(n);return[e[0]+i*o+s*r,t[1],e[2]-s*o+i*r]}function r0(t,e,n){let o=wd(t,e);if(o==null)return null;let r=e.x-t.x,i=e.y-t.y,s=(t.x+e.x)/2,c=(t.y+e.y)/2,u=r*(n.y-c)-i*(n.x-s)>=0?1:-1;return{angle:o+45*u,bend:u}}function i0(t=e0){let e=[],n=1;return{items:e,add(o,r){let i={id:n++,t0:o,data:r};return e.push(i),i},step(o){let r=[],i=[];for(let s=e.length-1;s>=0;s-=1)(o-e[s].t0)/t>=1&&i.push(...e.splice(s,1));for(let s of e)r.push({item:s,t:(o-s.t0)/t});return{alive:r,expired:i}}}}var s0="http://www.w3.org/2000/svg",uc='fill="#16181d" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" paint-order="stroke"',a0={arrow:`<path ${uc} d="M4 12.5 H17 V6 L29 16 L17 26 V19.5 H4 Z"/>`,hinge:`<path fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" d="M5 27 A15 15 0 0 1 18 13"/><path fill="none" stroke="#16181d" stroke-width="4.4" stroke-linecap="round" d="M5 27 A15 15 0 0 1 18 13"/><path ${uc} d="M17 5.5 L28 13 L17 20.5 Z"/>`,ring:`<circle cx="16" cy="16" r="9" fill="none" stroke="#fff" stroke-width="6"/><circle cx="16" cy="16" r="9" fill="none" stroke="#16181d" stroke-width="3"/><circle cx="16" cy="16" r="3" ${uc}/>`},Zn=null;function c0(t=globalThis){try{let e=t.navigator;if(e&&typeof e.vibrate=="function"&&e.vibrate(10))return"vibrate";let n=t.document,o=t.matchMedia?.("(pointer: coarse)")?.matches;if(!n||!o)return"none";if(!Zn){Zn=n.createElement("label"),Zn.setAttribute("aria-hidden","true"),Zn.style.display="none";let r=n.createElement("input");r.type="checkbox",r.setAttribute("switch",""),Zn.appendChild(r)}return n.head.appendChild(Zn),Zn.click(),Zn.remove(),"ios-switch"}catch{return"none"}}function vd(t){let e=t.document||globalThis.document,n=t.now||(()=>performance.now()),o=t.requestFrame||(x=>globalThis.requestAnimationFrame(x)),r=t.reducedMotion||(()=>!!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches),i=t.haptics||(()=>c0()),s=i0(),c=new D,l=null,u=!1;function f(){return l||(l=e.createElement("div"),l.className="bp-feedback",l.setAttribute("aria-hidden","true"),Object.assign(l.style,{position:"fixed",left:"0",top:"0",width:"0",height:"0",pointerEvents:"none",zIndex:"40"}),e.body.appendChild(l),l)}function p(x){let T=t.getCamera();if(!T||(Array.isArray(x)?c.set(x[0],x[1],x[2]):c.copy(x),T.updateMatrixWorld?.(),c.project(T),!Number.isFinite(c.x)||c.z>1||c.z<-1))return null;let A=t.canvas.getBoundingClientRect();return{x:A.left+(c.x+1)/2*A.width,y:A.top+(1-c.y)/2*A.height}}function h(x,T){let A=p(x),v=Array.isArray(x)?new D(...x):x.clone(),S=Array.isArray(T)?new D(...T):T.clone(),C=S.length();if(C<1e-9)return null;let I=p(v.add(S.multiplyScalar(.1/C)));return!A||!I?null:wd(A,I)}function m(x){if(x.haptic!==!1)try{i()}catch{}try{return y(x)}catch(T){return console.warn("feedback",T),null}}function y(x){if(!e?.body||!x?.worldPos)return null;let T="arrow",A=-90,v=1;if(x.kind==="switch"||x.kind==="lift")A=o0(x.direction||"up");else if(x.kind==="slide"){let j=x.worldDir?h(x.worldPos,x.worldDir):null;if(j==null)return null;A=j}else if(x.kind==="hinge"){let j=p(x.worldPos),te=x.to?p(x.to):null,F=x.hinge?p(x.hinge):null,k=j&&te&&F?r0(j,te,F):null;if(!k)return null;T="hinge",A=k.angle,v=k.bend}else x.kind==="light"&&(T="ring",A=0);let S=Array.isArray(x.worldPos)?new D(...x.worldPos):x.worldPos.clone();if(x.kind==="hinge"&&x.to){let j=Array.isArray(x.to)?new D(...x.to):x.to;S.lerp(j,.5)}let C=e.createElement("div");C.className=`bp-feedback-item bp-feedback-${x.kind}`,Object.assign(C.style,{position:"absolute",left:"0",top:"0",width:`${zo}px`,height:`${zo}px`,marginLeft:`${-zo/2}px`,marginTop:`${-zo/2}px`,willChange:"transform, opacity",filter:"drop-shadow(0 1px 2px rgba(0,0,0,.45))"});let I=e.createElementNS(s0,"svg");I.setAttribute("viewBox","0 0 32 32"),I.setAttribute("width",String(zo)),I.setAttribute("height",String(zo)),I.style.overflow="visible",I.style.transform=`rotate(${A}deg) scale(1, ${v})`,I.innerHTML=a0[T],C.appendChild(I),f().appendChild(C);let N=s.add(n(),{el:C,anchor:S,kind:x.kind});return g(N,0),u||(u=!0,o(E)),N}function g(x,T){let{el:A,anchor:v,kind:S}=x.data,C=p(v);if(!C){A.style.opacity="0";return}let I=n0(T,r()),N=S==="light"?.8+.7*Math.min(Math.max(T,0),1):I.scale,j=S==="light"?0:I.rise;A.style.opacity=String(I.opacity),A.style.transform=`translate(${C.x.toFixed(1)}px, ${(C.y-j).toFixed(1)}px) scale(${N.toFixed(3)})`}function E(){let{alive:x,expired:T}=s.step(n());for(let A of T)A.data.el.remove();for(let{item:A,t:v}of x)g(A,v);x.length?o(E):u=!1}return{showFeedback:m,count:()=>s.items.length,tick:E}}var l0=[{model:"kama-d100",mount:"ceiling",objectType:"Downlight",description:/\bD100\b/},{model:"jung-ls990",mount:"wall",objectType:"PushButton"},{model:"jung-ls995",mount:"wall",objectType:"DoublePushButton"},{model:"unifi-g6-turret",mount:"wall",objectType:"Camera",description:/G6 Turret/i}],u0={"kama-d100":{threshold:30},"jung-ls990":{threshold:50,frontOutline:!0},"jung-ls995":{threshold:50,frontOutline:!0},"unifi-g6-turret":{threshold:45}};function f0(t,e,n){let o=t.getAttribute("position");if(!o||!o.count)return new Float32Array(0);let r=t.getIndex(),i=r?r.count/3:o.count/3,s=Math.cos(n.threshold*Math.PI/180),c=Math.cos(Math.PI/4),l=[new D,new D,new D],u=new Ul,f=new D,p=new Map,h=[],m=g=>`${Math.round(g.x*2e4)},${Math.round(g.y*2e4)},${Math.round(g.z*2e4)}`,y=(g,E)=>h.push(g.x,g.y,g.z,E.x,E.y,E.z);for(let g=0;g<i;g++){for(let x=0;x<3;x++){let T=r?r.getX(g*3+x):g*3+x;l[x].fromBufferAttribute(o,T).applyMatrix4(e)}if(u.set(l[0],l[1],l[2]),u.getArea()<1e-12)continue;u.getNormal(f);let E=[m(l[0]),m(l[1]),m(l[2])];for(let x=0;x<3;x++){let T=E[x],A=E[(x+1)%3];if(T===A)continue;let v=p.get(`${A}_${T}`);if(v){p.delete(`${A}_${T}`);let S=f.dot(v.n)<=s,C=n.frontOutline&&f.z>=c!=v.n.z>=c;(S||C)&&y(v.a,v.b)}else p.set(`${T}_${A}`,{a:l[x].clone(),b:l[(x+1)%3].clone(),n:f.clone()})}}if(n.borders!==!1)for(let g of p.values())y(g.a,g.b);return new Float32Array(h)}function d0(t,e){t.updateMatrixWorld(!0);let n=t.matrixWorld.clone().invert(),o=[],r=0;t.traverse(c=>{if(!c.isMesh||!c.geometry?.getAttribute?.("position"))return;let l=f0(c.geometry,n.clone().multiply(c.matrixWorld),e);o.push(l),r+=l.length});let i=new Float32Array(r),s=0;for(let c of o)i.set(c,s),s+=c.length;return i}function p0(t,e){let n=new Float32Array(t.length),o=new D;for(let r=0;r<t.length;r+=3)o.set(t[r],t[r+1],t[r+2]).applyMatrix4(e),n[r]=o.x,n[r+1]=o.y,n[r+2]=o.z;return n}var fc=2.5*Math.PI/180,h0=220;function m0(t){if(!t)return null;for(let e of l0)if(t.objectType===e.objectType&&!(e.description&&!e.description.test(String(t.description||""))))return e;return null}function g0(t){for(let e of t?.propertySets||[]){let n=e?.properties||{};if("RefDirectionX"in n||"RefDirectionY"in n){let o=Number(n.RefDirectionX)||0,r=Number(n.RefDirectionY)||0,i=Math.hypot(o,r);if(i>1e-9)return[o/i,r/i]}}return[1,0]}function y0(t,e,n){let o=n.getCenter(new D),r=n.getSize(new D),i,s,c=o.clone();if(t==="ceiling")i=new D(0,-1,0),s=new D(0,0,-1),c.y=n.max.y;else{i=new D(-e[1],0,-e[0]).normalize(),s=new D(0,1,0);let h=Math.abs(i.x)*r.x*.5+Math.abs(i.z)*r.z*.5;c.addScaledVector(i,-h)}let l=new D().crossVectors(s,i).normalize(),u=new D().crossVectors(i,l).normalize(),f=new vt().makeBasis(l,u,i),p=new lt().setFromRotationMatrix(f);return{position:c,quaternion:p,normal:i}}function Md(t){let e=String(t.baseUrl||"").replace(/\/?$/,"/"),n=new Map,o=new Map,r=new Map,i=[],s=new Map,c=new Map,l="solid",u=null,f=!!t.baseUrl,p=null,h={matched:0,placed:0,failed:[]};function m(F){return n.has(F)||n.set(F,new On().loadAsync(`${e}${F}.glb`).then(k=>k.scene).catch(k=>(console.warn(`Fixture model ${F} did not load; keeping the box`,k),h.failed.push(F),null))),n.get(F)}function y(){let F=new Mt({visible:!1});return F.userData.bpAssetHidden=!0,F.clippingPlanes=u&&u.length?u:null,F}function g(F,k,_){let O=t.meshesForElement(F).filter(ee=>ee.isMesh&&!ee.userData.bpEditAddedId);if(!O.length)return;let M=O[0],H=new Ke;for(let ee of O)ee.updateWorldMatrix(!0,!1),ee.geometry.boundingBox||ee.geometry.computeBoundingBox(),H.union(ee.geometry.boundingBox.clone().applyMatrix4(ee.matrixWorld));if(H.isEmpty())return;let $=y0(k.mount,g0(F),H),le=_.clone(!0),re=new Fe;re.name=`bpFixtureModel__${k.model}`,re.userData.bpFixtureModel=k.model,re.add(le);let K=new vt().compose($.position,$.quaternion,new D(1,1,1)),V=M.matrixWorld.clone().invert().multiply(K);V.decompose(re.position,re.quaternion,re.scale),c.has(k.model)||c.set(k.model,d0(_,u0[k.model]||{threshold:30})),M.userData.bpModelEdgePositions=p0(c.get(k.model),V);let me=[],we=new Map;le.traverse(ee=>{ee.isMesh&&(ee.raycast=()=>{},ee.userData.bpHitProxy=!0,ee.castShadow=!0,ee.receiveShadow=!0,ee.material=ee.material.clone(),ee.material.userData.bpFixtureBase={color:ee.material.color?.getHex(),emissive:ee.material.emissive?.getHex(),emissiveIntensity:ee.material.emissiveIntensity}),String(ee.name||"")==="diffuser"&&ee.isMesh&&me.push(ee)});for(let ee of["rocker","rocker-1","rocker-2"]){let Ce=le.getObjectByName(ee);if(!Ce)continue;let oe=Ce.parent;re.updateMatrixWorld(!0);let Y=new Ke().setFromObject(Ce),he=oe.worldToLocal(Y.getCenter(new D)),fe=new Fe;fe.name=`${ee}__pivot`,fe.position.copy(he),oe.add(fe),Ce.position.sub(he),fe.add(Ce),we.set(ee,fe)}M.add(re),o.set(F.globalId,{holder:re,meshes:O,diffusers:me,rockers:we,rule:k}),h.placed+=1}function E(){if(!f)return Promise.resolve(h);if(p)return p;let F=[];for(let _ of t.elements()){let O=m0(_);!O||o.has(_.globalId)||F.push({element:_,rule:O})}h.matched=F.length;let k=[...new Set(F.map(_=>_.rule.model))];return p=Promise.all(k.map(_=>m(_).then(O=>[_,O]))).then(_=>{let O=new Map(_);for(let{element:M,rule:H}of F){let $=O.get(H.model);$&&g(M,H,$)}for(let[M,H]of r)T(M,H);return x(l,u),t.onChange(),h}),p}function x(F,k){l=F,u=k;let _=f&&l!=="solid";for(let{holder:O,meshes:M}of o.values()){O.visible=_,O.traverse(H=>{H.isMesh&&(H.material.clippingPlanes=u&&u.length?u:null,H.material.clipShadows=!0,H.material.needsUpdate=!0)});for(let H of M){if(H.userData.bpModelReplaced=_,_){let $=H.material;H.material=y(),$&&!Array.isArray($)&&$.userData?.bpAssetHidden&&$.dispose()}for(let $ of H.children)$.userData?.isSectionCap&&($.visible=!_)}}}function T(F,k){let _=o.get(F);if(_)for(let O of _.diffusers){let M=O.material,H=M.userData.bpFixtureBase||{};k&&k.on?(M.color.copy(k.color).lerp(new it(16777215),.35),M.emissive.copy(k.color),M.emissiveIntensity=.55+.4*k.level):(H.color!=null&&M.color.setHex(H.color),M.emissive.setHex(H.emissive??0),M.emissiveIntensity=H.emissiveIntensity??1)}}function A(F,k){F&&(k?r.set(F.globalId,k):r.delete(F.globalId),T(F.globalId,k))}function v(F,k){let _=F&&o.get(F.globalId);return!_||!_.holder.visible?null:_.rockers.get(k)||_.rockers.get("rocker")||null}function S(F,k){return`${F.globalId}\0${k}`}function C(F,k){let _=v(F,k.rocker);return _?(s.has(S(F,k.rocker))||i.push({pivot:_,sign:k.position==="down"?1:-1,t0:performance.now()}),!0):!1}function I(F,k,_){let O=v(F,k.rocker);if(!O)return!1;let M=S(F,k.rocker),H=k.position==="down"?1:-1;for(let $=i.length-1;$>=0;$--)i[$].pivot===O&&i.splice($,1);return _?(s.set(M,{pivot:O,sign:H}),O.rotation.x=H*fc):(s.delete(M),O.rotation.x=0),!0}function N(F){let k=s.size>0;for(let _ of s.values())_.pivot.rotation.x=_.sign*fc;if(!i.length)return k;for(let _=i.length-1;_>=0;_--){let O=i[_];if([...s.values()].some($=>$.pivot===O.pivot)){i.splice(_,1);continue}let M=(F-O.t0)/h0;if(M>=1){O.pivot.rotation.x=0,i.splice(_,1);continue}let H=M<.3?M/.3:1-(M-.3)/.7;O.pivot.rotation.x=O.sign*fc*H,k=!0}return k}function j(F){let k=F&&o.get(F.globalId);if(!k||!k.holder.visible)return[];let _=[];return k.holder.traverse(O=>{O.isMesh&&_.push(O)}),_}function te(F){let k=[];for(let _ of F)for(let O of _.children||[])!O.userData?.bpFixtureModel||!O.visible||O.traverse(M=>{M.isMesh&&k.push(M)});return k}return{install:E,sync:x,setLightLook:A,press:C,setHeld:I,step:N,displayMeshesFor:j,displayMeshesForMeshes:te,get stats(){return{...h,placedIds:[...o.values()].map(F=>F.meshes[0]?.userData?.bpElementKey)}},get enabled(){return f},setEnabled(F){f=!!F&&!!t.baseUrl,x(l,u),t.onChange()},placedFor:F=>o.get(F?.globalId)||null,poseOf(F){for(let k of o.values()){if(k.meshes[0]?.userData?.bpElementKey!==F)continue;k.holder.updateWorldMatrix(!0,!1);let _=new D().setFromMatrixPosition(k.holder.matrixWorld),O=new D(0,0,1).transformDirection(k.holder.matrixWorld);return{model:k.rule.model,position:_.toArray(),normal:O.toArray(),visible:k.holder.visible}}return null}}}var b0=new Set(["IfcGroup","IfcSystem","IfcZone","IfcDistributionSystem","IfcDistributionCircuit","IfcBuildingSystem","IfcStructuralAnalysisModel"]);function en(t){return b0.has(t?.type)}function Fi(t,e){return e?Array.isArray(t.groups)?t.groups.includes(e):en(t.elements?.[e]):!1}function Sd(t){let e=t&&t.elements&&typeof t.elements=="object"?t.elements:{},n=Array.isArray(t?.roots)?t.roots.filter(r=>e[r]):[],o=Array.isArray(t?.groups)?t.groups.filter(r=>e[r]):Object.values(e).filter(en).map(r=>r.globalId);return{elements:e,roots:n,groups:o}}function Vi(t,e){let n=[];for(let o of Object.values(t.elements)){if(!o)continue;let r=o.parentId||null;(r===e||!r&&o.containerId===e)&&n.push(o)}return n.sort((o,r)=>{let i=(o.order??0)-(r.order??0);return i||String(o.name||"").localeCompare(String(r.name||""))}),n.map(o=>o.globalId)}function dc(t,e){let n=[],o=new Set,r=e||null;for(;r&&t.elements[r]&&!o.has(r);){o.add(r),n.push(r);let i=t.elements[r];r=i.parentId||i.containerId||null}return n.reverse(),n}function pc(t,e){return dc(t,e).slice(0,-1)}function hc(t,e){let n=[],o=new Set,r=(i,s)=>{if(!(!i||o.has(i)||!t.elements[i])&&(o.add(i),n.push({id:i,depth:s}),!!e.has(i)))for(let c of Vi(t,i))r(c,s+1)};for(let i of t.roots)r(i,0);return n}function Ui(t,e){let n=t.elements[e];if(n&&Array.isArray(n.childGroupIds))return Rd(t,n.childGroupIds.filter(r=>t.elements[r]));let o=[];for(let r of Object.values(t.elements)){if(!en(r))continue;(r.parentGroupIds||r.groups||[]).includes(e)&&o.push(r)}return o.sort(_d),o.map(r=>r.globalId)}function x0(t){let n=(Array.isArray(t.groups)?t.groups.filter(o=>t.elements[o]):Object.values(t.elements).filter(en).map(o=>o.globalId)).filter(o=>{let r=t.elements[o];return!(r.parentGroupIds||r.groups||[]).some(s=>Fi(t,s))});return Rd(t,n)}function w0(t,e){let n=[],o=new Set,r=e||null;for(;r&&t.elements[r]&&!o.has(r);){o.add(r),n.push(r);let i=t.elements[r];r=(i.parentGroupIds||i.groups||[]).find(c=>Fi(t,c))||null}return n.reverse(),n}function Ad(t,e){return w0(t,e).slice(0,-1)}function mc(t,e){let n=[],o=new Set,r=(i,s)=>{if(!(!i||o.has(i)||!t.elements[i])&&(o.add(i),n.push({id:i,depth:s}),!!e.has(i)))for(let c of Ui(t,i))r(c,s+1)};for(let i of x0(t))r(i,0);return n}function _d(t,e){let n=i=>{let s=i?.id||"";return s==="GRP-FURNITURE"?0:s==="GRP-ELECTRICAL"?1:10},o=n(t)-n(e);if(o)return o;let r=(t.order??0)-(e.order??0);return r||String(t.name||"").localeCompare(String(e.name||""))}function Rd(t,e){let n=[],o=new Set;for(let r of e)!r||o.has(r)||!t.elements[r]||(o.add(r),n.push(r));return n.sort((r,i)=>_d(t.elements[r],t.elements[i])),n}function kd(t){return Math.min(Math.max(0,t),4)*12}function Pd(t,e,n,o,r=44,i=4){if(o<=0)return{start:0,end:0};let s=t-n,c=Math.max(0,Math.floor(s/r)-i),l=Math.min(o,Math.ceil((s+e)/r)+i);return{start:c,end:Math.max(c,l)}}var Td=new WeakMap;function E0(t,e){let n=t.elements[e];if(n&&(Array.isArray(n.memberIds)||Array.isArray(n.childGroupIds)))return[...n.childGroupIds||[],...n.memberIds||[]].filter(i=>i&&t.elements[i]);let o=Td.get(t.elements);if(!o){o=new Map;for(let r of Object.values(t.elements))for(let i of r?.groups||[])o.has(i)||o.set(i,[]),o.get(i).push(r.globalId);Td.set(t.elements,o)}return o.get(e)||[]}function Yn(t,e){let n=[],o=[e],r=new Set;for(;o.length;){let i=o.pop();if(!(!i||r.has(i)||!t.elements[i])){r.add(i),n.push(i);for(let s of Vi(t,i))o.push(s);for(let s of E0(t,i))o.push(s)}}return n}function Cd(t,e){let n=null,o=null,r=new Set,i=t.elements[e]?.containerId||t.elements[e]?.parentId||null;for(;i&&t.elements[i]&&!r.has(i);){r.add(i);let s=t.elements[i];s.type==="IfcSpace"&&!o&&(o=s),s.type==="IfcBuildingStorey"&&!n&&(n=s),i=s.containerId||s.parentId||null}return{storey:n,space:o}}function Dd(t){if(!t)return[];let e=[];t.description&&e.push(String(t.description)),t.role&&e.push(`Role: ${t.role}`),t.objectType&&t.objectType!==t.role&&e.push(`Object type: ${t.objectType}`),t.predefinedType&&t.predefinedType!==t.role&&e.push(`Predefined type: ${t.predefinedType}`),t.tag&&e.push(`Tag: ${t.tag}`);for(let n of t.circuits||[])e.push(`Circuit: ${n}`);for(let n of t.cables||[])e.push(`Cable: ${n}`);for(let n of t.propertySets||[]){let o=Object.entries(n.properties||{}).filter(([r])=>r!=="id");if(o.length){e.push(String(n.name||"Pset"));for(let[r,i]of o)e.push(`${r}: ${Id(i)}`)}}return e}function Id(t){if(typeof t=="number"){if(!Number.isFinite(t))return"";let e=Math.round(t*1e3)/1e3;return String(e)}return typeof t=="boolean"?t?"true":"false":t==null?"":String(t)}function Ld(t,e){return t&&t===e?"frame":"pulse"}function Hd(t){return t?(t.dimensions||[]).filter(e=>e&&e.value!=null&&e.value!=="").map(e=>`${e.name}: ${Id(e.value)}`):[]}function Od(t,e={}){let n=new Set,o=i=>!!e.isLocked?.(i);function r(){return Object.keys(t.elements)}return{isHidden(i){let s=t.elements[i];if(en(s)){let c=Yn(t,i).filter(l=>l!==i&&!en(t.elements[l]));return c.length?c.every(l=>n.has(l)):n.has(i)}return n.has(i)},anyHidden(){return n.size>0},hiddenIds(){return[...n]},hide(i){for(let s of Yn(t,i))o(s)||(!en(t.elements[s])||s===i)&&n.add(s)},unhide(i){for(let s of Yn(t,i))n.delete(s)},hideOthers(i){let s=new Set(Yn(t,i));for(let c of r())s.has(c)||en(t.elements[c])||o(c)||n.add(c)},unhideOthers(i){let s=new Set(Yn(t,i));for(let c of r())s.has(c)||en(t.elements[c])||n.delete(c)},showAll(){n.clear()},restore(i){for(let s of i||[])t.elements[s]&&n.add(s)}}}function Nd(t){let e=document.getElementById("sheet-scroll");if(!e)return{reveal(){},open(){},inspect(){},refresh(){}};let n=document.createElement("div");for(n.id="sheet-main";e.firstChild;)n.append(e.firstChild);let o=document.createElement("button");o.type="button",o.className="ifc-entry",o.dataset.noSheetDrag="true";let r=document.createElement("span");r.dataset.i18n="ui.inspector",r.textContent=t.t("ui.inspector");let i=document.createElement("span");i.className="ifc-entry-chevron",i.setAttribute("aria-hidden","true"),i.textContent="\u203A",o.append(r,i),n.append(o);let s=document.createElement("div");s.id="sheet-inspector",s.hidden=!0,s.dataset.noSheetDrag="true";let c=document.createElement("div");c.className="ifc-toolbar";let l=document.createElement("button");l.type="button",l.className="ifc-back",l.dataset.noSheetDrag="true";let u=document.createElement("button");u.type="button",u.className="ifc-show-all",u.hidden=!0,u.dataset.noSheetDrag="true",c.append(l,u);let f=document.createElement("div");f.className="seg ifc-tabs",f.dataset.noSheetDrag="true";let p=document.createElement("button");p.type="button";let h=document.createElement("button");h.type="button",f.append(p,h);let m=document.createElement("div");m.className="ifc-crumbs",m.dataset.noSheetDrag="true";let y=document.createElement("div");y.className="ifc-tree";let g=document.createElement("div");g.className="ifc-panes";let E=document.createElement("div");E.className="ifc-panes-track";let x=le(),T=le();E.append(x.root,T.root),g.append(E),y.append(g);let A=document.createElement("div");A.className="ifc-info",A.hidden=!0;let v=document.createElement("div");v.className="ifc-head",v.append(c,f,m),s.append(v,y,A),e.append(n,s);let S=document.createElement("div");S.id="ifc-row-menu",S.hidden=!0,S.className="ifc-menu",document.body.append(S);let C=new Set,I=new Set,N="spatial",j=null,te=null,F=null,k=0,_=null,O=[],M=!1,H="",$={spatial:0,groups:0};function le(){let P=document.createElement("div");P.className="ifc-pane";let ne=document.createElement("div");ne.className="ifc-list";let Z=document.createElement("div");Z.className="ifc-list-spacer";let X=document.createElement("div");return X.className="ifc-list-window",ne.append(Z,X),P.append(ne),{root:P,list:ne,spacer:Z,windowEl:X}}function re(){s.hidden=!0,n.hidden=!1,q(),G()}function K(){n.hidden=!0,s.hidden=!1,Y(),requestAnimationFrame(()=>Y())}function V(){t.openSheet(),K(),e.scrollTop=0}o.addEventListener("click",()=>V()),l.addEventListener("click",()=>{if(_){de();return}re(),e.scrollTop=0}),u.addEventListener("click",()=>{t.visibility.showAll(),t.onVisibility(),Y()}),p.addEventListener("click",()=>me("spatial")),h.addEventListener("click",()=>me("groups"));function me(P,{animate:ne=!0,keepScroll:Z=!1}={}){if(P!=="spatial"&&P!=="groups"||N===P)return;_||($[N]=e.scrollTop),N=P;let X=ne&&!_;X||E.classList.add("is-instant"),_?E.classList.toggle("is-groups",N==="groups"):(Y(),Z||(e.scrollTop=$[P]||0),pe()),X||requestAnimationFrame(()=>E.classList.remove("is-instant"))}function we(P){let ne=t.index.elements[P];return ne&&(ne.name||ne.id||ne.type)||P}function ee(){return N==="groups"?te:j}function Ce(P){N==="groups"?te=P:j=P}function oe(){if(m.replaceChildren(),N!=="spatial"||_){m.hidden=!0;return}let P=j?dc(t.index,j):[];if(!P.length){m.hidden=!0;return}m.hidden=!1,P.forEach((ne,Z)=>{if(Z){let ce=document.createElement("span");ce.className="ifc-crumb-sep",ce.textContent="\u203A",m.append(ce)}let X=document.createElement("button");X.type="button",X.className="ifc-crumb",X.textContent=we(ne),X.addEventListener("click",()=>{j=ne;for(let ce of pc(t.index,ne))C.add(ce);Y(),Ee(ne)}),m.append(X)})}function Y(){let P=!!_||M;if(P){let ne=O.length?O[O.length-1]:null;l.textContent=ne?`\u2039 ${we(ne)}`:`\u2039 ${t.t("ui.inspector")}`}else l.textContent=`\u2039 ${t.t("ui.menu")}`;u.textContent=t.t("ui.showAll"),u.hidden=!t.visibility.anyHidden(),r.textContent=t.t("ui.inspector"),p.textContent=t.t("ui.spatial"),h.textContent=t.t("ui.groups"),p.classList.toggle("is-active",N==="spatial"),h.classList.toggle("is-active",N==="groups"),f.hidden=P,y.hidden=P,A.hidden=!P,E.classList.toggle("is-groups",N==="groups"),oe(),P?ue():pe()}function he(P){let ne=e.getBoundingClientRect();return P.getBoundingClientRect().top-ne.top+e.scrollTop}function fe(){let P=e.getBoundingClientRect();return v.getBoundingClientRect().bottom-P.top+6}function Ae(){return N==="groups"?T:x}function Se(){return N==="groups"?mc(t.index,I):hc(t.index,C)}function ge(P){return N==="groups"?Ui(t.index,P):Vi(t.index,P)}function xe(P,ne,Z){if(P.spacer.style.height=`${ne.length*44}px`,!Z){P.windowEl.replaceChildren();return}let X=Pd(e.scrollTop,e.clientHeight||320,he(P.list),ne.length,44);P.windowEl.replaceChildren(),P.windowEl.style.transform=`translateY(${X.start*44}px)`;for(let ce=X.start;ce<X.end;ce++)P.windowEl.append(ft(ne[ce]))}function pe(){let P=hc(t.index,C),ne=mc(t.index,I),Z=N==="groups"?ne:P;g.style.height=`${Z.length*44}px`,xe(x,P,N==="spatial"),xe(T,ne,N==="groups")}function ft(P){let ne=t.index.elements[P.id],Z=ge(P.id),X=document.createElement("div");if(X.className="ifc-row",X.dataset.id=P.id,X.style.paddingLeft=`${kd(P.depth)+8}px`,X.style.height=`${44}px`,(P.id===F||P.id===ee())&&X.classList.add("is-target"),t.visibility.isHidden(P.id)&&X.classList.add("is-hidden"),Z.length){let _e=document.createElement("button");_e.type="button",_e.className="ifc-disclosure";let be=(N==="groups"?I:C).has(P.id);_e.textContent=be?"\u25BE":"\u203A",_e.setAttribute("aria-expanded",be?"true":"false"),_e.setAttribute("aria-label",be?t.t("ui.collapse"):t.t("ui.expand")),_e.addEventListener("click",Ue=>{Ue.stopPropagation();let ot=N==="groups"?I:C;ot.has(P.id)?ot.delete(P.id):ot.add(P.id),Y()}),X.append(_e)}else{let _e=document.createElement("span");_e.className="ifc-disclosure-spacer",X.append(_e)}let ce=document.createElement("span");ce.className="ifc-row-text";let ve=document.createElement("span");ve.className="ifc-row-name",ve.textContent=we(P.id);let ze=document.createElement("span");if(ze.className="ifc-row-meta",ze.textContent=ne?.type||"",ce.append(ve,ze),X.append(ce),t.locks?.isLocked(P.id)){let _e=t.locks.isLockedSelf(P.id),be=document.createElement("button");be.type="button",be.className=`ifc-row-lock${_e?" is-on":" is-inherited"}`,be.textContent="\u{1F512}",be.disabled=!_e,be.setAttribute("aria-label",t.t(_e?"ui.unlock":"ui.lockedByGroup")),be.title=t.t(_e?"ui.unlock":"ui.lockedByGroup");let Ue=!1,ot=z=>{z.preventDefault(),z.stopPropagation(),!(!_e||Ue)&&(Ue=!0,t.locks?.toggle(P.id),Y())};be.addEventListener("touchend",ot),be.addEventListener("click",ot);for(let z of["pointerdown","touchstart"])be.addEventListener(z,ye=>ye.stopPropagation(),{passive:!0});X.classList.add("is-locked"),X.append(be)}return pt(X,P.id),X}let qe=0;function Ye(P){let ne=performance.now();if(ne-qe<40)return;qe=ne;let Z=Ld(ee(),P);Ce(P),t.onFrame(P,{move:Z==="frame"}),W(P),oe(),pe()}function Ve(P){return P instanceof Element&&!!P.closest(".ifc-disclosure")}function pt(P,ne){let Z=null,X=0,ce=()=>{X&&window.clearTimeout(X),X=0},ve=(be,Ue,ot)=>{Ve(ot)||(ce(),Z={x:be,y:Ue,moved:0,consumed:!1},X=window.setTimeout(()=>{X=0,!(!Z||Z.consumed||Oi({dt:500,dx:Z.moved,dy:0,released:!1})!=="longpress")&&(Z.consumed=!0,Le(ne,Z.x,Z.y))},500))},ze=(be,Ue)=>{if(!Z)return;let ot=Math.hypot(be-Z.x,Ue-Z.y);ot>Z.moved&&(Z.moved=ot),Z.moved>12&&ce()},_e=(be,Ue,ot)=>{ce();let z=Z;Z=null,!(!z||z.consumed||Ve(ot)||Math.max(z.moved,Math.hypot(be-z.x,Ue-z.y))>12)&&Ye(ne)};P.addEventListener("pointerdown",be=>{be.button!==void 0&&be.button!==0||ve(be.clientX,be.clientY,be.target)}),P.addEventListener("pointermove",be=>ze(be.clientX,be.clientY)),P.addEventListener("pointerup",be=>{be.pointerType!=="touch"&&_e(be.clientX,be.clientY,be.target)}),P.addEventListener("pointercancel",()=>ce()),P.addEventListener("touchend",be=>{let Ue=be.changedTouches[0];Ue&&_e(Ue.clientX,Ue.clientY,be.target)},{passive:!0})}function W(P){F=P,k&&window.clearTimeout(k),k=window.setTimeout(()=>{F===P&&(F=null),_||pe()},1600),_||pe()}function Ee(P){let Z=Se().findIndex(ce=>ce.id===P);if(Z<0)return;let X=he(Ae().list)+Z*44;e.scrollTop=Math.max(0,X-fe()),pe()}let Te=!1;function Le(P,ne,Z){S.replaceChildren(),S.hidden=!1,Te=!1,B("ui.info",()=>ie(P,{fromMenu:!0}));let X=t.visibility.isHidden(P);if(B(X?"ui.unhideThis":"ui.hideThis",()=>{X?t.visibility.unhide(P):t.visibility.hide(P),ht()}),B("ui.hideOthers",()=>{t.visibility.hideOthers(P),ht()}),B("ui.unhideOthers",()=>{t.visibility.unhideOthers(P),ht()}),t.locks&&(t.locks.isLockedSelf(P)||!t.locks.isLocked(P))){let ce=t.locks.isLockedSelf(P);B(ce?"ui.unlock":"ui.lock",()=>{t.locks?.toggle(P),q(),Y()})}Vt(S,ne,Z)}function ht(){t.onVisibility(),q(),Y()}function B(P,ne){let Z=document.createElement("button");Z.type="button",Z.className="ifc-menu-btn",Z.textContent=t.t(P);let X=!1,ce=ve=>{ve.preventDefault(),ve.stopPropagation(),!X&&(X=!0,ne())};Z.addEventListener("touchend",ce),Z.addEventListener("click",ce),S.append(Z)}function q(){S.hidden=!0,S.replaceChildren()}function G(){let P=!!_||M;_=null,O=[],M=!1,H="",A.replaceChildren(),P&&t.onLeaveInfo?.()}function de(){if(O.length){_=O.pop(),se(_,{switchTab:!0,openInfo:!1,animate:!0});let P=t.index.elements[_];t.onInspectElement?.(P||null),Y();return}G(),Y(),requestAnimationFrame(()=>{let P=ee();P&&Ee(P)})}function ie(P,ne={}){t.index.elements[P]&&(q(),M=!1,H="",ne.push&&_&&_!==P?O.push(_):ne.fromMenu&&(O=[]),_=P,se(P,{switchTab:!0,openInfo:!1,animate:!0}),t.openSheet(),K(),t.onInspectElement?.(t.index.elements[P]),Y())}function se(P,ne={}){if(!t.index.elements[P])return;let Z=Fi(t.index,P),X=Z?"groups":"spatial";if(ne.switchTab!==!1&&N!==X&&me(X,{animate:ne.animate!==!1,keepScroll:!0}),Z){for(let ce of Ad(t.index,P))I.add(ce);te=P}else{for(let ce of pc(t.index,P))C.add(ce);j=P}if(F=P,ne.openInfo){ie(P,{push:!0});return}_||(Y(),requestAnimationFrame(()=>Ee(P)))}function ue(){A.replaceChildren();let P=_?t.index.elements[_]:null;if(!P){$e(t.t("ui.noIfc"),H||"");return}let ne=document.createElement("button");ne.type="button",ne.className="ifc-info-swap";let Z=document.createElement("div");Z.className="ifc-kicker";let X=document.createElement("div");X.className="ifc-name";let ce=P.name||P.id||"",ve=P.globalId||"",ze=!1,_e=0,be=()=>{Z.hidden=!ze,Z.textContent=ze?t.t("ui.globalId"):"",X.textContent=ze?ve:ce,X.className=ze?"ifc-gid":"ifc-name",ne.setAttribute("aria-label",ze?ce:t.t("ui.globalId"))},Ue=It=>{It.preventDefault(),It.stopPropagation();let qt=performance.now();qt-_e<80||(_e=qt,ze=!ze,be())};be(),ne.append(Z,X),ne.addEventListener("touchend",Ue),ne.addEventListener("click",Ue);let ot=document.createElement("div");ot.className="ifc-info-title",ot.append(ne),A.append(ot),$e(t.t("ui.type"),P.type||"");let z=Cd(t.index,P.globalId);z.storey&&$e(t.t("ui.storey"),z.storey.name||z.storey.id),z.space&&$e(t.t("ui.space"),z.space.name||z.space.id);let ye=Hd(P);ye.length&&_t(t.t("ui.dimensions"),ye);let jt=Dd(P);jt.length&&_t(t.t("ui.note"),jt);let et=t.liveLines?.(P)||[];if(et.length&&_t(t.t("home.live"),et),P.type==="IfcSwitchingDevice"&&t.switchPanel){let It=document.createElement("div");It.className="bp-switch-host",A.append(It),t.switchPanel(It,P)}en(P)?(nt(t.t("ui.parentGroups"),P.parentGroupIds||P.groups||[]),nt(t.t("ui.childGroups"),P.childGroupIds||Ui(t.index,P.globalId)),nt(t.t("ui.childElements"),P.memberIds||[])):nt(t.t("ui.groups"),P.groups||[]);let _n=t.actionsFor?.(P)||[];Pe(_n),Pe(Q(P.globalId))}function Q(P){if(!P||!t.index.elements[P])return[];let ne=t.visibility.isHidden(P);return[{id:"frame",labelKey:"ui.frame",run:()=>t.onFrame(P,{move:!0})},{id:"hide",labelKey:ne?"ui.unhideThis":"ui.hideThis",run:()=>{ne?t.visibility.unhide(P):t.visibility.hide(P)}},{id:"hideOthers",labelKey:"ui.hideOthers",run:()=>t.visibility.hideOthers(P)},{id:"unhideOthers",labelKey:"ui.unhideOthers",run:()=>t.visibility.unhideOthers(P)}]}function Pe(P){if(!P.length)return;let ne=document.createElement("div");ne.className="ifc-actions";for(let Z of P){let X=document.createElement("button");if(X.type="button",X.className="ifc-action",X.textContent=Z.label||t.t(Z.labelKey),Z.holdable&&Z.onHoldStart&&Z.onHoldEnd){let ce=!1,ve=_e=>{_e.preventDefault(),_e.stopPropagation(),!ce&&(ce=!0,Z.onHoldStart())},ze=_e=>{_e.preventDefault(),_e.stopPropagation(),ce&&(ce=!1,Z.onHoldEnd(),t.onVisibility(),Y())};X.addEventListener("pointerdown",ve),X.addEventListener("pointerup",ze),X.addEventListener("pointercancel",ze),X.addEventListener("pointerleave",ze)}else X.addEventListener("click",ce=>{ce.preventDefault(),ce.stopPropagation(),Z.run(),t.onVisibility(),Y()});ne.append(X)}A.append(ne)}function $e(P,ne){let Z=document.createElement("div");Z.className="ifc-line";let X=document.createElement("div");X.className="ifc-kicker",X.textContent=P;let ce=document.createElement("div");ce.className="ifc-value",ce.textContent=ne,Z.append(X,ce),A.append(Z)}function _t(P,ne){let Z=document.createElement("div");Z.className="ifc-line";let X=document.createElement("div");X.className="ifc-kicker",X.textContent=P;let ce=document.createElement("div");ce.className="ifc-note",ce.textContent=ne.join(`
`),Z.append(X,ce),A.append(Z)}function nt(P,ne){let Z=(ne||[]).filter(ve=>t.index.elements[ve]);if(!Z.length)return;let X=document.createElement("div");X.className="ifc-info-section";let ce=document.createElement("div");ce.className="ifc-kicker",ce.textContent=P,X.append(ce);for(let ve of Z){let ze=document.createElement("button");ze.type="button",ze.className="ifc-info-link";let _e=document.createElement("span");_e.className="ifc-row-name",_e.textContent=we(ve);let be=document.createElement("span");be.className="ifc-row-meta",be.textContent=t.index.elements[ve]?.type||"",ze.append(_e,be),ze.addEventListener("click",Ue=>{Ue.preventDefault(),Ue.stopPropagation(),se(ve,{switchTab:!0,openInfo:!0,animate:!0})}),X.append(ze)}A.append(X)}function Vt(P,ne,Z){P.hidden=!1,P.style.left="0px",P.style.top="0px";let X=P.getBoundingClientRect(),ce=8,ve=Math.max(ce,window.innerWidth-X.width-ce),ze=Math.min(Math.max(ce,ne),ve),_e=Z+8;_e+X.height>window.innerHeight-ce&&(_e=Math.max(ce,Z-X.height-8)),P.style.left=`${ze}px`,P.style.top=`${_e}px`}function mt(P,ne={}){q();let Z=P?.globalId;Z&&t.index.elements[Z]?(M=!1,H="",O=[],_=Z,se(Z,{switchTab:!0,openInfo:!1,animate:!1}),t.onFrame?.(Z,{move:!1}),t.onInspectElement?.(t.index.elements[Z])):(_=null,O=[],M=!0,H=ne.partName||"",t.onLeaveInfo?.()),t.openSheet(),K(),Y()}function Ie(P){t.index.elements[P]&&(G(),t.openSheet(),K(),se(P,{switchTab:!0,openInfo:!1,animate:!1}))}e.addEventListener("scroll",()=>{!s.hidden&&!_&&!M&&pe()},{passive:!0});let Ut=P=>P instanceof Node?!(!S.hidden&&S.contains(P)):!0;return document.addEventListener("pointerup",()=>{S.hidden||(Te=!0)},!0),document.addEventListener("pointerdown",P=>{let ne=P.target;!S.hidden&&Te&&Ut(ne)&&q()},!0),{open:V,refresh:Y,inspect:mt,reveal:Ie,isInspectorOpen:()=>!s.hidden}}var wc=.3,Vd=1.5,v0=.5,gc=new Je,M0=new D,$i=new D,yc=new D,Wi=new D,Gi=new D,Vo=new D,ji=new D,bc=new lt,Bd=new lt,qi=new lt,zd=new lt,xc=new fr,T0=new D(0,1,0),Fd=new Lo;function S0(t,e,n=wc,o=Vd){let r=Number.isFinite(e)&&e>0?e:0,i=Number.isFinite(t)&&t>0?t:null;return i!=null&&i>=n?i:i!=null?Math.max(o,n):r>=n?r:Math.max(o,n)}function A0(t,e,n=wc,o=Vd){return Number.isFinite(t)&&t>.001?t:e>=n?null:Math.max(o,n)}function _0(t,e,n=wc,o=v0){return Number.isFinite(t)&&t>0?!(e>0)||e<n?!0:t<e*o:!1}function R0(t,e,n,o=1){let r=2*Math.PI*o/Math.max(1,n);return{theta:-t*r,phi:-e*r}}function k0(t,e,n,o,r){if(!o&&!r||(Gi.copy(t.position).sub(n),Gi.lengthSq()<1e-12))return!1;Vo.copy(t.up),Vo.lengthSq()<1e-12?Vo.set(0,1,0):Vo.normalize(),zd.setFromUnitVectors(Vo,T0),Wi.copy(Gi).applyQuaternion(zd),xc.setFromVector3(Wi);let i=1e-6;return r=Math.min(Math.PI-i,Math.max(i,xc.phi+r))-xc.phi,bc.setFromAxisAngle(Vo,o),ji.set(1,0,0).applyQuaternion(t.quaternion).applyQuaternion(bc),ji.lengthSq()<1e-12?!1:(ji.normalize(),Bd.setFromAxisAngle(ji,r),qi.copy(Bd).multiply(bc),Wi.copy(Gi).applyQuaternion(qi),t.position.copy(n).add(Wi),e.sub(n).applyQuaternion(qi).add(n),t.quaternion.premultiply(qi),!0)}function P0(t,e,n){return!(n>0)||(t.getWorldDirection($i),yc.copy(t.position).addScaledVector($i,n),yc.distanceToSquared(e)<1e-12)?!1:(e.copy(yc),!0)}function C0(t,e){let n=t.material,o=Array.isArray(n)?n:[n];for(let r of o){let i=r&&r.clippingPlanes;if(i){for(let s of i)if(s.distanceToPoint(e)<-1e-4)return!1}}return!0}function D0(t,e,n,o,r){if(!e||!n||e.isOrthographicCamera)return null;let i=t.getBoundingClientRect(),s=i.width||t.clientWidth||1,c=i.height||t.clientHeight||1;gc.x=(o-i.left)/s*2-1,gc.y=-((r-i.top)/c)*2+1,n.updateWorldMatrix(!0,!0),Fd.setFromCamera(gc,e);let l=Fd.intersectObject(n,!0);e.getWorldDirection($i);for(let u of l){let f=u.object;if(!f.visible||di(f))continue;let p=f.userData;if(p&&(p.isEdgeOverlay||p.isSectionCap||p.isPeeledEdgeBatch)||!C0(f,u.point))continue;let h=u.distance;if(!(h>1e-4))continue;let m=M0.copy(u.point).sub(e.position).dot($i);if(m>1e-4)return{point:u.point.clone(),slant:h,depth:m}}return null}function I0(t){let{canvas:e,controls:n}=t,o=t.isBlocked||(()=>!1),r=new Map,i=null;function s(){return n.enabled!==!1&&!o()}function c(){let v=t.getCamera();return!!(v&&v.isPerspectiveCamera)}function l(v,S){return D0(e,t.getCamera(),t.getRoot(),v,S)}function u(v){let S=t.getCamera();!S||!c()||v==null||P0(S,n.target,v)}function f(v,S){let C=t.getCamera();if(!C||!c())return;let I=l(v,S),N=C.position.distanceTo(n.target);u(S0(I?I.slant:null,N))}function p(v,S){let C=t.getCamera();if(!C||!c())return;let I=l(v,S),N=C.position.distanceTo(n.target);u(A0(I?I.depth:null,N))}function h(){i=null,n.enableRotate=!0}function m(v){if(r.set(v.pointerId,{x:v.clientX,y:v.clientY}),!s()){h(),n.zoomToCursor=!1;return}if(!c()){h(),n.zoomToCursor=!1;return}if(r.size>=2){h(),n.zoomToCursor=!0;let te=y(v);f(te.x,te.y);return}let S=v.pointerType==="touch",C=v.button??0;if(!S&&C===2){h(),p(v.clientX,v.clientY);return}if(!S&&C===1){h(),f(v.clientX,v.clientY);return}if(!S&&C!==0)return;if(!S&&(v.shiftKey||v.ctrlKey||v.metaKey)){h(),p(v.clientX,v.clientY);return}let I=t.getCamera(),N=l(v.clientX,v.clientY),j=I?I.position.distanceTo(n.target):0;if(!N||!_0(N.slant,j)){h();return}n.enableRotate=!1,i={id:v.pointerId,x:v.clientX,y:v.clientY,lastX:v.clientX,lastY:v.clientY,point:N.point.clone(),dragging:!1},n.dispatchEvent({type:"start"})}function y(v){let S=v.clientX,C=v.clientY,I=1;for(let[N,j]of r)N!==v.pointerId&&(S+=j.x,C+=j.y,I+=1);return{x:S/I,y:C/I}}function g(v){let S=r.get(v.pointerId);if(S&&(S.x=v.clientX,S.y=v.clientY),!i||v.pointerId!==i.id||r.size!==1||!s())return;let C=t.getCamera();if(!C)return;let I=v.clientX-i.lastX,N=v.clientY-i.lastY;if(!i.dragging){if(Math.hypot(v.clientX-i.x,v.clientY-i.y)<=Bi)return;i.dragging=!0}if(!I&&!N)return;let j=R0(I,N,e.clientHeight||1,n.rotateSpeed);k0(C,n.target,i.point,j.theta,j.phi),C.lookAt(n.target),i.lastX=v.clientX,i.lastY=v.clientY}function E(v){r.delete(v.pointerId),i&&i.id===v.pointerId&&h(),r.size<2&&(n.zoomToCursor=!1),r.size===0&&(n.enableRotate=!0)}function x(v){E(v)}function T(v){if(!s()||!c()){n.zoomToCursor=!1;return}if(n.state!==-1||i&&i.dragging){n.zoomToCursor=!1;return}n.zoomToCursor=!0,f(v.clientX,v.clientY)}function A(){r.size<2&&(n.zoomToCursor=!1)}return{onPointerDown:m,onPointerMove:g,onPointerUp:E,onPointerCancel:x,onWheel:T,onWheelDone:A}}function Ud(t){let e=I0(t),n={capture:!0};return t.canvas.addEventListener("pointerdown",e.onPointerDown,n),t.canvas.addEventListener("pointermove",e.onPointerMove,n),t.canvas.addEventListener("pointerup",e.onPointerUp,n),t.canvas.addEventListener("pointercancel",e.onPointerCancel,n),t.canvas.addEventListener("wheel",e.onWheel,n),t.canvas.addEventListener("wheel",e.onWheelDone),e}function Wd(t,e){let n=new Set,o=new Set,r=new Map;return t.traverse(i=>{let s=i;if(!s.isMesh)return;let l=(Array.isArray(s.material)?s.material:[s.material]).map(u=>{let f=String(u?.name||"").trim();if(!f)return u;r.has(f)||r.set(f,e(f));let p=r.get(f);return p?(n.add(f),p):(o.add(f),u)});s.material=Array.isArray(s.material)?l:l[0]}),{swapped:[...n],kept:[...o]}}function Gd(t,e){let n=null,o=0;for(let r of t){let i=Iu(r.selector,e);i>o&&(n=r,o=i)}return n}function jd(t){let e=[];for(let[n,o]of(Array.isArray(t)?t:[]).entries()){let r=o||{},i=[],s=Du(r.selector,i,`asset slot ${n}`);if(!s||!r.url){console.warn(`Realistic: asset slot ${n} ignored`,i.join("; ")||"missing url");continue}e.push({selector:s,url:String(r.url),fit:r.fit==="none"?"none":"contain"})}return e}function qd(t,e,n){let o=e[0].parent;if(!o)return null;let r=new Ke;for(let y of e)r.expandByObject(y);let i=r.getSize(new D);t.updateMatrixWorld(!0);let s=new Ke().setFromObject(t),c=s.getSize(new D),l=1;n==="contain"&&(l=Math.min(i.x/Math.max(c.x,1e-6),i.y/Math.max(c.y,1e-6),i.z/Math.max(c.z,1e-6)));let u=new Fe;u.name="bpAssetSlot",u.userData.bpAsset=!0,t.scale.multiplyScalar(l);let f=s.getCenter(new D).multiplyScalar(l);t.position.set(-f.x,-s.min.y*l,-f.z),u.add(t);let p=new D((r.min.x+r.max.x)/2,r.min.y,(r.min.z+r.max.z)/2);o.updateMatrixWorld(!0),u.position.copy(o.worldToLocal(p));let h=new lt,m=new D;return o.matrixWorld.decompose(new D,h,m),u.quaternion.copy(h).invert(),u.scale.set(1/m.x,1/m.y,1/m.z),u.traverse(y=>{y.isMesh&&(y.castShadow=!0,y.receiveShadow=!0,y.raycast=()=>{},y.userData.bpHitProxy=!0)}),o.add(u),u}var $d={glazing:{color:"#dfe9ec",roughness:.05,metalness:0,transmission:.9},screen:{color:"#e6eef0",roughness:.05,metalness:0,transmission:.9},default:{color:"#d9d5ce",roughness:.8,metalness:0}},L0="floor-pu-living";function H0(){try{let t=new URLSearchParams(location.search).get("quality");if(t==="low"||t==="high")return t}catch{}try{let t=typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches,e=typeof navigator<"u"&&navigator.userAgent||"";if(t||/iPhone|iPad|iPod|Android/i.test(e))return"low"}catch{}return"high"}function O0(t){return t==="low"?{maxTexture:1024,anisotropy:4,shadowMap:1024,transmission:!1,transmissionScale:.5}:{maxTexture:2048,anisotropy:8,shadowMap:2048,transmission:!0,transmissionScale:1}}function Kd(t,e,n=!1){let o=t.geometry,r=o.getAttribute("position");if(!r)return null;o.getAttribute("normal")||o.computeVertexNormals();let i=o.getAttribute("normal"),s=new vt().multiplyMatrices(e,t.matrixWorld),c=new oi().getNormalMatrix(s),l=new D,u=new D,f=new Float32Array(r.count*2),p=new D(1,1,1);if(n){let h=new Ke;for(let m=0;m<r.count;m++)h.expandByPoint(l.fromBufferAttribute(r,m).applyMatrix4(s));h.getSize(p)}for(let h=0;h<r.count;h++){l.fromBufferAttribute(r,h).applyMatrix4(s),u.fromBufferAttribute(i,h).applyMatrix3(c);let m=Math.abs(u.x),y=Math.abs(u.y),g=Math.abs(u.z),E,x,T,A;if(y>=m&&y>=g?(E=l.x,x=u.y>=0?-l.z:l.z,T=p.x,A=p.z):m>=g?(E=u.x>=0?-l.z:l.z,x=l.y,T=p.z,A=p.y):(E=u.z>=0?l.x:-l.x,x=l.y,T=p.x,A=p.y),n&&T>A*1.001){let v=E;E=-x,x=v}f[h*2]=E,f[h*2+1]=x}return new yt(f,2)}function N0(t,e){let n=t.image,o=n?.width||0,r=n?.height||0;if(!o||!r||Math.max(o,r)<=e)return;let i=e/Math.max(o,r),s=document.createElement("canvas");s.width=Math.max(1,Math.round(o*i)),s.height=Math.max(1,Math.round(r*i)),s.getContext("2d")?.drawImage(n,0,0,s.width,s.height),t.image=s}function B0(t){let e=new li,n=Math.min(t.renderer.capabilities.getMaxAnisotropy?.()||1,t.budget.anisotropy),o=new Map,r=new Map,i=new Set,s=new Set,c=new Set;function l(g){o.clear();for(let E of g)o.set(E.id,E)}function u(g){if(i.has(g.id))return;i.add(g.id);let E=["color","normal","roughness","ao"];for(let x of E){let T=g.maps[x];if(!T)continue;let A=Ou(T,t.catalogueUrl);e.load(A,v=>{N0(v,t.budget.maxTexture),v.colorSpace=x==="color"?Nt:Vl,v.wrapS=xn,v.wrapT=xn,v.anisotropy=n,v.repeat.set(1/g.tileSize[0],1/g.tileSize[1]),v.rotation=Ln.degToRad(g.rotationDeg||0),v.userData.bpShared=!0,v.needsUpdate=!0,r.has(g.id)||r.set(g.id,{}),r.get(g.id)[x]=v;for(let S of c)S.userData.bpCatalogueId===g.id&&f(S,g);t.onTexture?.(g.id)},void 0,()=>{s.add(`${g.id}:${x} (${A})`),console.warn(`Realistic: texture ${A} for ${g.id} did not load; using base_color`)})}}function f(g,E){let x=r.get(E.id);if(!x)return;let T=g,A=!1;x.color&&T.map!==x.color&&(T.map=x.color,T.userData.bpLightBase==null&&T.color.set(16777215),A=!0),x.normal&&T.normalMap!==x.normal&&(T.normalMap=x.normal,T.normalScale.set(E.normalScale,E.normalScale),A=!0),x.roughness&&T.roughnessMap!==x.roughness&&(T.roughnessMap=x.roughness,T.roughness=1,A=!0),x.ao&&T.aoMap!==x.ao&&(T.aoMap=x.ao,T.aoMapIntensity=1,A=!0),A&&(T.needsUpdate=!0)}function p(g,E){let T=g.transmission>0||g.clearcoat>0||g.sheen>0||g.ior!=null?new bt:new Ht;T.color.set(g.baseColor),T.roughness=g.roughness,T.metalness=g.metalness,T instanceof bt&&(g.transmission>0&&E.transmission&&(T.transmission=g.transmission,T.thickness=g.thickness??.004),g.ior!=null&&(T.ior=g.ior),T.clearcoat=g.clearcoat,T.clearcoatRoughness=g.clearcoatRoughness,g.sheen>0&&(T.sheen=g.sheen,T.sheenRoughness=g.sheenRoughness,T.sheenColor.set(g.sheenColor||g.baseColor))),T.userData.bpCatalogueId=g.id,T.userData.bpRealistic=!0;let A=g.opacity;return g.transmission>0&&!E.transmission&&(A=Math.min(A,Math.max(.12,1-g.transmission*.85))),T.userData.presetOpacity=A,u(g),f(T,g),c.add(T),T}function h(g,E){let x=o.get(g);return x?p(x,E):null}function m(g){c.delete(g)}function y(g){let E=o.get(g.userData.bpCatalogueId);E&&f(g,E)}return{setEntries:l,create:p,bind:y,materialFor:h,release:m,entry:g=>o.get(g),failedTextures:()=>[...s]}}function z0(t){let{scene:e,renderer:n,budget:o}=t,r=new lo(16774373,2);r.name="RealisticSun",r.castShadow=!0,r.shadow.mapSize.set(o.shadowMap,o.shadowMap),r.shadow.radius=3,r.shadow.blurSamples=12,r.shadow.bias=-4e-4,r.shadow.normalBias=.02,r.visible=!1;let i=new iu(14674162,9076594,.3);i.name="RealisticSky",i.visible=!1,e.add(r,r.target,i);let s=new Ge(new Hn(1,1),new Ht({color:11051931,roughness:.95,metalness:0}));s.name="RealisticStageFloor",s.rotation.x=-Math.PI/2,s.receiveShadow=!0,s.visible=!1,s.raycast=()=>{},s.userData.bpHitProxy=!0,s.userData.bpStage=!0,e.add(s);let c=new Map(t.baseLights.map(h=>[h,h.intensity])),l=e.environmentIntensity??1,u=!1;function f(h){if(h.isEmpty())return;let m=h.getSize(new D),y=h.getCenter(new D),g=Math.max(m.x,m.y,m.z)*.5+.5,E=new D(-.55,1,.65).normalize();r.position.copy(y).addScaledVector(E,g*2.5),r.target.position.copy(y),r.target.updateMatrixWorld();let x=r.shadow.camera;x.left=-g,x.right=g,x.top=g,x.bottom=-g,x.near=.1,x.far=g*5,x.updateProjectionMatrix();let T=h.min.y<=0&&h.max.y>=0?0:h.min.y;s.position.set(y.x,T-.002,y.z),s.scale.set(Math.max(m.x,4)*3,Math.max(m.z,4)*3,1),n.shadowMap.needsUpdate=!0}function p(h){u=h,r.visible=h,i.visible=h,s.visible=h;for(let[m,y]of c)m.intensity=h?y*(m.isAmbientLight?0:.25):y;e.environmentIntensity=h?.5:l,n.shadowMap.enabled=h,n.shadowMap.type=Rl,n.shadowMap.autoUpdate=!1,n.shadowMap.needsUpdate=!0,n.transmissionResolutionScale=o.transmissionScale}return{fit:f,setEnabled:p,markDirty(){u&&(n.shadowMap.needsUpdate=!0)},get enabled(){return u},floor:s,sun:r}}function Xd(t){let e=H0(),n=O0(e),o={transmission:n.transmission},r=B0({renderer:t.renderer,budget:n,catalogueUrl:t.catalogueUrl||"",onTexture:()=>t.onChange()}),i=z0({scene:t.scene,renderer:t.renderer,budget:n,baseLights:t.baseLights}),s=null,c=[],l=[],u=[],f=new Map,p=new Set,h=jd(t.assetSlots||[]),m=new Mt({visible:!1});m.userData.bpAssetHidden=!0;let y=new Map,g=new Map,E=new Set;function x(M){return y.has(M)||y.set(M,new On().loadAsync(M).then(H=>H.scene).catch(H=>(console.warn(`Realistic: asset ${M} did not load; keeping generated geometry`,H),null))),y.get(M)}function T(M){let H=r.materialFor(M,o);return H&&wr(H,null,0),H}function A(M,H,$){if(g.has(M)){g.get(M).visible=$.some(le=>le.visible);return}x(H.url).then(le=>{if(!le||g.has(M)||!i.enabled){if(!le)for(let V of $)E.delete(V);le||t.onChange();return}let re=le.clone(!0);Wd(re,T);let K=qd(re,$,H.fit);K&&g.set(M,K),i.markDirty(),t.onChange()})}function v(){return s||(s=(t.catalogueText?Promise.resolve(t.catalogueText):t.catalogueUrl?fetch(t.catalogueUrl).then(H=>H.ok?H.text():""):Promise.resolve("")).catch(()=>"").then(async H=>{if(!H)return u.push(`no catalogue at ${t.catalogueUrl}; every surface uses its fallback colour`),[];let{parseCatalogue:$}=await import("./chunks/catalogueYaml-GRG46MN7.js"),le=$(H);l=le.errors,u=le.warnings;for(let re of l)console.warn(`Realistic catalogue: ${re}`);return c=le.entries,r.setEntries(c),c}),s)}function S(M){let H=f.get(M);return H||(H={part:M.userData.bpPart||"part",element:M.userData.bpElementKey||null},f.set(M,H)),H}function C(M,H,$,le){if(p.has(M)&&M.geometry.userData.bpWorldUvAlign===le)return;let re=M.geometry,K=$.get(re)||re.userData.bpWorldUvOwner;if(K&&K!==M&&(re=re.clone(),M.geometry=re,delete re.userData.bpWorldUv),$.set(re,M),re.userData.bpWorldUvOwner=M,!re.userData.bpWorldUv||re.userData.bpWorldUvAlign!==le){let V=Kd(M,H,le);if(!V)return;"bpModelUv"in re.userData||(re.userData.bpModelUv=re.getAttribute("uv")||null),re.userData.bpWorldUv=V,re.userData.bpWorldUvAlign=le}re.setAttribute("uv",re.userData.bpWorldUv),p.add(M)}function I(){for(let M of p){let H=M.geometry;H.userData.bpModelUv?H.setAttribute("uv",H.userData.bpModelUv):H.deleteAttribute("uv")}p.clear()}function N(M){let H=$d[M]||$d.default;return{id:`uncatalogued:${M}`,name:`${M} (not in catalogue)`,description:"",selectors:[],baseColor:H.color,roughness:H.roughness,metalness:H.metalness,transmission:H.transmission||0,opacity:1,ior:H.transmission?1.5:null,thickness:null,clearcoat:0,clearcoatRoughness:.1,sheen:0,sheenColor:null,sheenRoughness:.8,normalScale:1,maps:{},tileSize:[1,1],rotationDeg:0,directional:!1,status:"assumed",source:"",notes:"",pending:""}}function j(M,H,$={}){i.enabled||i.setEnabled(!0);let le=$.clippingPlanes??null,re=$.edgeMode??"transparent";H.updateMatrixWorld(!0);let K=H.matrixWorld.clone().invert(),V=new Map,me=new Map;for(let[ee,Ce]of M){let oe=oc[ee]??0,Y=new Map;for(let Se of Ce){let ge=Se;if(!ge.isMesh)continue;let xe=S(ge),pe=h.length?Gd(h,xe):null;if(pe&&xe.element){E.add(ge);let Ye=`${xe.part}__${xe.element}`;me.set(Ye,{slot:pe,meshes:[...me.get(Ye)?.meshes||[],ge]})}let ft=Lu(c,xe),qe=ft?ft.entry:N(ee);Y.has(qe.id)||Y.set(qe.id,{entry:qe,meshes:[]}),Y.get(qe.id).meshes.push(ge),C(ge,K,V,qe.directional),ge.castShadow=!0,ge.receiveShadow=!0}let he=new Set,fe=1,Ae=$.opacityByLabel;Ae&&Ae.has(ee)&&(fe=Number(Ae.get(ee))||0);for(let{entry:Se,meshes:ge}of Y.values()){let xe=r.create(Se,o);wr(xe,le,oe);for(let pe of ge){let ft=Array.isArray(pe.material)?pe.material:[pe.material];for(let qe of ft)qe&&he.add(qe);pe.material=xe,pe.userData.opaqueRenderOrder=oe,pe.renderOrder=oe}fn(ge,fe,{edgeMode:re});for(let pe of ge)E.has(pe)&&(pe.material=m)}he.delete(m);for(let Se of he)r.release(Se);Hi(he)}for(let ee of g.values())ee.visible=!1;for(let[ee,{slot:Ce,meshes:oe}]of me)A(ee,Ce,oe);let we=new Ke().setFromObject(H);i.fit(we),k(K)}function te(){for(let M of E)for(let H of M.children)(H.userData?.isEdgeOverlay||H.userData?.isSectionCap)&&(H.visible=!1)}let F=null;function k(M){let H=i.floor,$=r.entry(L0);if(!$)return;let le={entry:$};H.updateMatrixWorld(!0),H.geometry.setAttribute("uv",Kd(H,M)),F?.userData.bpCatalogueId!==le.entry.id&&(F&&(r.release(F),Hi([F])),F=r.create(le.entry,o),wr(F,null,0),H.material=F)}function _(M){I();for(let H of g.values())H.visible=!1;for(let H of M.values())for(let $ of H)$.castShadow=!1,$.receiveShadow=!1;i.setEnabled(!1)}function O(M){let H=[];for(let le of M.values())for(let re of le)re.isMesh&&H.push(S(re));let $=Hu(c,H);return{tier:e,budget:n,entries:c.length,errors:l,warnings:u,unused:$.unused,unresolved:[...new Set($.unresolved.map(le=>`${le.part}${le.element?`/${le.element}`:""}`))],ties:$.ties.map(le=>({mesh:`${le.info.part}/${le.info.element}`,ids:le.ids})),failedTextures:r.failedTextures()}}return{load:v,apply:j,afterRefresh:te,leave:_,stage:i,registry:r,report:O,tier:e,budget:n,caps:o}}var F0=5e-5;function Xi(t){return!!(t&&t.userData&&t.userData.isSectionCap)}function Ec(t){return t?Array.isArray(t)?t[0]||null:t:null}function Yd(t,e){let n;return t.isMeshPhysicalMaterial?n=new bt:t.isMeshStandardMaterial?n=new Ht:n=new Mt,t.color&&n.color&&n.color.copy(t.color),t.map&&"map"in n&&(n.map=t.map),typeof t.roughness=="number"&&"roughness"in n&&(n.roughness=t.roughness),typeof t.metalness=="number"&&"metalness"in n&&(n.metalness=t.metalness),typeof t.clearcoat=="number"&&"clearcoat"in n&&(n.clearcoat=t.clearcoat,n.clearcoatRoughness=t.clearcoatRoughness??.3),typeof t.envMapIntensity=="number"&&"envMapIntensity"in n&&(n.envMapIntensity=t.envMapIntensity),n.opacity=typeof t.opacity=="number"?t.opacity:1,n.transparent=!!t.transparent,n.depthWrite=t.depthWrite!==!1,n.depthTest=t.depthTest!==!1,n.side=Et,n.forceSinglePass=!!t.forceSinglePass,n.toneMapped=t.toneMapped!==!1,n.polygonOffset=!!t.polygonOffset,n.polygonOffsetFactor=t.polygonOffsetFactor||0,n.polygonOffsetUnits=t.polygonOffsetUnits||0,n.clippingPlanes=e,n.clipIntersection=!1,rc(n,t.userData?.layerDepthBias||0),br(n),n.needsUpdate=!0,n}function Ki(t){t.parent?.remove(t),t.geometry?.dispose?.();let e=t.material,n=Array.isArray(e)?e:[e];for(let o of n)o&&(o.map=null),o?.dispose?.()}function V0(t){let e="";for(let n of t)e+=`${n.normal.x.toFixed(5)},${n.normal.y.toFixed(5)},${n.normal.z.toFixed(5)},${n.constant.toFixed(5)};`;return e}function U0(t,e){if(!t)return null;for(let n of t.children)if(n.userData?.isSectionCap&&n.userData.capLabel===e)return n;return null}function Qd(t,e){let n=new Set;for(let o of t){let r=o.parent;if(!r||n.has(r))continue;n.add(r);let i=U0(r,e);if(i)return i}return null}function Zd(t,e,n){t.visible=!0;for(let o of t.children){if(!o.isMesh)continue;let r=Ec(o.material);r&&(e.color&&r.color&&r.color.copy(e.color),r.opacity=typeof e.opacity=="number"?e.opacity:1,r.transparent=!!e.transparent,r.depthWrite=e.depthWrite!==!1,r.depthTest=e.depthTest!==!1,r.forceSinglePass=!!e.forceSinglePass,r.side=Et,r.needsUpdate=!0,o.visible=!0,o.renderOrder=n)}}function W0(t,e,n,o){let r=e.filter(m=>m?.isMesh&&m.visible&&!Xi(m)&&m.geometry),i=Qd(e,t);if(!r.length||!n.length){i&&Ki(i);return}let s=r[0],c=s.parent;if(!c)return;i&&i.parent!==c&&Ki(i);let l=i&&i.parent===c?i:new Fe;for(let m of[...l.children])Ki(m);l.parent||(l.name=`${t}__caps`,l.userData.isSectionCap=!0,l.userData.capLabel=t,c.add(l));let u=Ec(s.material);if(!u)return;c.updateWorldMatrix(!0,!0);let f=new vt().copy(c.matrixWorld).invert(),p=typeof s.userData.opaqueRenderOrder=="number"?s.userData.opaqueRenderOrder:s.renderOrder||0,h=n.map(()=>[]);for(let m of r){m.updateWorldMatrix(!0,!1);let y=Ci(n,m.matrixWorld),g=td(m.geometry,y);for(let E=0;E<n.length;E++){let x=g[E]||[];for(let[T,A]of x)h[E].push([T.clone().applyMatrix4(m.matrixWorld),A.clone().applyMatrix4(m.matrixWorld)])}}for(let m=0;m<n.length;m++){let y=nd(h[m],n[m],p*F0);if(y.length<9)continue;for(let T=0;T<y.length;T+=3){let A=new D(y[T],y[T+1],y[T+2]).applyMatrix4(f);y[T]=A.x,y[T+1]=A.y,y[T+2]=A.z}let g=new zt;g.setAttribute("position",new yt(y,3)),g.computeVertexNormals();let E=n.filter((T,A)=>A!==m),x=new Ge(g,Yd(u,E));x.name=`${t}__cap${m}`,x.userData.isSectionCap=!0,x.userData.capPlaneIndex=m,x.userData.capLabel=t,x.renderOrder=s.renderOrder,x.raycast=()=>{},l.add(x)}l.userData.bpCapSig=o,l.userData.bpCapMatUuid=u.uuid,l.visible=l.children.length>0}function Zi(t,e){let n=e||[],o=V0(n);for(let[r,i]of t){let s=(i||[]).filter(f=>f&&!Xi(f)&&!f.userData?.bpModelReplaced);if(!s.length)continue;let c=s.filter(f=>f.visible),l=Qd(s,r);if(!n.length||!c.length){l&&Ki(l);continue}let u=Ec(c[0].material);if(l&&l.userData.bpCapSig===o&&u&&l.userData.bpCapMatUuid===u.uuid&&l.children.length){Zd(l,u,c[0].renderOrder||0);continue}if(l&&l.userData.bpCapSig===o&&u&&l.children.length){for(let f of l.children){if(!f.isMesh)continue;let p=f.material,h=f.userData.capPlaneIndex,m=typeof h=="number"?n.filter((g,E)=>E!==h):n;f.material=Yd(u,m);let y=Array.isArray(p)?p:[p];for(let g of y)g&&(g.map=null),g?.dispose?.()}l.userData.bpCapMatUuid=u.uuid,Zd(l,u,c[0].renderOrder||0);continue}W0(r,s,n,o)}}var vc="scene";function Jd(){try{return(new URLSearchParams(location.search).get(vc)||"").trim()}catch{return""}}function Mc(t){try{let e=new URL(location.href),n=t!=null?String(t).trim():"";n?e.searchParams.set(vc,n):e.searchParams.delete(vc);let o=`${e.pathname}${e.search}${e.hash}`,r=`${location.pathname}${location.search}${location.hash}`;o!==r&&history.replaceState(null,"",o)}catch{}}var pn="cables";function ep(t){let e=Array.isArray(t)?t:[],n=!1,o=r=>r.map(i=>{if(!i||typeof i!="object")return i;let s=o(i.children||[]);return i.id==="electrical"&&!n?(n=!0,{...i,children:[...s,pn]}):{...i,children:s}});return o(e)}var Tc=!0;function Ar(t,e,n){return e().then(n).catch(o=>console.error(`Viewer feature "${t}" did not load:`,o))}var G0="blueprints.visibility.";var j0=new Set([1,2]),_r="ifc:";function Ac(t){return`${G0}${String(t||"").trim()}`}function Sc(t){return Array.isArray(t)?[...new Set(t.filter(e=>typeof e=="string"&&e))]:[]}function tp(t){let e=t&&typeof t=="object"?t:{},n={};if(e.opacity&&typeof e.opacity=="object")for(let[r,i]of Object.entries(e.opacity)){let s=Number(i);r&&Number.isFinite(s)&&(n[r]=Math.max(0,Math.min(1,s)))}let o={};if(e.groupSlider&&typeof e.groupSlider=="object")for(let[r,i]of Object.entries(e.groupSlider)){let s=Number(i);r&&Number.isFinite(s)&&(o[r]=Math.max(0,Math.min(1,s)))}return{v:2,opacity:n,groupSlider:o,detached:Sc(e.detached),locks:Array.isArray(e.locks)?Sc(e.locks):null,ifcHidden:Sc(e.ifcHidden)}}function np(t,e){if(!t||!e)return null;try{let n=t.getItem(Ac(e));if(!n)return null;let o=JSON.parse(n);return!o||typeof o!="object"||!j0.has(o.v)?null:{...tp(o),fromVersion:o.v}}catch{return null}}function op(t,e,n){if(!t||!e)return!1;try{return t.setItem(Ac(e),JSON.stringify(tp(n))),!0}catch{return!1}}function rp(t,e){if(!(!t||!e))try{t.removeItem(Ac(e))}catch{}}function Yi(t){let e=[],n=o=>{for(let r of o||[])!r||r.type!=="group"||(r.locked&&e.push(r.id),n(r.children))};return n(t),e}function Qi(t,e){let n=new Set(e),o=new Map,r=(i,s)=>{for(let c of i||[]){if(!c)continue;let l=n.has(c.id);l?o.set(c.id,"self"):s&&o.set(c.id,"inherited"),c.type==="group"&&r(c.children,s||l)}};return r(t,!1),o}function ip(t,e){let n=Qi(t,e),o=new Set,r=i=>{for(let s of i||[])s&&(s.type==="group"?r(s.children):n.has(s.id)&&o.add(s.id))};return r(t),o}function sp(t,e,n){if(!n||!n.size)return!1;let o=new Set,r=[e];for(;r.length;){let i=r.pop();if(!i||o.has(i))continue;if(o.add(i),n.has(i))return!0;let s=t?.elements?.[i];if(s){s.parentId&&r.push(s.parentId),s.containerId&&r.push(s.containerId);for(let c of s.groups||[])r.push(c);for(let c of s.parentGroupIds||[])r.push(c)}}return!1}function ap(t,e){try{let n=new URLSearchParams(t||"").get(e);if(n==="1")return!0;if(n==="0")return!1}catch{}return null}var q0=.8,$0=.4,cp=.01,K0=1e-9;function _c(t){let e=Array.isArray(t?.slide)?t.slide.map(Number):[];return e.length===3&&e.some(n=>Math.abs(n)>K0)}function Rc(t){return t?t.operable===!1?!1:Array.isArray(t.panels)&&t.panels.some(_c):!0}function X0(t,e){let n=Array.isArray(t?.panels)?t.panels:[],o=-1,r=1/0;return n.forEach((i,s)=>{if(!Array.isArray(i.min)||!Array.isArray(i.max))return;let c=!0,l=0;for(let u=0;u<3;u++){let f=Number(i.min[u])-cp,p=Number(i.max[u])+cp;(e[u]<f||e[u]>p)&&(c=!1);let h=(Number(i.min[u])+Number(i.max[u]))/2;l+=(e[u]-h)**2}c&&l<r&&(o=s,r=l)}),o}var lp=new Ke,Rr=new D;function Z0(t){let e=t.geometry;return e&&!e.boundingBox&&e.computeBoundingBox?.(),t.updateWorldMatrix?.(!0,!1),e?.boundingBox?(lp.copy(e.boundingBox).applyMatrix4(t.matrixWorld),lp.getCenter(Rr)):t.getWorldPosition(Rr),[Rr.x,Rr.y,Rr.z]}function up(t=[]){let e=new Map;for(let m of Array.isArray(t)?t:[])m&&m.id&&e.set(String(m.id),m);let n=new Map;function o(m){let y=0;for(let E of m){let x=E.geometry;x&&!x.boundingBox&&x.computeBoundingBox?.(),x?.boundingBox&&(y=Math.max(y,x.boundingBox.max.x-x.boundingBox.min.x))}let g=(y||$0)*q0;return{record:null,moving:m.map(E=>({mesh:E,slideLocal:new D(g,0,0),panel:0})),fixed:new Set,panelOf:new Map(m.map(E=>[E,0]))}}function r(m,y){let g=[],E=new Set,x=new Map;for(let T of y){let A=Z0(T),v=X0(m,A),S=v>=0?m.panels[v]:null;if(x.set(T,v),!S||!_c(S)){E.add(T);continue}let C=S.slide.map(Number),I=T.parent,N=new D(C[0],C[1],C[2]);if(I){I.updateWorldMatrix(!0,!1);let j=I.worldToLocal(new D(A[0],A[1],A[2]));N=I.worldToLocal(new D(A[0]+C[0],A[1]+C[1],A[2]+C[2])).sub(j)}g.push({mesh:T,slideLocal:N,panel:v})}return{record:m,moving:g,fixed:E,panelOf:x}}function i(m,y){let g=n.get(m);if(g)return g;let E=e.get(String(m))||null,x=E?r(E,y):o(y);for(let{mesh:T}of x.moving)T.userData.bpSlideOrigin||(T.userData.bpSlideOrigin=T.position.clone());return g={...x,goal:0,anim:null,shown:0},n.set(m,g),g}function s(m){return e.get(String(m))||null}function c(m){return Rc(s(m))}function l(m,y){if(!c(m))return[];let g=i(m,y),E=new Set(g.moving.map(x=>x.mesh));return y.filter(x=>E.has(x))}function u(m,y,g){let E=new Set(l(m,y));if(!E.size)return!1;if(!g)return!0;for(let x=g;x;x=x.parent)if(E.has(x))return!0;return!1}function f(m,y,g,E){if(!c(m))return!1;let x=i(m,y);if(!x.moving.length)return!1;let T=dn(x,E);return x.goal=g?1:0,x.anim={from:T,to:x.goal,t0:E},x.shown=null,!0}function p(m){let g=s(m)?.panels?.find(_c);return g?g.slide.map(Number):null}function h(m){let y=!1;for(let g of n.values()){if(!g.anim&&g.shown===g.goal)continue;let E=dn(g,m);for(let{mesh:x,slideLocal:T}of g.moving)x.position.copy(x.userData.bpSlideOrigin).addScaledVector(T,E);g.shown=g.anim?null:g.goal,y=!0}return y}return{slide:f,step:h,slides:n,isOperable:c,operableMeshes:l,acceptsHit:u,slideOf:p,recordOf:s}}function px(t,e,n={}){let o,r,i,s,c,l,u,f,p,h,m,y,g,E,x,T,A,v,S,C,I,N,j,te,F,k,_,O,M,H,$,le,re,K,V,me,we,ee,Ce,oe,Y,he,fe,Ae,Se,ge,xe,pe,ft,qe,Ye,Ve,pt,W,Ee,Te,Le,ht,B,q,G,de,ie,se,ue,Q,Pe,$e,_t,nt,Vt,mt,Ie,Ut,P,ne,Z,X,ce,ve,ze,_e,be,Ue,ot,z,ye,jt,et,_n,It,qt,tn,Rn,hn,kn,kc,Ji,es,Wt,ts,kr,Pr,Cr,Uo,bo,Pc,Dr,Ir,mn,$t,ns,wt,os,Rt,rs,gn,is,ss,tt,as,nn,Lt,at,zn,Be,Lr,cs,Hr,Or,xo,ls,Wo,Pn,us,fs,gt,yn,dt,ds,Qe,Me,Kt,ct,Go,on,Cc,Qn,Xt,Dc,jo,dp,pp,hp,Nr,qo,He,rn,Zt,Cn,sn,Fn,ps,We,Vn,hs,Un,Ic,Br,zr,Jn,eo;me=Array.isArray(n.scenes)?n.scenes:[],as=Array.isArray(n.partGroups)?n.partGroups:[],Ae=Array.isArray(n.doors)?n.doors:[],zr=Array.isArray(n.windows)?n.windows:[],N=Array.isArray(n.blinds)?n.blinds:[],ve=Sd(n.ifc),ce=gu(Object.values(ve.elements||{}).map(a=>a?.id)),gn=new Map,et=()=>{},jt=String(n.scene!=null?n.scene:Jd()).trim(),Cu(),Xs(document),zn=[],ct=null,Go=1842206,_n=!0,$t=qf(),xe=Tf(),Be=new Map,at=new Map,nn=new Map,Vt=Array.isArray(n.cables?.routes)&&n.cables.routes.length>0,Fn=null;try{Fn=typeof localStorage<"u"?localStorage:null}catch{Fn=null}if(Zt=String(n.modelId||"").trim(),Kt=Zt?np(Fn,Zt):null,Ji=(a,d=!1,w=!1)=>{let b=ap(typeof location<"u"?location.search:"",a);if(b!=null)return b;let R=w&&Kt?.fromVersion===1?void 0:Kt?.opacity?.[a];return R==null?d:R>.001},Vt){let a=Ji(pn);at.set(pn,a?1:0),nn.set(pn,1)}Wt=new Map,es=[];for(let a of Array.isArray(n.lazyLayers)?n.lazyLayers:[]){let d=String(a?.id||"").trim(),w=String(a?.url||"").trim();if(!d||!w||d===pn||Wt.has(d))continue;Wt.set(d,{url:w,state:"idle",promise:null});let b=Ji(d,Tc,!0);at.set(d,b?1:0),nn.set(d,1),b&&es.push(d)}ts=0,It=a=>a===pn||Wt.has(a),kc=a=>Wt.has(a)&&Tc?1:0,_t=new Map,oe=new Set,kr=new Map,$e=new Map,Pr=new Map,Ye=new Set,Lt=Kt?.locks?new Set(Kt.locks):null,mn=new Set,ze=new Set,Ir=new Map,re=null;function mp(){let a=window.devicePixelRatio||1,d=typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches,w=Math.min(window.screen?.width||1e4,window.screen?.height||1e4);return Math.min(a,d&&w<=500?1.5:2)}function Lc(a){let d=Number(a);qo=Number.isFinite(d)&&d>0?d:1,eo.scale.set(1,qo,1)}function gp(){return dt||(dt=Xd({renderer:Qe,scene:ct,baseLights:[A,qt,pt],catalogueUrl:n.materialsUrl||null,catalogueText:n.materialsText||null,assetSlots:Array.isArray(n.fixtureAssets)?n.fixtureAssets:[],onChange:()=>{Me?.traverse(a=>{if(!a.isMesh)return;let d=Array.isArray(a.material)?a.material:[a.material];for(let w of d)w?.userData?.bpOwned&&w.userData.bpCatalogueId&&dt?.registry.bind(w)}),He=!0}}),dt)}function Hc(a){if(!a.isMesh)return;let d=mu(a);d.element&&(d.element=ce.get(d.element)||d.element),a.userData.bpPart=d.part,a.userData.bpElementKey=d.element,d.element&&(gn.has(d.element)||gn.set(d.element,[]),gn.get(d.element).push(a));let w=d.part;if(Be.has(w)||Be.set(w,[]),Be.get(w).push(a),a.material){let b=Array.isArray(a.material)?a.material:[a.material];for(let R of b)"side"in R&&(R.side=Et)}}function yp(a){let d=a;for(;d&&!Pt(d.name||"").element;)d=d.parent;return d||a}function Oc(a){let d=Wt.get(a);return d?(d.promise||(d.state="loading",d.promise=new On().loadAsync(d.url).then(w=>{if(!Me)throw new Error("model not loaded");let b=w.scene;Ua(b,{isPrimitive:Wa(w)}),eo.add(b),b.updateMatrixWorld(!0);let R=[];b.traverse(L=>{Pt(L.name||"").element&&!Pt(L.parent?.name||"").element&&R.push(L)});for(let L of R){let U=Pt(L.name||"").element,J=ce.get(U)||U,ae=(gn.get(J)||[]).find(Ze=>Ze.userData.bpPart!==a),Re=ae?yp(ae):Me,Xe=ae?ae.userData.bpDoor:null,rt=Xe?.kind==="drawer"?Xe.pivot:null,Oe=rt?rt.position.clone():null;rt&&(rt.position.set(0,0,0),rt.updateMatrixWorld(!0)),Re.attach(L),rt&&Oe&&(rt.position.copy(Oe),rt.updateMatrixWorld(!0)),L.traverse(Ze=>{Xe&&(Ze.userData.bpDoor=Xe),Hc(Ze)})}eo.remove(b),Be.has(a)||Be.set(a,[]),d.state="loaded",ts+=1,_o(),Wr(),Ot(),We?.markColliderStale(),dt?.stage.markDirty(),He=!0}).catch(w=>{d.state="failed",d.promise=null,console.warn(`Layer ${a} did not load:`,w)})),d.promise):Promise.resolve()}function bp(a){let d=Pt(a.name||"").element;if(!d)return!1;let w=ce.get(d)||d,b=zr.find(R=>String(R?.id??"")===w);return!!b&&Rc(b)}function Ot(){Me&&(te.setFromObject(Me),te.getSize(on),te.getCenter(le))}function Wn(){let a=Math.max(1,t.clientWidth),d=Math.max(1,t.clientHeight);return a/d}function wo(a,d){let w=a*Math.PI/180;return 2*Math.atan(Math.tan(w/2)/Math.max(d,1e-6))}function Fr(){let a=Wn();Pn.aspect=a,Pn.fov=wo(nt,a)*180/Math.PI,Pn.updateProjectionMatrix()}function Nc(a,d){let w=Wn(),b=Math.max(a,1e-6)*Math.tan(d/2),R=b*w;tt.left=-R,tt.right=R,tt.top=b,tt.bottom=-b,tt.updateProjectionMatrix()}function xp(){let a=Wn(),w=Math.max(tt.top,1e-6)*a;tt.left=-w,tt.right=w,tt.updateProjectionMatrix()}function Bc(a,d){let w=Wn(),b=Math.max(a,1e-6),L=Math.max(d,1e-6),U=L*w;U<b&&(U=b,L=U/Math.max(w,1e-6)),rn=1,tt.left=-U,tt.right=U,tt.top=L,tt.bottom=-L,tt.updateProjectionMatrix(),$o()}function zc(a){let d=Math.max(a,1e-4),w=g.copy(M.position).sub(V.target);w.lengthSq()<1e-12?w.set(0,0,1):w.normalize(),M.position.copy(V.target).addScaledVector(w,d)}function ms(a){a!==M&&(a.position.copy(M.position),a.quaternion.copy(M.quaternion),a.up.copy(M.up),a.near=M.near,a.far=M.far,M=a,V.object=M,V.update())}function wp(){let a=Math.abs(G)>.05||Math.abs(ie)>.05||Math.abs(Q-1)>.001?Q:1;return rn*a}function $o(){M.zoom=wp(),M.updateProjectionMatrix()}function Ep(){if(Xt||Qn||!M.isOrthographicCamera)return;let a=Math.abs(G)>.05||Math.abs(ie)>.05||Math.abs(Q-1)>.001?Q:1;rn=Math.max(M.zoom/Math.max(a,1e-6),1e-6)}function gs(){if(gt==="ortho")return;hn=nt;let a=M.position.distanceTo(V.target),d=wo(nt,Wn());Nc(a,d),rn=1,bn(()=>{Xt=!0,ms(tt),gt="ortho",$o(),Xt=!1}),to()}function Ko(a){if(gt!=="ortho")return;let d=ys(a??hn),w=Math.max(tt.top,1e-6)/Math.max(rn,1e-6),b=wo(d,Wn()),R=w/Math.max(Math.tan(b/2),1e-8);nt=d,hn=d,rn=1,bn(()=>{Xt=!0,ms(Pn),gt="perspective",Fr(),zc(R),$o(),an(),V.update(),Xt=!1}),to()}function Vr(a,d={}){let w=ys(a);if(gt==="ortho"){Ko(w);return}let b=Wn(),R=wo(nt,b),L=wo(w,b),U=M.position.distanceTo(V.target);nt=w,hn=w,bn(()=>{if(Fr(),d.reframe!==!1){let J=Math.tan(R/2)/Math.max(Math.tan(L/2),1e-8);zc(U*J),an(),V.update()}$o()}),to()}function Fc(){gt==="ortho"?Ko(hn):gs()}function ys(a){return Math.min(i,Math.max(s,a))}function Vc(){return gt==="ortho"?l:nt}function vp(a){return a>i?"ISO":`${Math.round(a)}\xB0`}function to(){Ee&&(Ee.value=Vc()),Te&&(Te.textContent=gt==="ortho"?"ISO":`${Math.round(nt)}\xB0`),Ee?.refresh()}function Uc(a){if(a>i){gt!=="ortho"?gs():to();return}let d=ys(a);gt==="ortho"?Ko(d):Vr(d,{reframe:!0})}function Wc(){let a=document.getElementById("fov");if(!a)return;a.replaceChildren();let d=document.createElement("div");d.className="fov-row";let w=document.createElement("span");w.className="fov-label",w.textContent=De("ui.fov"),Te=document.createElement("span"),Te.className="fov-value",Te.textContent=`${Math.round(nt)}\xB0`,Ee=vr({min:s,max:l,step:1,value:Vc(),ariaLabel:"Field of view",formatAriaValue:vp,onInput:U=>Uc(U),onChange:U=>Uc(U),onTap:()=>Fc()}),Ee.el.classList.add("fov-range");let b=document.createElement("div");b.className="fov-detent",b.setAttribute("aria-hidden","true");let R=(i-s)/(l-s);b.style.left=`${R*100}%`,Ee.el.querySelector(".coop-range-track")?.append(b),d.append(w,Ee.el,Te),a.append(d),to()}function bs(){let a=document.getElementById("walk-height");if(!a)return;a.replaceChildren();let d=document.createElement("div");d.className="fov-row";let w=document.createElement("span");w.className="fov-label",w.textContent=De("ui.personHeight");let b=document.createElement("span");b.className="fov-value";let R=We?We.heightCm:Ys(Number.NaN);b.textContent=`${R} cm`;let L=J=>{let ae=We?We.setHeight(J):Ys(J);Un&&Un.value!==ae&&(Un.value=ae),b.textContent=`${ae} cm`};Un=vr({min:gi,max:Zs,step:1,value:R,ariaLabel:De("ui.personHeight"),formatAriaValue:J=>`${Math.round(J)} cm`,onInput:L,onChange:L}),Un.el.classList.add("fov-range");let U=Un.el.querySelector(".coop-range-track");for(let J of Nu){let ae=document.createElement("div");ae.className="fov-detent",ae.setAttribute("aria-hidden","true"),ae.style.left=`${(J-gi)/(Zs-gi)*100}%`,U?.append(ae)}d.append(w,Un.el,b),a.append(d)}function an(){let a=Math.max(on.x,on.y,on.z,.01),d=M.position.distanceTo(V.target),w=Math.round(Math.min(Math.max(d/200,a/5e3,.001),d/10)*1e4)/1e4,b=Math.round(Math.max(d+a*4,a*8,10)*1e4)/1e4;M.near===w&&M.far===b||(M.near=w,M.far=b,M.updateProjectionMatrix())}function bn(a){Qn=!0;try{a()}finally{requestAnimationFrame(()=>{Qn=!1})}}function xs(){Me&&(bn(()=>{Ot(),V.target.copy(le);let d=Math.max(on.x,on.y,on.z,1)*1.85;M.position.set(le.x+d*.75,le.y+d*.55,le.z+d*.75),an(),V.update()}),jr(),Eo())}function Gc(a){if(Me){if(We?.active&&We.exit({keepCamera:!0}),T=null,v.clear(),Lc(1),Pp(),To(),So(),Pn.up.set(0,1,0),tt.up.set(0,1,0),M.up.set(0,1,0),a==="iso"){xs();return}bn(()=>{Ot();let d=Math.max(on.x,on.y,on.z,1),w=d*1.85,b=le;a==="front"?M.position.set(b.x,b.y,b.z+w):a==="top"?M.position.set(b.x,b.y+w,b.z+d*.01):a==="side"&&M.position.set(b.x-w,b.y,b.z),V.target.copy(b),an(),V.update()}),jr(),Eo()}}function Mp(){return Ot(),{min:[te.min.x,te.min.y,te.min.z],max:[te.max.x,te.max.y,te.max.z]}}function jc(){return{v:1,mode:We?.active?"walk":"orbit",position:[M.position.x,M.position.y,M.position.z],target:[V.target.x,V.target.y,V.target.z],heightCm:We?.heightCm}}function Xo(){_&&clearTimeout(_),_=0,!(!Zt||k||!$||!Me)&&mf(Fn,Zt,jc())}function Eo(){!Zt||k||!$||(_&&clearTimeout(_),_=setTimeout(Xo,300))}function Tp(){if(!Zt||!Me)return;let a=hf(Fn,Zt,Mp());if(a){k=!0;try{if(bn(()=>{M.position.set(a.position[0],a.position[1],a.position[2]),V.target.set(a.target[0],a.target[1],a.target[2]),M.lookAt(V.target),an(),V.update()}),a.mode==="walk"&&!We)Wo=a;else if(a.mode==="walk"&&We){a.heightCm!=null&&We.setHeight(a.heightCm);let d=Qs(We.heightCm),w=[a.position[0],a.position[1]-d,a.position[2]],b=Js(M);We.enter({pose:{feet:w,yaw:b.yaw,pitch:b.pitch},lock:!1})}}finally{k=!1}}}function Sp(a){let d=Math.min(1,Math.max(0,a));return d<.5?4*d*d*d:1-(-2*d+2)**3/2}function Ap(a){let d=a.getSize(y),w=Math.max(d.x,d.y,d.z,.2),b=a.getCenter(new D),R=M.position.clone().sub(V.target);R.lengthSq()<1e-8?R.set(.75,.55,.75):R.normalize();let L;if(M.isOrthographicCamera)L=Math.max(M.position.distanceTo(V.target),w*1.4);else{let U=(M.fov||45)*Math.PI/180;L=Math.max(w*.62/Math.max(Math.tan(U/2),.001),w*1.25)}return{center:b,position:b.clone().addScaledVector(R,L),span:w}}function qc(a){F={t0:performance.now(),fromPos:M.position.clone(),toPos:a.position,fromTarget:V.target.clone(),toTarget:a.center,span:a.span},He=!0}function _p(a){if(!F)return;let d=Math.min(1,(a-F.t0)/o),w=Sp(d);M.position.lerpVectors(F.fromPos,F.toPos,w),V.target.lerpVectors(F.fromTarget,F.toTarget,w),M.isOrthographicCamera&&Bc(F.span*.62,F.span*.62),Qn=!0,V.update(),Ot(),an(),He=!0,d>=1&&(F=null,requestAnimationFrame(()=>{Qn=!1}),Eo())}function Zo(a){if(!Me||!a)return;We?.active&&We.exit({keepCamera:!0}),T=a,Lc(a.verticalExaggeration);let d=qo;if(a.opacityDefault!=null||a.opacity&&typeof a.opacity=="object"){let L=a.opacityDefault!=null?Number(a.opacityDefault):1,U=a.opacity&&typeof a.opacity=="object"?a.opacity:{},J=Uf(U,zn);for(let ae of Be.keys()){if(Wt.has(ae))continue;let Re=Object.prototype.hasOwnProperty.call(J,ae)?J[ae]:L;Yo(ae,Re,{skipUi:!0,skipClip:!0})}Ot(),Qo()}if(Object.prototype.hasOwnProperty.call(a,"cuts")){let L=Array.isArray(a.cuts)?a.cuts:[];ee.length=0;for(let U of L){let J=U?.normal;if(!Array.isArray(J)||J.length<3)continue;let ae=new D(Number(J[0])||0,Number(J[1])||0,Number(J[2])||0);if(ae.lengthSq()<1e-12)continue;ae.normalize();let Re=null,Xe=Math.min(1,Math.max(0,Number(U.t)||0));if(Array.isArray(U.anchor)&&U.anchor.length>=3){Re=Ba(U.anchor),Re.y*=d;let{near:rt,far:Oe}=dl(ae),Ze=Re.dot(ae);Xe=Math.min(1,Math.max(0,(Ze-rt)/Math.max(Oe-rt,1e-6)))}ee.push({id:is++,normal:ae,t:Xe,anchor:Re,locked:!0,label:ul(ae)})}H=!1,tr(),Mo(),oo(),re?.refreshPartialHeight()}a.projection==="ortho"?gt!=="ortho"?gs():to():a.hFovDeg!=null&&Number.isFinite(Number(a.hFovDeg))&&Vr(Number(a.hFovDeg),{reframe:!1});let b=a.camera;b&&Array.isArray(b.target)&&Array.isArray(b.position)&&bn(()=>{Xt=!0;let L=new D(0,1,0);Array.isArray(b.up)&&b.up.length>=3&&(L.set(Number(b.up[0])||0,Number(b.up[1])||0,Number(b.up[2])||0),L.lengthSq()<1e-12?L.set(0,1,0):L.normalize()),Pn.up.copy(L),tt.up.copy(L),M.up.copy(L),V.target.set(Number(b.target[0])||0,(Number(b.target[1])||0)*d,Number(b.target[2])||0),M.position.set(Number(b.position[0])||0,(Number(b.position[1])||0)*d,Number(b.position[2])||0),M.lookAt(V.target),gt==="ortho"&&Array.isArray(b.orthoFit)&&b.orthoFit.length>=2&&Bc(Number(b.orthoFit[0])||.1,(Number(b.orthoFit[1])||.1)*d),Ot(),an(),V.update(),Xt=!1}),jr(),Eo();let R=a.edges;(R==="none"||R==="transparent"||R==="opaque")&&(xe=R,no()),v.setSpec(a),To(),So()}function Rp(a){let d=String(a||"").trim();if(!d)return null;for(let w of me)if(String(w?.id||"").trim()===d)return w;return null}function ws(){let a=x;a&&a.startsWith("scene:")?Mc(a.slice(6)):Mc(null)}function $c(){return document.querySelectorAll("#cams button, #scenes button")}function Kc(){x!=null&&(x=null,$c().forEach(a=>{a.classList.remove("is-active")}),ws())}function kp(){let a=document.getElementById("scenes");if(!a){let d=document.getElementById("cams");a=document.createElement("div"),a.id="scenes",a.className="scene-list",d?.insertAdjacentElement("afterend",a)}return a}function Xc(){let a=document.getElementById("cams");if(!a)return;a.replaceChildren();let d=kp();d.replaceChildren();function w(b,R,L,U){let J=document.createElement("button");J.type="button",J.dataset.preset=R,J.textContent=L,R===x&&J.classList.add("is-active"),J.addEventListener("click",()=>{x=R,$c().forEach(ae=>{ae.classList.toggle("is-active",ae.dataset.preset===R)}),U(),ws()}),b.append(J)}for(let[b,R]of[["iso","ui.iso"],["front","ui.front"],["side","ui.side"],["top","ui.top"]])w(a,b,De(R),()=>Gc(b));for(let b of me){let R=String(b?.id||"").trim();if(!R)continue;let L=De(`scene.${R}`);w(d,`scene:${R}`,L,()=>Zo(b))}d.hidden=d.childElementCount===0}function Pp(){for(let a of Be.keys())Wt.has(a)||mn.has(a)||(at.set(a,1),nn.set(a,1),fn(Be.get(a)||[],1,{edgeMode:xe}));vo(),Ot(),Qo()}function Yo(a,d,w={}){if(!w.force&&mn.has(a))return;let b=Math.max(0,Math.min(1,Number(d)||0));at.set(a,b),b>0&&nn.set(a,b),w.detach&&oe.add(a),b>0&&Wt.get(a)?.state==="idle"&&Oc(a),fn(Be.get(a)||[],b,{edgeMode:xe}),vo(),!w.skipClip&&(Ot(),w.skipUi||Qo())}function Cp(a,d,w){let b=Math.max(0,Math.min(1,Number(d)||0));w&&_t.set(w,b);for(let R of a)oe.has(R)||mn.has(R)||(at.set(R,b),b>0&&nn.set(R,b),fn(Be.get(R)||[],b,{edgeMode:xe}));vo(),Ot(),Qo()}function Dp(a,d,w){if(mn.has(a))return;oe.delete(a);let b=w.filter(L=>!oe.has(L)),R=Ur(d,b);at.set(a,R),R>0&&nn.set(a,R),fn(Be.get(a)||[],R,{edgeMode:xe}),vo(),Ot(),Qo()}function Ip(a){if(!a.length)return 1;let d=at.get(a[0])??1;for(let w=1;w<a.length;w++){let b=at.get(a[w])??1;if(Math.abs(b-d)>1e-4)return NaN}return d}function Ur(a,d){let w=d.filter(R=>!oe.has(R)),b=Ip(w.length?w:d);return Number.isNaN(b)?_t.get(a)??1:b}function Qo(){for(let[a,d]of kr)d.value=(at.get(a)??1)*100;for(let[a,d]of $e){let w=(d.el.dataset.leaves||"").split(",").map(b=>b.trim()).filter(Boolean);d.value=Ur(a,w)*100}for(let[a,d]of Pr){let w=oe.has(a);d.hidden=!w,d.setAttribute("aria-hidden",w?"false":"true")}}function Zc(){let a=new Je;return Qe.getDrawingBufferSize(a),{x:a.x,y:a.y}}function no(){if(Be.size){if(xe===ho){kf(Me);return}Df(Be,!0,{clippingPlanes:Dn(),resolution:Zc(),edgeMode:xe})}}function Wr(){if(!Be.size)return;let a=++ns;if($t===go){let d=gp();d.load().then(()=>{a!==ns||$t!==go||!Me||(d.apply(Be,Me,{clippingPlanes:Dn(),opacityByLabel:at,edgeMode:xe}),Yc())});return}dt?.stage.enabled&&dt.leave(Be),Gf(Be,$t,{isDark:_n,clippingPlanes:Dn(),opacityByLabel:at,edgeMode:xe}),Yc()}function Yc(){$t===go?(Qe.toneMapping=ei,Qe.toneMappingExposure=1):$t===xr?(Qe.toneMapping=ei,Qe.toneMappingExposure=1.05):(Qe.toneMapping=Dl,Qe.toneMappingExposure=1),W.sync($t,Dn()),no(),Zi(Be,Dn()),$t===go&&dt?.afterRefresh(),Qp(),He=!0}function Qc(){let a=document.getElementById("mats");if(a){a.replaceChildren();for(let[d,w]of[[Ii,"ui.solid"],[xr,"ui.shaded"],[go,"ui.realistic"]]){let b=document.createElement("button");b.type="button",b.dataset.mode=d,b.textContent=De(w),d===$t&&b.classList.add("is-active"),b.addEventListener("click",()=>{$t=d,$f(d),a.querySelectorAll("button").forEach(R=>{R.classList.toggle("is-active",R.dataset.mode===d)}),Wr()}),a.append(b)}}}function Jc(){let a=document.getElementById("edges");if(a){a.replaceChildren();for(let[d,w]of[[ho,"ui.edgesNone"],[mo,"ui.edgesTransparent"],[yr,"ui.edgesOpaque"]]){let b=document.createElement("button");b.type="button",b.dataset.edgeMode=d,b.textContent=De(w),d===xe&&b.classList.add("is-active"),b.addEventListener("click",()=>{xe=d,Ka(d),a.querySelectorAll("button").forEach(R=>{R.classList.toggle("is-active",R.dataset.edgeMode===d)}),no(),ll()}),a.append(b)}}}function el(a,d,w,b){let R=document.createElement("div");R.className="part-opacity-wrap";let L,U=()=>{if(L.value/100>0)b(0);else{let ae=w();b(ae>0?ae:1)}};return L=vr({min:0,max:100,step:1,value:Math.round(d),ariaLabel:a,formatAriaValue:J=>`${Math.round(J)}%`,thumbScrubOnly:!0,onInput:J=>b(J/100),onChange:J=>b(J/100),onTap:U}),L.el.classList.add("part-opacity"),R.append(L.el),{wrap:R,range:L}}function tl(){let a=document.getElementById("parts");if(!a)return;a.style.removeProperty("--part-name-col");let d=0;for(let w of a.querySelectorAll(".part-name")){if(w.closest(".part-children")?.hidden)continue;let R=w.style.width;w.style.width="max-content",d=Math.max(d,Math.ceil(w.getBoundingClientRect().width)),w.style.width=R}d>0&&a.style.setProperty("--part-name-col",`${d}px`)}function nl(a,d,w,b=null){if(a.type==="leaf"){let Ne=document.createElement("div");Ne.className="part-row part-leaf",Ne.style.setProperty("--part-depth",String(w)),Ne.dataset.leaf=a.id;let Xr=document.createElement("span");Xr.className="part-disclosure-spacer",Xr.setAttribute("aria-hidden","true");let Zr=document.createElement("span");Zr.className="part-name",Zr.textContent=a.label;let{wrap:Sl,range:Al}=el(`${a.label} opacity`,(at.get(a.id)??1)*100,()=>nn.get(a.id)??1,Yr=>{mn.has(a.id)||Yo(a.id,Yr,{detach:!!b})});Al.el.dataset.leaf=a.id,kr.set(a.id,Al);let cn=null;if(b){cn=document.createElement("button"),cn.type="button",cn.className="part-sync",cn.textContent=De("ui.sync"),cn.setAttribute("aria-label",`${De("ui.sync")} ${a.label}`);let Yr=oe.has(a.id);cn.hidden=!Yr,cn.setAttribute("aria-hidden",Yr?"false":"true"),cn.addEventListener("click",Eh=>{Eh.stopPropagation(),Dp(a.id,b.groupId,b.leafIds)}),Pr.set(a.id,cn)}let _l=ol(a.id,a.label,Ne);cn?Ne.append(Xr,Zr,Sl,cn,_l):Ne.append(Xr,Zr,Sl,_l),d.append(Ne);return}let R=Li(a).filter(Ne=>!It(Ne)),L=document.createElement("div");L.className="part-group",L.dataset.group=a.id;let U=document.createElement("div");U.className="part-row part-group-row",U.style.setProperty("--part-depth",String(w)),U.setAttribute("role","button"),U.tabIndex=0;let J=document.createElement("button");J.type="button",J.className="part-disclosure",J.setAttribute("aria-label",`Expand ${a.label}`),J.setAttribute("aria-expanded","false");let ae=document.createElement("span");ae.className="part-name",ae.textContent=a.label;let Re=Ur(a.id,R)||1;Re<=0&&(Re=1);let{wrap:Xe,range:rt}=el(`${a.label} opacity`,Ur(a.id,R)*100,()=>Re,Ne=>{Qi(zn,Lt||[]).has(a.id)||(Ne>0&&(Re=Ne),Cp(R,Ne,a.id))});rt.el.dataset.group=a.id,rt.el.dataset.leaves=R.join(","),$e.set(a.id,rt),Xe.addEventListener("click",Ne=>Ne.stopPropagation()),Xe.addEventListener("pointerdown",Ne=>Ne.stopPropagation());let Oe=document.createElement("div");Oe.className="part-children",Oe.hidden=!0;function Ze(Ne){Ne?Ye.add(a.id):Ye.delete(a.id),Oe.hidden=!Ne,L.classList.toggle("is-expanded",Ne),J.setAttribute("aria-expanded",Ne?"true":"false"),J.setAttribute("aria-label",Ne?`Collapse ${a.label}`:`Expand ${a.label}`),requestAnimationFrame(()=>tl())}function Is(){Ze(!Ye.has(a.id))}J.addEventListener("click",Ne=>{Ne.stopPropagation(),Is()}),U.addEventListener("click",Ne=>{Xe.contains(Ne.target)||Is()}),U.addEventListener("keydown",Ne=>{(Ne.key==="Enter"||Ne.key===" ")&&(Ne.preventDefault(),Is())});let xh=ol(a.id,a.label,U);U.append(J,ae,Xe,xh),L.append(U,Oe),d.append(L);let wh={groupId:a.id,leafIds:R};for(let Ne of a.children)nl(Ne,Oe,w+1,It(Ne.id)?null:wh);Ze(Ye.has(a.id))}function Es(){let a=document.getElementById("parts");if(!a)return;a.replaceChildren(),kr.clear(),$e.clear(),Pr.clear();for(let L of Be.keys())at.has(L)||(at.set(L,1),fn(Be.get(L)||[],1,{edgeMode:xe})),nn.has(L)||nn.set(L,1);let d=[...Wt.keys()].filter(L=>!Be.has(L)),w=Vt?ic([...Be.keys(),...d,pn],ep(as),De):ic([...Be.keys(),...d],as,De);zn=w,Lt||(Lt=new Set(Yi(w))),vs(),Ir.clear();for(let L of w)nl(L,a,0,null);let b=document.createElement("div");b.className="parts-footer";let R=document.createElement("button");R.type="button",R.id="parts-reset",R.className="parts-reset",R.textContent=De("ui.resetVisibility"),R.addEventListener("click",()=>al()),b.append(R),a.append(b),rl(),requestAnimationFrame(()=>tl())}function ol(a,d,w){let b=document.createElement("button");return b.type="button",b.className="part-lock",b.dataset.lock=a,b.addEventListener("click",R=>{R.stopPropagation(),!b.disabled&&Ms(a)}),b.addEventListener("pointerdown",R=>R.stopPropagation()),Ir.set(a,{row:w,btn:b,label:d}),b}function vs(){let a=Lt||new Set;mn=ip(zn,a),ze=new Set([...a].filter(d=>d.startsWith(_r)).map(d=>d.slice(_r.length)))}function rl(){let a=Qi(zn,Lt||[]);for(let[d,{row:w,btn:b,label:R}]of Ir){let L=a.get(d)||null;w.classList.toggle("is-locked",!!L),w.classList.toggle("is-lock-inherited",L==="inherited"),b.classList.toggle("is-on",L==="self"),b.classList.toggle("is-inherited",L==="inherited"),b.disabled=L==="inherited",b.setAttribute("aria-pressed",L?"true":"false");let U=L==="inherited"?De("ui.lockedByGroup"):L?De("ui.unlock"):De("ui.lock");b.setAttribute("aria-label",`${U} ${R}`),b.title=U,b.innerHTML=L?h:m}}function Ms(a){Lt||(Lt=new Set(Yi(zn))),Lt.has(a)?Lt.delete(a):Lt.add(a),vs(),rl(),_o(),ot?.refresh(),vo()}function Lp(a){if(!a||!mn.size)return!1;for(let d of gn.get(a)||[])if(mn.has(d.userData.bpPart))return!0;return!1}function Gr(a){if(sp(ve,a,ze))return!0;let d=ve.elements?.[a];return!!(d?.id&&Lp(d.id))}function il(){let a={};for(let[b,R]of at)a[b]=Number(Number(R).toFixed(3));let d={};for(let[b,R]of _t)d[b]=Number(Number(R).toFixed(3));return{v:2,opacity:a,groupSlider:d,detached:[...oe],locks:Lt?[...Lt]:null,ifcHidden:ye?ye.hiddenIds():[]}}function sl(){sn&&clearTimeout(sn),sn=0,!(!Zt||Cn||!Me)&&op(Fn,Zt,il())}function vo(){!Zt||Cn||(sn&&clearTimeout(sn),sn=setTimeout(sl,300))}function Hp(){if(Kt){Cn=!0;try{for(let a of Be.keys()){if(It(a))continue;let d=Kt.opacity[a];d!=null&&Yo(a,d,{force:!0,skipUi:!0,skipClip:!0})}for(let a of Kt.detached)oe.add(a);for(let[a,d]of Object.entries(Kt.groupSlider))_t.set(a,d)}finally{Cn=!1}}}function Op(){if(Kt){Cn=!0;try{ye&&Kt.ifcHidden.length&&ye.restore(Kt.ifcHidden.filter(a=>ve.elements?.[a]))}finally{Cn=!1}_o(),ot?.refresh()}}function al(){sn&&clearTimeout(sn),sn=0,rp(Fn,Zt),Cn=!0;try{oe.clear(),_t.clear(),Lt=new Set(Yi(zn)),vs();let a=new Set([...Be.keys(),...Wt.keys()]);Vt&&a.add(pn);for(let d of a)Yo(d,It(d)?kc(d):1,{force:!0,skipUi:!0,skipClip:!0}),nn.set(d,1);ye?.showAll()}finally{Cn=!1}Ot(),Es(),_o(),ot?.refresh()}function cl(){for(let[a,d]of at)if(a!==pn&&!(Wt.has(a)&&(d<=1e-4||Wt.get(a)?.state!=="loaded"))&&Nf(d))return!0;return!1}function ll(){for(let[a,d]of Be){let w=at.get(a)??1;fn(d,w,{edgeMode:xe})}}function Np(a=g){return a.copy(V.target).sub(M.position).normalize()}function ul(a){let d=Math.hypot(a.x,a.z),w=(Math.atan2(a.x,a.z)*180/Math.PI+360)%360,b=Math.atan2(a.y,d)*180/Math.PI,R=Math.abs(b).toFixed(0),L=b>=0?"\u2191":"\u2193";return`${w.toFixed(0)}\xB0 / ${R}\xB0${L}`}function Jo(){return ee.some(a=>!a.locked)}function er(){return ee.filter(a=>a.locked)}function Mo(){Jo()||!(er().length===0||H)||ee.push({id:is++,normal:new D(0,0,1),t:0,locked:!1,label:De("ui.cut")})}function Bp(a){let d=document.getElementById("cuts");if(!d)return;let w=d.querySelector(`[data-cut-id="${a.id}"]`);if(!w){oo();return}let b=w.querySelector(".cut-label");if(b&&(b.textContent=a.locked?a.label:De("ui.cut")),a.locked&&!w.querySelector(".cut-remove")){let R=document.createElement("button");R.type="button",R.className="cut-remove",R.setAttribute("aria-label",De("ui.removeSection")),R.textContent="\xD7",R.addEventListener("click",()=>Ss(a.id)),w.append(R)}}function fl(a){a.locked||(Np(a.normal),a.locked=!0,a.label=ul(a.normal),H=!1,tr(),Bp(a))}function jr(){er().length!==0&&(Jo()||(H=!0,!we&&(Mo(),oo())))}function zp(){H&&(Jo()||er().length!==0&&(Mo(),oo()))}function Ts(a,d){let w=ee.find(b=>b.id===a);if(w){if(w.locked||fl(w),w.t=Math.min(1,Math.max(0,Number(d))),w.anchor=null,we){hl();return}tr()}}function Ss(a){let d=ee.findIndex(w=>w.id===a);d<0||(ee.splice(d,1),er().length===0?(H=!1,Jo()||Mo()):H&&!Jo()&&Mo(),tr(),oo(),re?.refreshPartialHeight())}function dl(a){if(Ot(),te.isEmpty())return{near:-1,far:1};let d=te.min,w=te.max,b=1/0,R=-1/0;for(let J=0;J<2;J++)for(let ae=0;ae<2;ae++)for(let Re=0;Re<2;Re++){y.set(J?w.x:d.x,ae?w.y:d.y,Re?w.z:d.z);let Xe=y.dot(a);Xe<b&&(b=Xe),Xe>R&&(R=Xe)}let U=Math.max(R-b,1e-6)*.02;return{near:b-U,far:R+U}}function pl(a){if(a.anchor)return new lr().setFromNormalAndCoplanarPoint(a.normal,a.anchor);let{near:d,far:w}=dl(a.normal),b=d+(w-d)*a.t;return E.copy(a.normal).multiplyScalar(b),new lr().setFromNormalAndCoplanarPoint(a.normal,E)}function hl(){let a=Dn();return Me&&(Me.traverse(d=>{if(!d.isMesh||!d.material||Dt(d)||Xi(d))return;let w=Array.isArray(d.material)?d.material:[d.material];for(let b of w){if(!b)continue;let R=b.clippingPlanes?b.clippingPlanes.length:0;b.clippingPlanes=a,b.clipIntersection=!1,R!==a.length&&(b.needsUpdate=!0)}}),Xa(Me,a)),a}function tr(){let a=hl();Me&&(Zi(Be,a),xe!==ho?no():Xa(Me,a))}function Dn(){return ee.filter(a=>a.locked).map(a=>pl(a))}function oo(){let a=document.getElementById("cuts");if(a){a.replaceChildren();for(let d of ee){let w=document.createElement("div");w.className="cut-row",w.dataset.cutId=String(d.id);let b=document.createElement("span");b.className="cut-label",b.textContent=d.locked?d.label:De("ui.cut");let R=()=>{we&&(we=!1,tr(),zp())},L=vr({min:0,max:1,step:.001,value:d.t,ariaLabel:d.locked?`Section ${d.label}`:"Section cut",onScrubStart:()=>{we=!0,d.locked||fl(d)},onScrubEnd:R,onInput:U=>Ts(d.id,U),onChange:U=>{Ts(d.id,U),R()}});if(w.append(b,L.el),d.locked){let U=document.createElement("button");U.type="button",U.className="cut-remove",U.setAttribute("aria-label",De("ui.removeSection")),U.textContent="\xD7",U.addEventListener("click",()=>Ss(d.id)),w.append(U)}a.append(w)}re?.refreshPartialHeight()}}function Fp(){let a=Math.max(1,t.clientWidth),d=Math.max(1,t.clientHeight);if(!re)return{zoom:1,offX:0,offY:0,w:a,h:d};let{bottom:w,right:b}=pe?.active?pe.getSafeInsets():re.getSafeInsets();if(w<=0&&b<=0)return{zoom:1,offX:0,offY:0,w:a,h:d};let R=Math.max(1,a-b),L=Math.max(1,d-w),U=Math.min(R/a,L/d),J=b/2,ae=w/2;return{zoom:U,offX:J,offY:ae,w:a,h:d}}function ml(a,d){bn(()=>{Xt=!0,Math.abs(G)>.05||Math.abs(ie)>.05||Math.abs(Q-1)>.001?(M.zoom=rn*Q,M.setViewOffset(a,d,G,ie,a,d)):(M.clearViewOffset(),M.zoom=rn,Q=1,G=0,ie=0),M.updateProjectionMatrix(),Xt=!1})}function As(a=!0){let{zoom:d,offX:w,offY:b,w:R,h:L}=Fp();if(Pe=d,de=w,se=b,!a){Q=d,G=w,ie=b,Le=0,ml(R,L);return}q=Q,ht=G,B=ie,Le=performance.now()}function Vp(a){if(!Le)return;let d=Math.min(1,(a-Le)/c),w=1-(1-d)**3;Q=q+(Pe-q)*w,G=ht+(de-ht)*w,ie=B+(se-B)*w;let b=Math.max(1,t.clientWidth),R=Math.max(1,t.clientHeight);ml(b,R),d>=1&&(Le=0)}function qr(){let a=Math.max(1,t.clientWidth),d=Math.max(1,t.clientHeight);Qe.setSize(a,d,!1),gt==="perspective"?Fr():xp(),As(!1);let w=Zc();Pf(Me,w.x,w.y)}function ro(){if(!Vn)return;Vn.hidden=!Me;let a=!!We?.active;Vn.textContent=De("ui.walk"),Vn.classList.toggle("is-active",a),Vn.setAttribute("aria-pressed",a?"true":"false")}function _s(){let a=document.getElementById("locale");if(a){a.replaceChildren();for(let[d,w]of[["cs","CS"],["en","EN"]]){let b=document.createElement("button");b.type="button",b.dataset.locale=d,b.textContent=w,d===hi()&&b.classList.add("is-active"),b.addEventListener("click",()=>{Pu(d)}),a.append(b)}}}function Up(){Xs(document),C&&!I&&(C.textContent=De("ui.ar")),wt&&(wt.textContent=u()),ro(),To(),So(),v.relocalize();try{Qc(),Jc(),Xc(),Wc(),bs(),Es(),oo(),_s(),Ml()}catch(a){console.error("relocalizeUi",a);try{_s()}catch{}}re?.refreshPartialHeight()}function Wp(){C&&(C.hidden=!1,I||(C.textContent=De("ui.ar")))}function Gp(){wt&&(wt.hidden=!1,wt.textContent=u())}function To(){Se&&(Se.hidden=!1,Se.disabled=!T||ge,Se.textContent=De("ui.drawing"))}function So(){if(!tn)return;let a=!!T;tn.hidden=!a,tn.disabled=!a,tn.setAttribute("aria-pressed",Rn?"true":"false"),tn.classList.toggle("is-active",a&&Rn),tn.textContent=De("ui.labels")}function jp(){try{let a=new URLSearchParams(window.location.search).get("m");if(a&&a.trim())return a.trim()}catch{}return"model"}function qp(){let d=1,w=1.35;for(let b=0;b<6;b+=1){v.update();let R=v.glyphBoundsNdc();if(!R)return;let L=Math.max(-1+.04-R.minX,R.maxX-(1-.04),-1+.04-R.minY,R.maxY-(1-.04),0);if(L<.012||d>=w-.01)return;let U=Math.min(w/d,Math.max(1.05,1+L*1.6));d*=U,M.isOrthographicCamera?(tt.left*=U,tt.right*=U,tt.top*=U,tt.bottom*=U,tt.updateProjectionMatrix()):(g.copy(M.position).sub(V.target).multiplyScalar(U),M.position.copy(V.target).add(g),an())}}function gl(){Le=0,Q=1,G=0,ie=0,Pe=1,de=0,se=0,M.clearViewOffset(),M.zoom=rn,M.updateProjectionMatrix()}async function yl(){if(ge||!Me||!T)return null;ge=!0,To(),Lr=!0;let a=T,d=xe,w=ct.background,b=Qe.getPixelRatio(),R=t.style.width,L=t.style.height,U=re?.getDetent?.()??null,J=Rt?.isActive()??!1,ae=v.isVisible();try{J&&Rt?.setActive(!1),v.setVisible(!0),re?.setDetent("closed"),t.style.width=`${2400}px`,t.style.height=`${1697}px`,Qe.setPixelRatio(1),qr(),gl(),xe=yr,no(),ct.background=new it(16777215),v.setInk("plate"),Zo(a),gl(),qp(),v.update(),Ce.render(ct,M,Me,cl,{quality:"high"});let{png:Re,pdf:Xe}=await bd(t),rt=`${jp()}_${String(a.id||"scene")}`;return{png:Re,pdf:Xe,stem:rt}}finally{t.style.width=R,t.style.height=L,Qe.setPixelRatio(b),xe=d,ct.background=w,v.setInk("viewer"),v.setVisible(ae),U&&re?.setDetent(U),qr(),no(),a&&Zo(a),J&&Rt?.setActive(!0),Lr=!1,ge=!1,To(),So(),requestAnimationFrame(Kr)}}function bl(){if(!Me)return null;Me.updateWorldMatrix(!0,!0);let a=er().map(R=>pl(R)),d=new Fe;if(d.name="ARContent",Me.traverse(R=>{if(!R.isMesh||!R.visible||Dt(R))return;let L=od(R,a);L&&d.add(L)}),!d.children.length)return null;d.updateMatrixWorld(!0);let w=za(d),b=new Fe;return b.name="ARExport",b.add(d),af(d,w),b.userData.arPlacement=w,b}async function xl(){if(I||!Me)return;I=!0;let a=C?.textContent||"AR";C&&(C.disabled=!0,C.textContent="\u2026");try{let d=bl();if(!d)throw new Error("Nothing visible to export. Show at least one part.");let{USDZExporter:w}=await import("./chunks/USDZExporter-6HWXBP27.js"),R=await new w().parseAsync(d,{quickLookCompatible:!0,includeAnchoringProperties:!0,ar:{anchoring:{type:"plane"},planeAnchoring:{alignment:"horizontal"}}}),L=new Blob([R],{type:"model/vnd.usdz+zip"}),U=URL.createObjectURL(L),J=document.createElement("a");J.rel="ar",J.href=U,J.download="view.usdz";let ae=document.createElement("img");ae.alt="AR",J.appendChild(ae),document.body.appendChild(J),J.click(),J.remove(),setTimeout(()=>URL.revokeObjectURL(U),6e4)}catch(d){Tl(String(d?.message||d))}finally{I=!1,C&&(C.disabled=!1,C.textContent=a)}}function nr(a){let d=a;for(;d;){let w=d.userData?.bpElementKey||Pt(d.name||"").element;if(w){for(let b of Object.values(ve.elements))if(b.id===w)return b}d=d.parent}return null}function wl(a){return a?gn.get(a)||[]:[]}function kt(a){if(!a)return[];let d=wl(a.id);if(d.length)return d;let w=[];for(let b of Yn(ve,a.globalId)){let R=ve.elements[b];R&&R!==a&&w.push(...wl(R.id))}return w}function Ao(a){let d=new Ke,w=new D;for(let b of a){let R=b.geometry;if(!R)continue;R.boundingBox||R.computeBoundingBox();let L=R.boundingBox;if(L){b.updateWorldMatrix(!0,!1);for(let U of[L.min.x,L.max.x])for(let J of[L.min.y,L.max.y])for(let ae of[L.min.z,L.max.z])w.set(U,J,ae).applyMatrix4(b.matrixWorld),d.expandByPoint(w)}}return d}function $p(a){let d=kt(ve.elements[a]);d.length&&Rs(d),He=!0}function Kp(a){let d=ve.elements[a],w=kt(d);if(!w.length)return;let b=Ao(w);b.isEmpty()||(qc(Ap(b)),Rs(w),He=!0)}function Rs(a){yn&&El(),a=[...a,...W.displayMeshesForMeshes(a)];let d=[];for(let w of a){if(!w.isMesh||!w.material)continue;let b=Array.isArray(w.material)?w.material:[w.material],R=b.map(L=>{let U=L.clone();return U.emissive?(U.emissive.setHex(16756768),U.emissiveIntensity=0):U.color&&(U.userData.bpPulseBase=U.color.getHex()),d.push(U),U});w.userData.bpPulseMaterial=b,w.material=R.length===1?R[0]:R}yn={meshes:a,clones:d,t0:performance.now()}}function El(){if(yn){for(let a of yn.meshes){let d=a.userData.bpPulseMaterial;d&&(a.material=d.length===1?d[0]:d),delete a.userData.bpPulseMaterial}for(let a of yn.clones)a.dispose?.();yn=null}}function Xp(a){if(!yn)return;let d=(a-yn.t0)/900;if(d>=1){El(),He=!0;return}let w=Math.sin(Math.min(d,1)*Math.PI);for(let b of yn.clones)b.emissive?b.emissiveIntensity=.85*w:b.color&&b.userData.bpPulseBase!=null&&b.color.setHex(b.userData.bpPulseBase).offsetHSL(.08,.2,.18*w);He=!0}function _o(){let a=new Set;for(let d of Object.values(ve.elements))d.id&&z.isHidden(d.globalId)&&(Gr(d.globalId)||a.add(d.id));for(let[d,w]of gn){let b=a.has(d);for(let R of w){R.userData.bpIfcHidden=b;for(let L of R.children||[])(L?.userData?.isEdgeOverlay||L?.userData?.isSectionCap)&&(L.visible=!b)}}for(let d of Y.bindings)for(let w of d.hosts||[d.host]){let b=Pt(w?.name||"").element,R=!!(b&&a.has(b));w&&(w.userData.bpIfcHidden=R)}for(let[d,w]of Be)fn(w,at.get(d)??1,{edgeMode:xe});He=!0,ps+=1,vo()}function Zp(a){if(fe()||pe?.blocksTaps())return;let d=M;if(!d||!Me)return;let w=t.getBoundingClientRect(),b=w.width||t.clientWidth||1,R=w.height||t.clientHeight||1;_e.x=(a.clientX-w.left)/b*2-1,_e.y=-((a.clientY-w.top)/R)*2+1,be.setFromCamera(_e,d);let L=be.intersectObject(Me,!0).filter(Oe=>jn(Oe.object)&&$s(Oe)),U=Me;for(;U.parent;)U=U.parent;let J={raycaster:be,now:performance.now(),camera:d,root:U,tap:{x:a.clientX-w.left,y:a.clientY-w.top},size:{w:b,h:R}},ae=Y.taps.resolve(L,J,Oe=>jn(Oe.object));if(ae&&(ae.kind==="direct"||ae.kind==="extended")&&ae.hit?.object){let Oe=ae.hit.object,Ze=Oe.userData?.bpPart||Pt(Oe.name||"").part;Ue.inspect(nr(Oe),{partName:Ze});return}let Re=L[0];if(!Re)return;let Xe=nr(Re.object),rt=Re.object.userData?.bpPart||Pt(Re.object.name||"").part;Ue.inspect(Xe,{partName:rt})}bo=a=>a&&Ie?Ie.device(a.globalId):void 0;function Yp(a,d){let b=(Array.isArray(a.material)?a.material:[a.material]).map(R=>{if(!R)return R;if(R.userData.bpOwned)return d(R);let L=R.clone();return L.userData.bpOwned=!0,d(L)});a.material=b.length===1?b[0]:b}function $r(a,d){let w="restore"in d&&d.restore,b=!w&&!!d.on;Uo.set(a.globalId,b),w?Cr.delete(a.globalId):Cr.set(a.globalId,d);let R=w?1:Math.min(Math.max(d.level??1,0),1),L=new it(w?0:d.color);b&&L.lerp(new it(Ks),.35*(1-R));for(let U of kt(a))Yp(U,J=>(J.color&&(J.userData.bpLightBase==null&&(J.userData.bpLightBase=J.color.getHex()),w?J.color.setHex(J.userData.bpLightBase):J.color.copy(L)),J.emissive&&(b?(J.emissive.copy(L),J.emissiveIntensity=.3+.35*R):(J.emissive.setHex(0),J.emissiveIntensity=0)),J));W.setLightLook(a,w?null:{on:b,color:L.clone(),level:R}),He=!0}function vl(a){let d=!Uo.get(a.globalId);$r(a,d?f:p)}function Qp(){for(let[a,d]of[...Cr]){let w=ve.elements[a];w&&$r(w,d)}}function ks(a){a?.ok||(console.warn("Home command failed",a),ne=`${De("home.failed")}${a?.status?` (${a.status})`:""}${a?.error?`: ${a.error}`:""}`,or(),window.setTimeout(()=>{ne="",or()},4e3))}function Jp(a){if(oh(a),bo(a)?.deviceType!=="ColorTemperatureLight"){vl(a);return}Ie.command(a.globalId,{type:"toggle"}).then(ks)}function eh(a,d){let w=kt(a);if(!d?.point||!w.length)return{dy:1,side:-1};let R=Ao(w).getCenter(new D),L=new D().setFromMatrixColumn(M.matrixWorld,0),U=d.point.clone().sub(R);return{dy:U.y,side:U.dot(L)}}function th(a){let d=qe.get(a);return d||(d=Object.values(ve.elements).filter(w=>w.type===a),qe.set(a,d)),d}function nh(a,d){let w=d?.camera||M,b=new D().setFromMatrixColumn(w.matrixWorld,0),R=[];for(let L of th(a)){if(z.isHidden(L.globalId))continue;let U=kt(L).filter(Oe=>{if(!jn(Oe))return!1;for(let Ze=Oe;Ze;Ze=Ze.parent)if(!Ze.visible)return!1;return!0});if(a==="IfcWindow"){let Oe=new Set(Jn.operableMeshes(L.id,kt(L)));for(let Ze=U.length-1;Ze>=0;Ze--)Oe.has(U[Ze])||U.splice(Ze,1)}if(!U.length)continue;let J=Ao(U);if(J.isEmpty())continue;let ae=new Set(U),Re=Oe=>{for(let Ze=Oe;Ze;Ze=Ze.parent)if(ae.has(Ze))return!0;return nr(Oe)===L},Xe=U[0],rt=a==="IfcSwitchingDevice"?wu(J,pi(L),b).map(Oe=>Oe.center):[J.getCenter(new D)];for(let Oe of rt)R.push({element:L,center:Oe,group:L.globalId,hit:{object:Xe,point:Oe},owns:Re})}return R}function Ps(a,d,w=!0){let b=kt(a);if(!b.length)return;let R=Ao(b),L=R.getCenter(new D),U=R.getSize(new D),J=d.position==="down"?-1:1;L.y+=J*U.y/4;let ae=pi(a);if(ae.length>1){let Re=new D().setFromMatrixColumn(M.matrixWorld,0);if(Re.y=0,Re.lengthSq()>1e-9){Re.normalize();let Xe=d.rocker===ae[0]?-1:1;L.addScaledVector(Re,Xe*Math.max(U.x,U.z)/4)}}W.press(a,d)&&(He=!0),Ve.showFeedback({worldPos:L,kind:"switch",direction:d.position,haptic:w})}function oh(a){let d=kt(a);d.length&&Ve.showFeedback({worldPos:Ao(d).getCenter(new D),kind:"light"})}function rh(a,d){if(!a?.host||d.from===d.to)return;let w=new Ke().setFromObject(a.host);if(w.isEmpty())return;let b=w.getCenter(new D),R=d.to>d.from;if(a.sections||a.joints){Ve.showFeedback({worldPos:b,kind:"lift",direction:R?"up":"down"});return}if(a.panels){let ae=a.pivot.parent;if(!ae)return;ae.updateWorldMatrix(!0,!1),a.panels.forEach((Re,Xe)=>{let rt=new Ke().setFromObject(Re.pivot);if(rt.isEmpty())return;let Oe=Re.slideLocal.clone().transformDirection(ae.matrixWorld);R||Oe.negate();let Ze=rt.getCenter(new D);Ve.showFeedback({worldPos:Ze,kind:"slide",worldDir:Oe,haptic:Xe===0})});return}if(a.slideLocal){let ae=a.pivot.parent;if(!ae)return;ae.updateWorldMatrix(!0,!1);let Re=a.slideLocal.clone().transformDirection(ae.matrixWorld);R||Re.negate(),Ve.showFeedback({worldPos:b,kind:"slide",worldDir:Re});return}let L=a.pivot.getWorldPosition(new D),U=zi(d.to,a.sign)-zi(d.from,a.sign),J=Ed(b.toArray(),L.toArray(),U);Ve.showFeedback({worldPos:b,kind:"hinge",hinge:L,to:J})}function ih(a,d){let w=kt(a),b=Jn.operableMeshes(a.id,w),R=b[0];if(!R?.parent)return;let L=Jn.slideOf(a.id),U;L?(U=new D(L[0],L[1],L[2]).normalize(),d||U.negate()):(R.parent.updateWorldMatrix(!0,!1),U=new D(d?1:-1,0,0).transformDirection(R.parent.matrixWorld)),Ve.showFeedback({worldPos:Ao(b).getCenter(new D),kind:"slide",worldDir:U})}function sh(a,d){return a?Jn.acceptsHit(a.id,kt(a),d):!1}function Cs(a,d){if(Ps(a,d),Ds(a),Dr.set(a.globalId,performance.now()),pp&&Nr){Nr.tap(a.globalId,d.rocker,d.position);return}ls||(ls=[]),ls.push({element:a,target:{...d,kind:"short"}})}function ny(a,d){Cs(a,d)}function ah(a,d){let w=_u(a,eh(a,d));if(Ut){Cs(a,w);return}Ps(a,w),Ds(a)}function ch(a){if(!Ut||Nr)return null;let d=pi(a),w=[];return d.forEach((b,R)=>{for(let L of["up","down"]){let U=De(L==="up"?"home.up":"home.down");w.push({id:`switch-${b}-${L}`,labelKey:L==="up"?"home.up":"home.down",label:d.length>1?`${R+1} ${U}`:U,run:()=>Cs(a,{rocker:b,position:L,kind:"short"})})}}),w}function lh(a){let d=bo(a);if(d?.deviceType!=="WindowCovering")return;let w=d.state?.windowCovering?.targetPositionLiftPercent100ths,b=w!=null&&w<5e3;Ie.command(a.globalId,{type:b?"coverClose":"coverOpen"}).then(ks)}function uh(a){return bo(a)?.deviceType!=="WindowCovering"?null:[["coverOpen","ui.open"],["coverClose","ui.close"],["coverStop","home.stop"]].map(([w,b])=>({id:w,labelKey:b,run:()=>Ie.command(a.globalId,{type:w}).then(ks)}))}function Ds(a){if(!W.placedFor(a)?.holder.visible){for(let d of kt(a)){if(d.userData.bpPressing)continue;d.userData.bpPressing=!0;let w=d.position.y;d.position.y=w-.004,window.setTimeout(()=>{d.position.y=w,d.userData.bpPressing=!1,He=!0},160)}He=!0}}function fh(a){let d=!Br.get(a.globalId);Jn.slide(a.id,kt(a),d,performance.now())&&(ih(a,d),Br.set(a.globalId,d),He=!0)}function dh(a){if(!a)return[];let d={now:performance.now()},w=b=>jn(b.object);for(let b of kt(a)){let L=Y.taps.resolve([{object:b}],d,w)?.claim?.actions;if(Array.isArray(L)&&L.length)return L.slice()}return[]}function ph(a){let d=ve.elements[a.globalId];if(!d)return;let w=Nr?.deliveryBook;if(!(w&&!w.canApplyRemote(a.globalId))){if(a.deviceType==="ColorTemperatureLight"){$r(d,Au(a));return}if(a.deviceType==="WindowCovering"){let b=a.state?.windowCovering?.currentPositionLiftPercent100ths??a.state?.windowCovering?.targetPositionLiftPercent100ths;if(b==null||!Number.isFinite(Number(b)))return;let R=Math.min(100,Math.max(0,Number(b)/100));j?.setActuator?.(d.id,R,0),j?.setActuator?.(a.globalId,R,0),He=!0}}}function hh(){for(let a of[...Uo.keys()]){let d=ve.elements[a];d&&$r(d,{restore:!0})}}function or(){if(!X)return;let a=Ie?Ie.status():"off",d=a==="live"?Ie.simulation()?"home.statusLive":"home.statusLiveNoSim":a==="connecting"?"home.statusConnecting":a==="unreachable"?"home.statusUnreachable":"home.statusOff";X.textContent=ne||De(d),X.dataset.status=a,X.title=a==="off"?"":P.baseUrl,a==="live"&&jo?.kick?.()}function Ml(){if(!Ut)return;let a=document.getElementById("section-home");if(!a){let b=document.getElementById("section-locale");if(!b?.parentNode)return;a=document.createElement("section"),a.className="sheet-section",a.id="section-home",b.parentNode.insertBefore(a,b)}a.replaceChildren();let d=document.createElement("h2");d.className="sheet-title",d.textContent=De("home.title");let w=document.createElement("div");w.className="seg",w.id="home-mode",w.setAttribute("role","group"),w.setAttribute("aria-label",De("home.title"));for(let[b,R]of[["live","home.live"],["off","home.off"]]){let L=document.createElement("button");L.type="button",L.dataset.homeMode=b,L.textContent=De(R),b===Z&&L.classList.add("is-active"),L.addEventListener("click",()=>mh(b)),w.append(L)}X=document.createElement("p"),X.className="home-status",X.setAttribute("aria-live","polite"),X.style.cssText="margin:0.5rem 0 0;font-size:0.76rem;line-height:1.35;color:var(--fg-secondary)",a.append(d,w,X),or()}function mh(a){Z=a,Tu(typeof localStorage<"u"?localStorage:null,a),document.querySelectorAll("#home-mode button").forEach(d=>{d.classList.toggle("is-active",d.dataset.homeMode===a)}),Ie&&(a==="live"?(jo?.resume?jo.resume():jo?.kick?.(),Ie.start()):(jo?.stop?.(),Ie.stop(),hh()),or())}ss=()=>{xo=!1};function gh(){let a=M.view;return[M.position.x,M.position.y,M.position.z,M.quaternion.x,M.quaternion.y,M.quaternion.z,M.quaternion.w,M.zoom,M.near,M.far,M.fov||0,M.left,M.right,M.top,M.bottom,V.target.x,V.target.y,V.target.z,t.width,t.height,a&&a.enabled?1:0,a?a.offsetX:0,a?a.offsetY:0,a?a.fullWidth:0,a?a.fullHeight:0,gt==="ortho"?1:0]}function yh(){let a=gh(),d=O,w=!d||d.length!==a.length;if(!w&&d){for(let b=0;b<a.length;b++)if(a[b]!==d[b]){w=!0;break}}return w&&(O=a),w}function bh(){let a=[$t,xe,hi(),Rn?"1":"0",String(Go),`edit${pe?pe.revision():0}`,`lazy${ts}`],d=ct?.background;d&&d.isColor&&a.push(d.getHexString());for(let[b,R]of at)a.push(b,Number(R).toFixed(3));for(let b of ee)a.push(String(b.id),b.locked?"1":"0",Number(b.t).toFixed(4));let w=z.hiddenIds();return a.push(w.length?w.slice().sort().join(","):"-"),a.push(`x${ps}`),a.join("|")}function Kr(){if(Lr)return;let a=performance.now();if(Y.step(a)&&(He=!0,dt?.stage.markDirty()),Jn.step(a)&&(He=!0,dt?.stage.markDirty()),Xp(a),W.step(a)&&(He=!0,dt?.stage.markDirty()),_p(a),Vp(a),We?.active){let Xe=performance.now();We.update(a)&&(He=!0),hs=performance.now()-Xe}V.update(),Me&&an(),cs||(Hr.copy(M.position),Or.copy(V.target),cs=!0);let d=M.position.distanceToSquared(Hr)>1e-8||V.target.distanceToSquared(Or)>1e-8;Hr.copy(M.position),Or.copy(V.target);let w=bh(),b=w!==K;b&&We?.markColliderStale(),b&&dt?.stage.markDirty();let R=yh();if(b&&(mt=!0),kn=!xo&&!d&&!b&&!we&&!Le&&!mt?"high":"fast",!He&&!b&&!R&&!(kn!==ds)&&!mt){requestAnimationFrame(Kr);return}He=!1,K=w,ds=kn,b||(mt=!1),Rt?.update(),v.update();let J=performance.now(),ae=Ce.render(ct,M,Me,cl,{quality:kn,batchKey:w,deferPrime:b||we});fs&&!ae&&ll(),fs=ae,pe?.renderOverlay(Qe,M);let Re=performance.now();ue.frames+=1,ue.renderMs+=Re-J,ue.walkMs+=We?.active?hs:0,ue.totalMs+=Re-a,requestAnimationFrame(Kr)}re=yf(a=>{_n=a,Go=a?1842206:15263981,ct&&(ct.background=new it(Go)),document.documentElement.style.colorScheme=a?"dark":"light",Be.size&&Wr()}),Qe=new hu({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:!0,logarithmicDepthBuffer:!0}),Qe.setPixelRatio(mp()),Qe.outputColorSpace=Nt,Qe.toneMapping=ei,Qe.toneMappingExposure=1.05,Qe.localClippingEnabled=!0,Ce=zf(Qe),ct=new Yt,ct.background=new it(Go),qo=1,eo=new Fe,eo.name="VerticalExaggeration",ct.add(eo),s=30,i=120,r=75,l=125,gt="perspective",nt=r,hn=r,rn=1,Xt=!1,Pn=new ui(45,1,.01,1e6),tt=new Do(-1,1,1,-1,.01,1e6),M=Pn,V=new bi(M,t),V.enableDamping=!1,V.screenSpacePanning=!0,fe=()=>!1,pe=null,he=null,Y=gd({canvas:t,getCamera:()=>M,getRoot:()=>Me,records:Ae,isBlocked:()=>fe()||!!pe?.blocksTaps(),onLongPress:a=>et(a),onToggle:(a,d)=>rh(a,d),onHoldStart:a=>he?.onHoldStart?.(a)||!1,onHoldEnd:a=>he?.onHoldEnd?.(a)}),Ve=vd({canvas:t,getCamera:()=>M}),window.blueprintsFeedback=Ve,W=Md({baseUrl:n.fixtureModelsUrl||"",elements:()=>Object.values(ve.elements||{}),meshesForElement:a=>kt(a),onChange:()=>{Me&&(W.sync($t,Dn()),no(),Zi(Be,Dn()),He=!0,dt?.stage.markDirty())}}),Uo=new Map,Br=new Map,Jn=up(zr),j=ff(N,{findMeshesById:a=>gn.get(String(a))||[],onFrame:()=>{He=!0}}),j.bindActuatorGlobalIds(ve.elements);for(let a of N)a?.id&&j.setCloth(a.id,50,0);f={on:!0,level:1,color:Su(3e3)},p={on:!1,level:1,color:Ks},Cr=new Map,Ie=null,xd(Y.taps,{elementOf:a=>nr(a),isOn:a=>!!Uo.get(a.globalId),isOpen:a=>{let d=bo(a);if(d?.deviceType==="WindowCovering"){let w=d.state?.windowCovering?.targetPositionLiftPercent100ths;return w!=null&&w<5e3}return!!Br.get(a.globalId)},isLive:a=>!!bo(a),onLight:a=>Jp(a),onSwitch:(a,d)=>ah(a,d),switchActions:a=>ch(a),onCover:a=>lh(a),coverActions:a=>uh(a),onWindow:a=>fh(a),windowAccepts:(a,d)=>sh(a,d?.object),targetsFor:(a,d)=>nh(a,d)}),v=rf({scene:ct,getCamera:()=>M,getCanvas:()=>t,getLocale:hi,getVisibleWidthM:()=>{if(!M.isOrthographicCamera)return null;let a=Math.max(M.zoom,1e-6);return(M.right-M.left)/a},getTarget:()=>V.target,getExaggeration:()=>qo}),Ee=null,Te=null,A=new au(16777215,.45),ct.add(A),qt=new lo(16777215,1.15),qt.position.set(.6,1,.4),ct.add(qt),pt=new lo(16777215,.4),pt.position.set(-.5,.2,-.6),ct.add(pt),us=new pu(Qe),ct.environment=us.fromScene(new xi,.04).texture,us.dispose(),dt=null,window.blueprintsRealistic={report:()=>dt?dt.report(Be):null,renderer:Qe,lights:()=>Object.values(ve.elements).filter(a=>{let d=a?kt(a):[];return d.length>0&&d.every(w=>w.userData.bpPart==="light")}).map(a=>({globalId:a.globalId,name:a.name})),toggleLight:a=>{let d=ve.elements[a];d&&vl(d)},get controller(){return dt}},Me=null,We=null,Wo=null,Ud({canvas:t,controls:V,getCamera:()=>M,getRoot:()=>Me,isBlocked:()=>fe()||V.enabled===!1}),te=new Ke,on=new D,le=new D,g=new D,E=new D,y=new D,ee=[],is=1,H=!1,Qn=!1,we=!1,rs={before:0,after:0},Pc=new On,Pc.parse(e,"",a=>{Me=a.scene,rs=Ua(Me,{isPrimitive:Wa(a),keepSeparate:bp}),eo.add(Me),Y.bind(Me),Me.traverse(Hc),j?.resync?.(),xs(),Qc(),Jc(),Hp(),Es(),_s();let d=Rp(jt);d&&(x=`scene:${String(d.id).trim()}`),Xc(),Wc(),bs(),Mo(),oo(),Wr(),W.install();for(let w of es)Oc(w);Op(),$=!0,d?Zo(d):Tp(),ws(),re?.refreshPartialHeight(),Wp(),Gp(),ro(),To(),So(),pe?.showButton(pe.hasFixtures())},a=>{Tl(String(a?.message||a))});function Tl(a){let d=document.getElementById("err");d&&(d.style.display="block",d.textContent=a)}return Un=null,Fr(),ns=0,h='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1zm2 0h6V7a3 3 0 0 0-6 0v3z"/></svg>',m='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M8 11V7a4 4 0 0 1 7.75-1.4"/><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',ot=null,ye=null,ps=0,sn=0,Cn=!1,_=0,k=!1,$=!1,typeof window<"u"&&window.addEventListener("pagehide",()=>{sn&&sl(),Xo()}),x="iso",T=null,Lr=!1,xo=!1,Hr=new D,Or=new D,cs=!1,t.addEventListener("pointerdown",()=>{xo=!0},{capture:!0}),window.addEventListener("pointerup",ss,{capture:!0}),window.addEventListener("pointercancel",ss,{capture:!0}),V.addEventListener("start",()=>{Kc(),xo=!0}),V.addEventListener("change",()=>{Ep()}),V.addEventListener("end",()=>{xo=!1,!Qn&&(jr(),Xo())}),Q=1,G=0,ie=0,Pe=1,de=0,se=0,q=1,ht=0,B=0,Le=0,c=280,qr(),window.addEventListener("resize",qr),re?.onDetentChange(()=>{As(!0)}),C=document.getElementById("ar"),wt=document.getElementById("measure"),Vn=document.getElementById("walk"),I=!1,u=()=>De("ui.measure"),mi(()=>Up()),Se=document.getElementById("drawing"),tn=document.getElementById("labels"),Rn=!0,ge=!1,window.blueprintCaptureDrawing=async()=>{let a=await yl();return a?{png:a.png,pdf:a.pdf,stem:a.stem}:null},window.blueprintSetView=(a={})=>{if(!Me||!a)return!1;let d=a.projection==="ortho"?"ortho":"perspective",w=Number.isFinite(Number(a.hFovDeg))?Number(a.hFovDeg):nt;return d==="perspective"&&gt==="ortho"&&Ko(w),d==="perspective"&&Vr(w,{reframe:!1}),bn(()=>{Xt=!0;let b=new D(0,1,0);if(Array.isArray(a.up)&&a.up.length>=3&&(b.set(Number(a.up[0])||0,Number(a.up[1])||0,Number(a.up[2])||0),b.lengthSq()>1e-12?b.normalize():b.set(0,1,0)),Pn.up.copy(b),tt.up.copy(b),M.up.copy(b),Array.isArray(a.target)&&V.target.set(Number(a.target[0])||0,Number(a.target[1])||0,Number(a.target[2])||0),Array.isArray(a.position)&&M.position.set(Number(a.position[0])||0,Number(a.position[1])||0,Number(a.position[2])||0),M.lookAt(V.target),d==="ortho"){let R=M.position.distanceTo(V.target),L=wo(w,Wn());Nc(R,L),rn=1,gt!=="ortho"&&(ms(tt),gt="ortho"),$o(),to()}Ot(),an(),V.update(),Xt=!1}),He=!0,!0},tn&&tn.addEventListener("click",()=>{Rn=!Rn,v.setVisible(Rn),So()}),Se&&Se.addEventListener("click",()=>{(async()=>{let a=await yl();a&&(lc(a.png,`${a.stem}.png`),lc(a.pdf,`${a.stem}.pdf`))})()}),Rt=null,os=Promise.resolve(),ct&&(os=Ar("measure",()=>import("./chunks/measure-AP4S4VSV.js"),({createMeasureTool:a})=>{Rt=a({scene:ct,canvas:t,getCamera:()=>M,controls:V,getRoot:()=>Me,getClipPlanes:()=>Dn(),onLiveLength:d=>{wt&&(d?(wt.textContent=d,wt.classList.add("is-live")):(wt.textContent=u(),wt.classList.remove("is-live")))},onActiveChange:d=>{He=!0,wt&&(wt.classList.toggle("is-active",d),wt.setAttribute("aria-pressed",d?"true":"false"),d||(wt.textContent=u(),wt.classList.remove("is-live")))}}),He=!0})),wt&&wt.addEventListener("click",()=>{Rt&&(pe?.active&&pe.setActive(!1),Rt.setActive(!Rt.isActive()))}),Cc=new Set(zr.map(a=>String(a?.id??""))),Ic=Ar("walk",()=>import("./chunks/walkMode-M4I22U3U.js"),({createWalkMode:a})=>{if(We=a({canvas:t,scene:ct,getRoot:()=>Me,getCamera:()=>M,isDynamic:d=>!!d.userData.bpDoor||Cc.has(String(d.userData.bpElementKey??"")),pickAt:(d,w)=>Y.pickAt(d,w),onBeforeEnter:()=>{Rt?.isActive()&&Rt.setActive(!1),gt==="ortho"&&Ko(hn),F=null,Kc()},onEnter:()=>{V.enabled=!1,ro(),dt?.stage.markDirty(),Eo()},onExit:d=>{V.enabled=!0,d&&bn(()=>{M.position.copy(d.position),V.target.copy(d.target),an(),V.update()}),ro(),dt?.stage.markDirty(),Xo()},onCamera:d=>V.target.copy(d),onChange:()=>{He=!0,Eo()},t:De}),Me&&bs(),ro(),Wo&&Me){let d=Wo;Wo=null,k=!0;try{d.heightCm!=null&&We.setHeight(d.heightCm);let w=Qs(We.heightCm),b=[d.position[0],d.position[1]-w,d.position[2]],R=Js(M);We.enter({pose:{feet:b,yaw:R.yaw,pitch:R.pitch},lock:!1})}finally{k=!1}}He=!0}),fe=()=>!!Rt?.isActive()||!!We?.blocksPointerTaps(),Vn&&Vn.addEventListener("click",()=>{pe?.active&&pe.setActive(!1),We?.toggle({lock:!0}),ro()}),C&&C.addEventListener("click",()=>{xl()}),S={scene:ct,blinds:j,fixtureModels:W,get camera(){return M},controls:V,parts:Be,partOpacity:at,get mergeStats(){return{...rs}},get rendererInfo(){return{render:{...Qe.info.render},memory:{...Qe.info.memory},programs:Qe.info.programs?.length||0,pixelRatio:Qe.getPixelRatio()}},cuts:ee,scenes:me,setPartOpacity:Yo,setCameraPreset:Gc,applyScene:Zo,setHFov:Vr,toggleFovIso:Fc,get projection(){return gt},get hFovDeg(){return nt},setCutT:Ts,removeCut:Ss,frameIso:xs,openArQuickLook:xl,buildArExportScene:bl,getPeelQuality:()=>kn,get walk(){return We},cameraState:{state:()=>jc(),flush:()=>Xo()},visibility:{state:()=>il(),reset:()=>al(),toggleLock:a=>Ms(a),lockedLeaves:()=>[...mn],elementLocked:a=>Gr(a),hideOthers:a=>{z.hideOthers(a),_o(),Ue.refresh()},hiddenMeshCount:()=>{let a=0;for(let d of gn.values())for(let w of d)w.userData.bpIfcHidden&&a++;return a}}},window.BlueprintsViewer=S,fs=!1,He=!0,yn=null,z=Od(ve,{isLocked:a=>Gr(a)}),ye=z,be=new Lo,_e=new Je,Ue=Nd({index:ve,visibility:z,t:De,openSheet(){let a=window.matchMedia("(min-width: 768px)").matches;re?.setDetent(a?"open":"partial")},onFrame:(a,d)=>{d?.move?Kp(a):$p(a)},onVisibility:()=>_o(),locks:{isLocked:a=>Gr(a),isLockedSelf:a=>!!Lt?.has(_r+a),toggle:a=>Ms(_r+a)},actionsFor:a=>dh(a),liveLines:a=>{let d=Ie?.lastKnown(a.globalId);return d?Ru(d,De):[]},onInspectElement:a=>Dc?.onInspectElement?.(a),onLeaveInfo:()=>Dc?.onLeaveInfo?.(),switchPanel:(a,d)=>dp?.render?.(a,d)}),ot=Ue,o=480,F=null,qe=new Map,Dr=new Map,et=Zp,P=Mu({search:typeof location<"u"?location.search:"",storage:typeof localStorage<"u"?localStorage:null}),Ut=vu(ve),Z=P.mode,ne="",X=null,Ut&&(Ie=ku({baseUrl:P.baseUrl,onStatus:()=>{or(),He=!0},onDevice:a=>ph(a),onSwitch:a=>{if(a.event!=="initialPress")return;let d=ve.elements[a.globalId],w=performance.now()-(Dr.get(a.globalId)??-1/0)<3e3;Dr.delete(a.globalId),d&&!w&&((a.position==="up"||a.position==="down")&&Ps(d,{rocker:a.rocker,position:a.position},!1),Ds(d))}}),Ml(),Z==="live"&&Ie.start(),window.blueprintsHome=Ie,hp=Ar("switchMachine",()=>import("./chunks/switchMachine-XYIR54AW.js"),a=>a.mountSwitchMachine(ctx))),mi(()=>Ue.refresh()),O=null,K=null,kn="fast",ds=null,mt=!1,t.addEventListener("pointermove",()=>{Rt?.isActive()&&(He=!0)}),t.addEventListener("pointerup",()=>{Rt?.isActive()&&(He=!0)}),hs=0,ue={frames:0,totalMs:0,renderMs:0,walkMs:0,reset(){this.frames=0,this.totalMs=0,this.renderMs=0,this.walkMs=0}},S.frameStats=ue,ft=Ar("edit",()=>import("./chunks/editMode-ZPHFUNKM.js"),({createEditMode:a})=>{pe=a({canvas:t,renderer:Qe,controls:V,getCamera:()=>M,getRoot:()=>Me,index:ve,modelId:String(n.modelId||""),meshesForElement:kt,elementFromMesh:nr,isSceneSolid:jn,isRenderedHit:$s,isOpaque:d=>yu(d),centerOccluded:xu,projectTarget:bu,flyTo:d=>qc(d),pulse:d=>Rs(d),markDirty:()=>{He=!0,dt?.stage.markDirty()},beforeEnter:()=>{We?.active&&We.exit(),Rt?.isActive()&&Rt.setActive(!1),ro()},onLayout:()=>As(!0),t:De,cablesLayer:()=>Vt&&(at.get(pn)??0)>.001,cables:n.cables&&typeof n.cables=="object"?n.cables:null}),Me&&pe.showButton(pe.hasFixtures()),He=!0}),mi(()=>pe?.refreshLocale()),Object.defineProperty(S,"edit",{get:()=>pe,enumerable:!0,configurable:!0}),S.featuresReady=Promise.all([ft,os,Ic]).then(()=>{}),Kr(),S}export{px as mountViewer};
