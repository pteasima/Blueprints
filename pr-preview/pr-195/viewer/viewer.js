import{a as ku,b as Pu,d as Cu,e as Du,f as Iu}from"./chunks/chunk-H2HPEB4N.js";import{a as gi,b as Xs,d as Lu,e as Zs,f as Ys,g as Qs}from"./chunks/chunk-GZYIGRRK.js";import{a as Ct,b as du,c as pu,d as hu,g as qs,h as mu,i as gu,j as yu,k as di,l as Wn,m as bu}from"./chunks/chunk-GCH6QGO3.js";import{a as hi,b as _u,c as mi,d as Ru,e as Ce,f as Ks}from"./chunks/chunk-EHPYMRI5.js";import{$ as Ze,$a as ru,A as Hl,B as ti,C as sr,Ca as Zl,D as Ol,E as Ns,Ea as Dn,F as Nl,G as ni,H as ar,Ha as Yl,I as Bl,Ia as Vs,J as zt,Ja as Un,K as Ft,Ka as Ot,L as Cn,La as xt,M as Je,Ma as Ql,N as gt,Na as Jl,O as P,Oa as Us,P as oi,Pa as Ws,Q as Bs,Qa as Gs,R as zs,Ra as eu,S as ko,Sa as tu,T as io,Ta as js,U as Tt,Ua as li,Va as nu,W as cr,Wa as ui,X as je,Xa as ou,Y as at,Ya as fi,Z as Yt,Za as Co,_ as zl,_a as ao,a as oo,aa as bt,ab as Do,b as ro,ba as so,bb as iu,c as Sl,ca as Po,cb as su,d as rr,da as Vt,db as au,e as Al,ea as Fs,eb as ur,f as Mt,fa as cn,fb as Io,g as ir,ga as lr,gb as fr,h as Qr,ha as ri,hb as cu,i as _l,j as Jr,jb as lu,k as Is,ka as Fl,kb as dr,l as _o,la as St,lb as pr,m as Rl,ma as We,mb as uu,n as Ls,na as Vl,nb as fu,o as Hs,oa as Ul,p as kl,pa as Wl,q as ei,qa as ii,r as yn,ra as si,s as Pl,sa as Gl,t as Cl,ta as jl,u as Ro,ua as ql,v as Dl,va as $l,w as Il,wa as Kl,x as Pn,xa as Xl,y as Ll,ya as ai,z as Os,za as ci}from"./chunks/chunk-ISXNNX5Q.js";import{b as xu,c as wu,d as Eu,e as $s,f as vu,g as Mu,h as pi,i as Tu,j as Su,k as Au}from"./chunks/chunk-ZGVW3PNK.js";var Hu={type:"change"},ea={type:"start"},Nu={type:"end"},yi=new Fl,Ou=new lr,mh=Math.cos(70*Cn.DEG2RAD),wt=new P,Ut=2*Math.PI,Ge={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Js=1e-6,bi=class extends lu{constructor(e,n=null){super(e,n),this.state=Ge.NONE,this.target=new P,this.cursor=new P,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:oo.ROTATE,MIDDLE:oo.DOLLY,RIGHT:oo.PAN},this.touches={ONE:ro.ROTATE,TWO:ro.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new P,this._lastQuaternion=new gt,this._lastTargetPosition=new P,this._quat=new gt().setFromUnitVectors(e.up,new P(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new fr,this._sphericalDelta=new fr,this._scale=1,this._panOffset=new P,this._rotateStart=new Je,this._rotateEnd=new Je,this._rotateDelta=new Je,this._panStart=new Je,this._panEnd=new Je,this._panDelta=new Je,this._dollyStart=new Je,this._dollyEnd=new Je,this._dollyDelta=new Je,this._dollyDirection=new P,this._mouse=new Je,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=yh.bind(this),this._onPointerDown=gh.bind(this),this._onPointerUp=bh.bind(this),this._onContextMenu=Sh.bind(this),this._onMouseWheel=Eh.bind(this),this._onKeyDown=vh.bind(this),this._onTouchStart=Mh.bind(this),this._onTouchMove=Th.bind(this),this._onMouseDown=xh.bind(this),this._onMouseMove=wh.bind(this),this._interceptControlDown=Ah.bind(this),this._interceptControlUp=_h.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=Ge.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Hu),this.update(),this.state=Ge.NONE}pan(e,n){this._pan(e,n),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let n=this.object.position;wt.copy(n).sub(this.target),wt.applyQuaternion(this._quat),this._spherical.setFromVector3(wt),this.autoRotate&&this.state===Ge.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let o=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(o)&&isFinite(r)&&(o<-Math.PI?o+=Ut:o>Math.PI&&(o-=Ut),r<-Math.PI?r+=Ut:r>Math.PI&&(r-=Ut),o<=r?this._spherical.theta=Math.max(o,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(o+r)/2?Math.max(o,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let s=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=s!=this._spherical.radius}if(wt.setFromSpherical(this._spherical),wt.applyQuaternion(this._quatInverse),n.copy(this.target).add(wt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let s=null;if(this.object.isPerspectiveCamera){let a=wt.length();s=this._clampDistance(a*this._scale);let l=a-s;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),i=!!l}else if(this.object.isOrthographicCamera){let a=new P(this._mouse.x,this._mouse.y,0);a.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=l!==this.object.zoom;let u=new P(this._mouse.x,this._mouse.y,0);u.unproject(this.object),this.object.position.sub(u).add(a),this.object.updateMatrixWorld(),s=wt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;s!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position):(yi.origin.copy(this.object.position),yi.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(yi.direction))<mh?this.object.lookAt(this.target):(Ou.setFromNormalAndCoplanarPoint(this.object.up,this.target),yi.intersectPlane(Ou,this.target))))}else if(this.object.isOrthographicCamera){let s=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),s!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>Js||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Js||this._lastTargetPosition.distanceToSquared(this.target)>Js?(this.dispatchEvent(Hu),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Ut/60*this.autoRotateSpeed*e:Ut/60/60*this.autoRotateSpeed}_getZoomScale(e){let n=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*n)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,n){wt.setFromMatrixColumn(n,0),wt.multiplyScalar(-e),this._panOffset.add(wt)}_panUp(e,n){this.screenSpacePanning===!0?wt.setFromMatrixColumn(n,1):(wt.setFromMatrixColumn(n,0),wt.crossVectors(this.object.up,wt)),wt.multiplyScalar(e),this._panOffset.add(wt)}_pan(e,n){let o=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;wt.copy(r).sub(this.target);let i=wt.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/o.clientHeight,this.object.matrix),this._panUp(2*n*i/o.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/o.clientWidth,this.object.matrix),this._panUp(n*(this.object.top-this.object.bottom)/this.object.zoom/o.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,n){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let o=this.domElement.getBoundingClientRect(),r=e-o.left,i=n-o.top,s=o.width,a=o.height;this._mouse.x=r/s*2-1,this._mouse.y=-(i/a)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let n=this.domElement;this._rotateLeft(Ut*this._rotateDelta.x/n.clientHeight),this._rotateUp(Ut*this._rotateDelta.y/n.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let n=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Ut*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),n=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Ut*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),n=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Ut*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),n=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Ut*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),n=!0;break}n&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),o=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateStart.set(o,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),o=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._panStart.set(o,r)}}_handleTouchStartDolly(e){let n=this._getSecondPointerPosition(e),o=e.pageX-n.x,r=e.pageY-n.y,i=Math.sqrt(o*o+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let o=this._getSecondPointerPosition(e),r=.5*(e.pageX+o.x),i=.5*(e.pageY+o.y);this._rotateEnd.set(r,i)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let n=this.domElement;this._rotateLeft(Ut*this._rotateDelta.x/n.clientHeight),this._rotateUp(Ut*this._rotateDelta.y/n.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),o=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._panEnd.set(o,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let n=this._getSecondPointerPosition(e),o=e.pageX-n.x,r=e.pageY-n.y,i=Math.sqrt(o*o+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let s=(e.pageX+n.x)*.5,a=(e.pageY+n.y)*.5;this._updateZoomParameters(s,a)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let n=0;n<this._pointers.length;n++)if(this._pointers[n]==e.pointerId){this._pointers.splice(n,1);return}}_isTrackingPointer(e){for(let n=0;n<this._pointers.length;n++)if(this._pointers[n]==e.pointerId)return!0;return!1}_trackPointer(e){let n=this._pointerPositions[e.pointerId];n===void 0&&(n=new Je,this._pointerPositions[e.pointerId]=n),n.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let n=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[n]}_customWheelEvent(e){let n=e.deltaMode,o={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(n){case 1:o.deltaY*=16;break;case 2:o.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(o.deltaY*=10),o}};function gh(t){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(t.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(t)&&(this._addPointer(t),t.pointerType==="touch"?this._onTouchStart(t):this._onMouseDown(t),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function yh(t){this.enabled!==!1&&(t.pointerType==="touch"?this._onTouchMove(t):this._onMouseMove(t))}function bh(t){switch(this._removePointer(t),this._pointers.length){case 0:this.domElement.releasePointerCapture(t.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Nu),this.state=Ge.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],n=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:n.x,pageY:n.y});break}}function xh(t){let e;switch(t.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case oo.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(t),this.state=Ge.DOLLY;break;case oo.ROTATE:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=Ge.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=Ge.ROTATE}break;case oo.PAN:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=Ge.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=Ge.PAN}break;default:this.state=Ge.NONE}this.state!==Ge.NONE&&this.dispatchEvent(ea)}function wh(t){switch(this.state){case Ge.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(t);break;case Ge.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(t);break;case Ge.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(t);break}}function Eh(t){this.enabled===!1||this.enableZoom===!1||this.state!==Ge.NONE||(t.preventDefault(),this.dispatchEvent(ea),this._handleMouseWheel(this._customWheelEvent(t)),this.dispatchEvent(Nu))}function vh(t){this.enabled!==!1&&this._handleKeyDown(t)}function Mh(t){switch(this._trackPointer(t),this._pointers.length){case 1:switch(this.touches.ONE){case ro.ROTATE:if(this.enableRotate===!1){this.state=Ge.NONE;break}this._handleTouchStartRotate(t),this.state=Ge.TOUCH_ROTATE;break;case ro.PAN:if(this.enablePan===!1){this.state=Ge.NONE;break}this._handleTouchStartPan(t),this.state=Ge.TOUCH_PAN;break;default:this.state=Ge.NONE}break;case 2:switch(this.touches.TWO){case ro.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(t),this.state=Ge.TOUCH_DOLLY_PAN;break;case ro.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(t),this.state=Ge.TOUCH_DOLLY_ROTATE;break;default:this.state=Ge.NONE}break;default:this.state=Ge.NONE}this.state!==Ge.NONE&&this.dispatchEvent(ea)}function Th(t){switch(this._trackPointer(t),this.state){case Ge.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(t),this.update();break;case Ge.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(t),this.update();break;case Ge.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(t),this.update();break;case Ge.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(t),this.update();break;default:this.state=Ge.NONE}}function Sh(t){this.enabled!==!1&&t.preventDefault()}function Ah(t){t.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function _h(t){t.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var xi=class extends Yt{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new ci;e.deleteAttribute("uv");let n=new Ot({side:Al}),o=new Ot,r=new fi(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new We(e,n);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let s=new si(e,o,6),a=new cr;a.position.set(-10.906,2.009,1.846),a.rotation.set(0,-.195,0),a.scale.set(2.328,7.905,4.651),a.updateMatrix(),s.setMatrixAt(0,a.matrix),a.position.set(-5.607,-.754,-.758),a.rotation.set(0,.994,0),a.scale.set(1.97,1.534,3.955),a.updateMatrix(),s.setMatrixAt(1,a.matrix),a.position.set(6.167,.857,7.803),a.rotation.set(0,.561,0),a.scale.set(3.927,6.285,3.687),a.updateMatrix(),s.setMatrixAt(2,a.matrix),a.position.set(-2.017,.018,6.124),a.rotation.set(0,.333,0),a.scale.set(2.002,4.566,2.064),a.updateMatrix(),s.setMatrixAt(3,a.matrix),a.position.set(2.291,-.756,-2.621),a.rotation.set(0,-.286,0),a.scale.set(1.546,1.552,1.496),a.updateMatrix(),s.setMatrixAt(4,a.matrix),a.position.set(-2.193,-.369,-5.547),a.rotation.set(0,.516,0),a.scale.set(3.875,3.487,2.986),a.updateMatrix(),s.setMatrixAt(5,a.matrix),this.add(s);let l=new We(e,Lo(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let u=new We(e,Lo(50));u.position.set(-16.109,18.021,-8.207),u.scale.set(.1,2.425,2.751),this.add(u);let f=new We(e,Lo(17));f.position.set(14.904,12.198,-1.832),f.scale.set(.15,4.265,6.331),this.add(f);let p=new We(e,Lo(43));p.position.set(-.462,8.89,14.52),p.scale.set(4.38,5.441,.088),this.add(p);let h=new We(e,Lo(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let m=new We(e,Lo(100));m.position.set(0,20,0),m.scale.set(1,.1,1),this.add(m)}dispose(){let e=new Set;this.traverse(n=>{n.isMesh&&(e.add(n.geometry),e.add(n.material))});for(let n of e)n.dispose()}};function Lo(t){return new Ql({color:0,emissive:16777215,emissiveIntensity:t})}function zu(t,e=!1){let n=t[0].index!==null,o=new Set(Object.keys(t[0].attributes)),r=new Set(Object.keys(t[0].morphAttributes)),i={},s={},a=t[0].morphTargetsRelative,l=new Vt;l.morphTargetsRelative=a;let u=0;for(let f=0;f<t.length;++f){let p=t[f],h=0,m=0;if(n!==(p.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let y in p.attributes){if(!o.has(y))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have compatible attributes; make sure "'+y+'" attribute exists among all geometries, or in none of them.'),null;i[y]===void 0&&(i[y]=[]),i[y].push(p.attributes[y]),h++}if(h!==o.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of attributes."),null;if(a!==p.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let y in p.morphAttributes){if(!r.has(y))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+".  .morphAttributes must be consistent throughout all geometries."),null;if(p.morphAttributes[y].length!==t[0].morphAttributes[y].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have the same number of morph targets for the "'+y+'" morph attribute.'),null;s[y]===void 0&&(s[y]=[]),s[y].push(p.morphAttributes[y]),m++}if(m!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of morph attributes."),null;if(e){let y;if(n)y=p.index.count;else if(p.attributes.position!==void 0)y=p.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". The geometry must have either an index or a position attribute"),null;l.addGroup(u,y,f),u+=y}}if(n){let f=0,p=[];for(let h=0;h<t.length;++h){let m=t[h].index;for(let y=0;y<m.count;++y)p.push(m.getX(y)+f);f+=t[h].attributes.position.count}l.setIndex(p)}for(let f in i){let p=Bu(i[f]);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" attribute."),null;l.setAttribute(f,p)}for(let f in s){let p=s[f][0].length;if(p!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[f]=[];for(let h=0;h<p;++h){let m=[];for(let g=0;g<s[f].length;++g)m.push(s[f][g][h]);let y=Bu(m);if(!y)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" morphAttribute."),null;l.morphAttributes[f].push(y)}}}return l}function Bu(t){let e,n,o,r=-1,i=0;for(let u=0;u<t.length;++u){let f=t[u];if(e===void 0&&(e=f.array.constructor),e!==f.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(n===void 0&&(n=f.itemSize),n!==f.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(o===void 0&&(o=f.normalized),o!==f.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=f.gpuType),r!==f.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;i+=f.count*n}let s=new e(i),a=new bt(s,n,o),l=0;for(let u=0;u<t.length;++u){let f=t[u];if(f.isInterleavedBufferAttribute){let p=l/n;for(let h=0,m=f.count;h<m;h++)for(let y=0;y<n;y++){let g=f.getComponent(h,y);a.setComponent(h+p,y,g)}}else s.set(f.array,l);l+=f.count*n}return r!==void 0&&(a.gpuType=r),a}function ta(t,e){if(e===Nl)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),t;if(e===ar||e===ni){let n=t.getIndex();if(n===null){let i=[],s=t.getAttribute("position");if(s!==void 0){for(let a=0;a<s.count;a++)i.push(a);t.setIndex(i),n=t.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),t}let o=n.count-2,r=[];if(e===ar)for(let i=1;i<=o;i++)r.push(n.getX(0)),r.push(n.getX(i)),r.push(n.getX(i+1));else for(let i=0;i<o;i++)i%2===0?(r.push(n.getX(i)),r.push(n.getX(i+1)),r.push(n.getX(i+2))):(r.push(n.getX(i+2)),r.push(n.getX(i+1)),r.push(n.getX(i)));return r.length/3!==o&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),t.setIndex(r),t.clearGroups(),t}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),t}function Fu(t){let e=new Map,n=new Map,o=t.clone();return Vu(t,o,function(r,i){e.set(i,r),n.set(r,i)}),o.traverse(function(r){if(!r.isSkinnedMesh)return;let i=r,s=e.get(r),a=s.skeleton.bones;i.skeleton=s.skeleton.clone(),i.bindMatrix.copy(s.bindMatrix),i.skeleton.bones=a.map(function(l){return n.get(l)}),i.bind(i.skeleton,i.bindMatrix)}),o}function Vu(t,e,n){n(t,e);for(let o=0;o<t.children.length;o++)Vu(t.children[o],e.children[o],n)}var In=class extends tu{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(n){return new ca(n)}),this.register(function(n){return new la(n)}),this.register(function(n){return new ua(n)}),this.register(function(n){return new xa(n)}),this.register(function(n){return new wa(n)}),this.register(function(n){return new Ea(n)}),this.register(function(n){return new da(n)}),this.register(function(n){return new pa(n)}),this.register(function(n){return new ha(n)}),this.register(function(n){return new ma(n)}),this.register(function(n){return new aa(n)}),this.register(function(n){return new ga(n)}),this.register(function(n){return new fa(n)}),this.register(function(n){return new ba(n)}),this.register(function(n){return new ya(n)}),this.register(function(n){return new ia(n)}),this.register(function(n){return new wi(n,ke.EXT_MESHOPT_COMPRESSION)}),this.register(function(n){return new wi(n,ke.KHR_MESHOPT_COMPRESSION)}),this.register(function(n){return new va(n)})}load(e,n,o,r){let i=this,s;if(this.resourcePath!=="")s=this.resourcePath;else if(this.path!==""){let u=Do.extractUrlBase(e);s=Do.resolveURL(u,this.path)}else s=Do.extractUrlBase(e);this.manager.itemStart(e);let a=function(u){r?r(u):console.error(u),i.manager.itemError(e),i.manager.itemEnd(e)},l=new js(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(u){try{i.parse(u,s,function(f){n(f),i.manager.itemEnd(e)},a)}catch(f){a(f)}},o,a)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,n,o,r){let i,s={},a={},l=new TextDecoder;if(typeof e=="string")i=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===qu){try{s[ke.KHR_BINARY_GLTF]=new Ma(e)}catch(p){r&&r(p);return}i=JSON.parse(s[ke.KHR_BINARY_GLTF].content)}else i=JSON.parse(l.decode(e));else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let u=new Pa(i,{path:n||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});u.fileLoader.setRequestHeader(this.requestHeader);for(let f=0;f<this.pluginCallbacks.length;f++){let p=this.pluginCallbacks[f](u);p.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),a[p.name]=p,s[p.name]=!0}if(i.extensionsUsed)for(let f=0;f<i.extensionsUsed.length;++f){let p=i.extensionsUsed[f],h=i.extensionsRequired||[];switch(p){case ke.KHR_MATERIALS_UNLIT:s[p]=new sa;break;case ke.KHR_DRACO_MESH_COMPRESSION:s[p]=new Ta(i,this.dracoLoader);break;case ke.KHR_TEXTURE_TRANSFORM:s[p]=new Sa;break;case ke.KHR_MESH_QUANTIZATION:s[p]=new Aa;break;default:h.indexOf(p)>=0&&a[p]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+p+'".')}}u.setExtensions(s),u.setPlugins(a),u.parse(o,r)}parseAsync(e,n){let o=this;return new Promise(function(r,i){o.parse(e,n,r,i)})}};function Rh(){let t={};return{get:function(e){return t[e]},add:function(e,n){t[e]=n},remove:function(e){delete t[e]},removeAll:function(){t={}}}}function ct(t,e,n){let o=t.json.materials[e];return o.extensions&&o.extensions[n]?o.extensions[n]:null}var ke={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},ia=class{constructor(e){this.parser=e,this.name=ke.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,n=this.parser.json.nodes||[];for(let o=0,r=n.length;o<r;o++){let i=n[o];i.extensions&&i.extensions[this.name]&&i.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,i.extensions[this.name].light)}}_loadLight(e){let n=this.parser,o="light:"+e,r=n.cache.get(o);if(r)return r;let i=n.json,l=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],u,f=new at(16777215);l.color!==void 0&&f.setRGB(l.color[0],l.color[1],l.color[2],Ft);let p=l.range!==void 0?l.range:0;switch(l.type){case"directional":u=new ao(f),u.target.position.set(0,0,-1),u.add(u.target);break;case"point":u=new fi(f),u.distance=p;break;case"spot":u=new ou(f),u.distance=p,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,u.angle=l.spot.outerConeAngle,u.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,u.target.position.set(0,0,-1),u.add(u.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return u.position.set(0,0,0),bn(u,l),l.intensity!==void 0&&(u.intensity=l.intensity),u.name=n.createUniqueName(l.name||"light_"+e),r=Promise.resolve(u),n.cache.add(o,r),r}getDependency(e,n){if(e==="light")return this._loadLight(n)}createNodeAttachment(e){let n=this,o=this.parser,i=o.json.nodes[e],a=(i.extensions&&i.extensions[this.name]||{}).light;return a===void 0?null:this._loadLight(a).then(function(l){return o._getNodeRef(n.cache,a,l)})}},sa=class{constructor(){this.name=ke.KHR_MATERIALS_UNLIT}getMaterialType(){return St}extendParams(e,n,o){let r=[];e.color=new at(1,1,1),e.opacity=1;let i=n.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let s=i.baseColorFactor;e.color.setRGB(s[0],s[1],s[2],Ft),e.opacity=s[3]}i.baseColorTexture!==void 0&&r.push(o.assignTexture(e,"map",i.baseColorTexture,zt))}return Promise.all(r)}},aa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);return o===null||o.emissiveStrength!==void 0&&(n.emissiveIntensity=o.emissiveStrength),Promise.resolve()}},ca=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];if(o.clearcoatFactor!==void 0&&(n.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(n,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(n.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(n,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(n,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let i=o.clearcoatNormalTexture.scale;n.clearcoatNormalScale=new Je(i,i)}return Promise.all(r)}},la=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return n.diffuseRoughness=o.diffuseRoughnessFactor!==void 0?o.diffuseRoughnessFactor:0,o.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(n,"diffuseRoughnessMap",o.diffuseRoughnessTexture)),Promise.all(r)}},ua=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_DISPERSION}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);return o===null||(n.dispersion=o.dispersion!==void 0?o.dispersion:0),Promise.resolve()}},fa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return o.iridescenceFactor!==void 0&&(n.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(n,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(n.iridescenceIOR=o.iridescenceIor),o.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(n,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},da=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_SHEEN}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];if(n.sheenColor=new at(0,0,0),n.sheenRoughness=0,n.sheen=1,o.sheenColorFactor!==void 0){let i=o.sheenColorFactor;n.sheenColor.setRGB(i[0],i[1],i[2],Ft)}return o.sheenRoughnessFactor!==void 0&&(n.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(n,"sheenColorMap",o.sheenColorTexture,zt)),o.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(n,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},pa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return o.transmissionFactor!==void 0&&(n.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(n,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},ha=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_VOLUME}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];n.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(n,"thicknessMap",o.thicknessTexture)),n.attenuationDistance=o.attenuationDistance||1/0;let i=o.attenuationColor||[1,1,1];return n.attenuationColor=new at().setRGB(i[0],i[1],i[2],Ft),Promise.all(r)}},ma=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_IOR}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);return o===null||(n.ior=o.ior!==void 0?o.ior:1.5,n.ior===0&&(n.ior=1e3)),Promise.resolve()}},ga=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_SPECULAR}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];n.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(this.parser.assignTexture(n,"specularIntensityMap",o.specularTexture));let i=o.specularColorFactor||[1,1,1];return n.specularColor=new at().setRGB(i[0],i[1],i[2],Ft),o.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(n,"specularColorMap",o.specularColorTexture,zt)),Promise.all(r)}},ya=class{constructor(e){this.parser=e,this.name=ke.EXT_MATERIALS_BUMP}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return n.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(this.parser.assignTexture(n,"bumpMap",o.bumpTexture)),Promise.all(r)}},ba=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return ct(this.parser,e,this.name)!==null?xt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return o.anisotropyStrength!==void 0&&(n.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(n.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(n,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},xa=class{constructor(e){this.parser=e,this.name=ke.KHR_TEXTURE_BASISU}loadTexture(e){let n=this.parser,o=n.json,r=o.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],s=n.options.ktx2Loader;if(!s){if(o.extensionsRequired&&o.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return n.loadTextureImage(e,i.source,s)}},wa=class{constructor(e){this.parser=e,this.name=ke.EXT_TEXTURE_WEBP}loadTexture(e){let n=this.name,o=this.parser,r=o.json,i=r.textures[e];if(!i.extensions||!i.extensions[n])return null;let s=i.extensions[n],a=r.images[s.source],l=o.textureLoader;if(a.uri){let u=o.options.manager.getHandler(a.uri);u!==null&&(l=u)}return o.loadTextureImage(e,s.source,l)}},Ea=class{constructor(e){this.parser=e,this.name=ke.EXT_TEXTURE_AVIF}loadTexture(e){let n=this.name,o=this.parser,r=o.json,i=r.textures[e];if(!i.extensions||!i.extensions[n])return null;let s=i.extensions[n],a=r.images[s.source],l=o.textureLoader;if(a.uri){let u=o.options.manager.getHandler(a.uri);u!==null&&(l=u)}return o.loadTextureImage(e,s.source,l)}},wi=class{constructor(e,n){this.name=n,this.parser=e}loadBufferView(e){let n=this.parser.json,o=n.bufferViews[e];if(o.extensions&&o.extensions[this.name]){let r=o.extensions[this.name],i=this.parser.getDependency("buffer",r.buffer),s=this.parser.options.meshoptDecoder;if(!s||!s.supported){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return i.then(function(a){let l=r.byteOffset||0,u=r.byteLength||0,f=r.count,p=r.byteStride,h=new Uint8Array(a,l,u);return s.decodeGltfBufferAsync?s.decodeGltfBufferAsync(f,p,h,r.mode,r.filter).then(function(m){return m.buffer}):s.ready.then(function(){let m=new ArrayBuffer(f*p);return s.decodeGltfBuffer(new Uint8Array(m),f,p,h,r.mode,r.filter),m})})}else return null}},va=class{constructor(e){this.name=ke.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let n=this.parser.json,o=n.nodes[e];if(!o.extensions||!o.extensions[this.name]||o.mesh===void 0)return null;let r=n.meshes[o.mesh];for(let u of r.primitives)if(u.mode!==Qt.TRIANGLES&&u.mode!==Qt.TRIANGLE_STRIP&&u.mode!==Qt.TRIANGLE_FAN&&u.mode!==void 0)return null;let s=o.extensions[this.name].attributes,a=[],l={};for(let u in s)a.push(this.parser.getDependency("accessor",s[u]).then(f=>(l[u]=f,l[u])));return a.length<1?null:(a.push(this.parser.createNodeMesh(e)),Promise.all(a).then(u=>{let f=u.pop(),p=f.isGroup?f.children:[f],h=u[0].count,m=[];for(let y of p){let g=new Tt,v=new P,x=new gt,T=new P(1,1,1),S=new si(y.geometry,y.material,h);for(let _=0;_<h;_++)l.TRANSLATION&&v.fromBufferAttribute(l.TRANSLATION,_),l.ROTATION&&x.fromBufferAttribute(l.ROTATION,_),l.SCALE&&T.fromBufferAttribute(l.SCALE,_),S.setMatrixAt(_,g.compose(v,x,T));let M=null;for(let _ in l)if(_==="_COLOR_0"){let H=l[_];S.instanceColor=new ii(H.array,H.itemSize,H.normalized)}else if(_!=="TRANSLATION"&&_!=="ROTATION"&&_!=="SCALE"){if(M===null){let O=S.geometry;M=new Vt,M.name=O.name;for(let B in O.attributes)M.setAttribute(B,O.attributes[B]);for(let B in O.morphAttributes)M.morphAttributes[B]=O.morphAttributes[B];O.index!==null&&M.setIndex(O.index),M.morphTargetsRelative=O.morphTargetsRelative;for(let B of O.groups)M.addGroup(B.start,B.count,B.materialIndex);O.boundingBox!==null&&(M.boundingBox=O.boundingBox.clone()),O.boundingSphere!==null&&(M.boundingSphere=O.boundingSphere.clone()),M.drawRange.start=O.drawRange.start,M.drawRange.count=O.drawRange.count,M.userData=Object.assign({},O.userData),S.geometry=M}let H=l[_];M.setAttribute(_,new ii(H.array,H.itemSize,H.normalized))}cr.prototype.copy.call(S,y),this.parser.assignFinalMaterial(S),m.push(S)}return f.isGroup?(f.clear(),f.add(...m),f):m[0]}))}},qu="glTF",hr=12,Uu={JSON:1313821514,BIN:5130562},Ma=class{constructor(e){this.name=ke.KHR_BINARY_GLTF,this.content=null,this.body=null;let n=new DataView(e,0,hr),o=new TextDecoder;if(this.header={magic:o.decode(new Uint8Array(e.slice(0,4))),version:n.getUint32(4,!0),length:n.getUint32(8,!0)},this.header.magic!==qu)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let r=this.header.length-hr,i=new DataView(e,hr),s=0;for(;s<r;){let a=i.getUint32(s,!0);s+=4;let l=i.getUint32(s,!0);if(s+=4,l===Uu.JSON){let u=new Uint8Array(e,hr+s,a);this.content=o.decode(u)}else if(l===Uu.BIN){let u=hr+s;this.body=e.slice(u,u+a)}s+=a}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},Ta=class{constructor(e,n){if(!n)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ke.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=n,this.dracoLoader.preload()}decodePrimitive(e,n){let o=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,s=e.extensions[this.name].attributes,a={},l={},u={};for(let f in s){let p=Ra[f]||f.toLowerCase();a[p]=s[f]}for(let f in e.attributes){let p=Ra[f]||f.toLowerCase();if(s[f]!==void 0){let h=o.accessors[e.attributes[f]],m=Ho[h.componentType];u[p]=m.name,l[p]=h.normalized===!0}}return n.getDependency("bufferView",i).then(function(f){return new Promise(function(p,h){r.decodeDracoFile(f,function(m){for(let y in m.attributes){let g=m.attributes[y],v=l[y];v!==void 0&&(g.normalized=v)}p(m)},a,u,Ft,h)})})}},Sa=class{constructor(){this.name=ke.KHR_TEXTURE_TRANSFORM}extendTexture(e,n){if((n.texCoord===void 0||n.texCoord===e.channel)&&n.offset===void 0&&n.rotation===void 0&&n.scale===void 0)return e;if(e=e.clone(),n.texCoord!==void 0&&(e.channel=n.texCoord),n.offset!==void 0&&e.offset.fromArray(n.offset),n.rotation!==void 0&&(e.rotation=n.rotation),n.scale!==void 0&&e.repeat.fromArray(n.scale),n.rotation!==void 0){let o=Math.cos(e.rotation),r=Math.sin(e.rotation);e.matrix.set(e.repeat.x*o,e.repeat.y*r,e.offset.x,-e.repeat.x*r,e.repeat.y*o,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},Aa=class{constructor(){this.name=ke.KHR_MESH_QUANTIZATION}},Ei=class extends Jl{constructor(e,n,o,r){super(e,n,o,r)}copySampleValue_(e){let n=this.resultBuffer,o=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let s=0;s!==r;s++)n[s]=o[i+s];return n}interpolate_(e,n,o,r){let i=this.resultBuffer,s=this.sampleValues,a=this.valueSize,l=a*2,u=a*3,f=r-n,p=(o-n)/f,h=p*p,m=h*p,y=e*u,g=y-u,v=-2*m+3*h,x=m-h,T=1-v,S=x-h+p;for(let M=0;M!==a;M++){let _=s[g+M+a],H=s[g+M+l]*f,O=s[y+M+a],B=s[y+M]*f;i[M]=T*_+S*H+v*O+x*B}return i}},kh=new gt,_a=class extends Ei{interpolate_(e,n,o,r){let i=super.interpolate_(e,n,o,r);return kh.fromArray(i).normalize().toArray(i),i}},Qt={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Ho={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Wu={9728:Ro,9729:Pn,9984:Dl,9985:Ll,9986:Il,9987:Os},Gu={33071:Pl,33648:Cl,10497:yn},na={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Ra={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},Gn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Ph={CUBICSPLINE:void 0,LINEAR:Ns,STEP:Ol},oa={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function Ch(t){return t.DefaultMaterial===void 0&&(t.DefaultMaterial=new Ot({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:rr})),t.DefaultMaterial}function co(t,e,n){for(let o in n.extensions)t[o]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[o]=n.extensions[o])}function bn(t,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(t.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Dh(t,e,n){let o=!1,r=!1,i=!1;for(let u=0,f=e.length;u<f;u++){let p=e[u];if(p.POSITION!==void 0&&(o=!0),p.NORMAL!==void 0&&(r=!0),p.COLOR_0!==void 0&&(i=!0),o&&r&&i)break}if(!o&&!r&&!i)return Promise.resolve(t);let s=[],a=[],l=[];for(let u=0,f=e.length;u<f;u++){let p=e[u];if(o){let h=p.POSITION!==void 0?n.getDependency("accessor",p.POSITION):t.attributes.position;s.push(h)}if(r){let h=p.NORMAL!==void 0?n.getDependency("accessor",p.NORMAL):t.attributes.normal;a.push(h)}if(i){let h=p.COLOR_0!==void 0?n.getDependency("accessor",p.COLOR_0):t.attributes.color;l.push(h)}}return Promise.all([Promise.all(s),Promise.all(a),Promise.all(l)]).then(function(u){let f=u[0],p=u[1],h=u[2];return o&&(t.morphAttributes.position=f),r&&(t.morphAttributes.normal=p),i&&(t.morphAttributes.color=h),t.morphTargetsRelative=!0,t})}function Ih(t,e){if(t.updateMorphTargets(),e.weights!==void 0)for(let n=0,o=e.weights.length;n<o;n++)t.morphTargetInfluences[n]=e.weights[n];if(e.extras&&Array.isArray(e.extras.targetNames)){let n=e.extras.targetNames;if(t.morphTargetInfluences.length===n.length){t.morphTargetDictionary={};for(let o=0,r=n.length;o<r;o++)t.morphTargetDictionary[n[o]]=o}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Lh(t){let e,n=t.extensions&&t.extensions[ke.KHR_DRACO_MESH_COMPRESSION];if(n?e="draco:"+n.bufferView+":"+n.indices+":"+ra(n.attributes):e=t.indices+":"+ra(t.attributes)+":"+t.mode,t.targets!==void 0)for(let o=0,r=t.targets.length;o<r;o++)e+=":"+ra(t.targets[o]);return e}function ra(t){let e="",n=Object.keys(t).sort();for(let o=0,r=n.length;o<r;o++)e+=n[o]+":"+t[n[o]]+";";return e}function ka(t){switch(t){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Hh(t){return t.search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?"image/jpeg":t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?"image/webp":t.search(/\.ktx2($|\?)/i)>0||t.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Oh=new Tt,Pa=class{constructor(e={},n={}){this.json=e,this.extensions={},this.plugins={},this.options=n,this.cache=new Rh,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let o=!1,r=-1,i=!1,s=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let a=navigator.userAgent;o=/^((?!chrome|android).)*safari/i.test(a)===!0;let l=a.match(/Version\/(\d+)/);r=o&&l?parseInt(l[1],10):-1,i=a.indexOf("Firefox")>-1,s=i?a.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||o&&r<17||i&&s<98?(this.textureLoader=new li(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new su(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new js(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,n){let o=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(s){return s._markDefs&&s._markDefs()}),Promise.all(this._invokeAll(function(s){return s.beforeRoot&&s.beforeRoot()})).then(function(){return Promise.all([o.getDependencies("scene"),o.getDependencies("animation"),o.getDependencies("camera")])}).then(function(s){let a={scene:s[0][r.scene||0],scenes:s[0],animations:s[1],cameras:s[2],asset:r.asset,parser:o,userData:{}};return co(i,a,r),bn(a,r),Promise.all(o._invokeAll(function(l){return l.afterRoot&&l.afterRoot(a)})).then(function(){for(let l of a.scenes)l.updateMatrixWorld();e(a)})}).catch(n)}_markDefs(){let e=this.json.nodes||[],n=this.json.skins||[],o=this.json.meshes||[];for(let r=0,i=n.length;r<i;r++){let s=n[r].joints;for(let a=0,l=s.length;a<l;a++)e[s[a]].isBone=!0}for(let r=0,i=e.length;r<i;r++){let s=e[r];s.mesh!==void 0&&(this._addNodeRef(this.meshCache,s.mesh),s.skin!==void 0&&(o[s.mesh].isSkinnedMesh=!0)),s.camera!==void 0&&this._addNodeRef(this.cameraCache,s.camera)}}_addNodeRef(e,n){n!==void 0&&(e.refs[n]===void 0&&(e.refs[n]=e.uses[n]=0),e.refs[n]++)}_getNodeRef(e,n,o){if(e.refs[n]<=1)return o;let r=o.clone(),i=(s,a)=>{let l=this.associations.get(s);l!=null&&this.associations.set(a,l);for(let[u,f]of s.children.entries())i(f,a.children[u])};return i(o,r),r.name+="_instance_"+e.uses[n]++,r}_invokeOne(e){let n=Object.values(this.plugins);n.push(this);for(let o=0;o<n.length;o++){let r=e(n[o]);if(r)return r}return null}_invokeAll(e){let n=Object.values(this.plugins);n.unshift(this);let o=[];for(let r=0;r<n.length;r++){let i=e(n[r]);i&&o.push(i)}return o}getDependency(e,n){let o=e+":"+n,r=this.cache.get(o);if(!r){switch(e){case"scene":r=this.loadScene(n);break;case"node":r=this._invokeOne(function(i){return i.loadNode&&i.loadNode(n)});break;case"mesh":r=this._invokeOne(function(i){return i.loadMesh&&i.loadMesh(n)});break;case"accessor":r=this.loadAccessor(n);break;case"bufferView":r=this._invokeOne(function(i){return i.loadBufferView&&i.loadBufferView(n)});break;case"buffer":r=this.loadBuffer(n);break;case"material":r=this._invokeOne(function(i){return i.loadMaterial&&i.loadMaterial(n)});break;case"texture":r=this._invokeOne(function(i){return i.loadTexture&&i.loadTexture(n)});break;case"skin":r=this.loadSkin(n);break;case"animation":r=this._invokeOne(function(i){return i.loadAnimation&&i.loadAnimation(n)});break;case"camera":r=this.loadCamera(n);break;default:if(r=this._invokeOne(function(i){return i!=this&&i.getDependency&&i.getDependency(e,n)}),!r)throw new Error("Unknown type: "+e);break}this.cache.add(o,r)}return r}getDependencies(e){let n=this.cache.get(e);if(!n){let o=this,r=this.json[e+(e==="mesh"?"es":"s")]||[];n=Promise.all(r.map(function(i,s){return o.getDependency(e,s)})),this.cache.add(e,n)}return n}loadBuffer(e){let n=this.json.buffers[e],o=this.fileLoader;if(n.type&&n.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+n.type+" buffer type is not supported.");if(n.uri===void 0&&e===0)return Promise.resolve(this.extensions[ke.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(i,s){o.load(Do.resolveURL(n.uri,r.path),i,void 0,function(){s(new Error('THREE.GLTFLoader: Failed to load buffer "'+n.uri+'".'))})})}loadBufferView(e){let n=this.json.bufferViews[e];return this.getDependency("buffer",n.buffer).then(function(o){let r=n.byteLength||0,i=n.byteOffset||0;return o.slice(i,i+r)})}loadAccessor(e){let n=this,o=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let s=na[r.type],a=Ho[r.componentType],l=r.normalized===!0,u=new a(r.count*s);return Promise.resolve(new bt(u,s,l))}let i=[];return r.bufferView!==void 0?i.push(this.getDependency("bufferView",r.bufferView)):i.push(null),r.sparse!==void 0&&(i.push(this.getDependency("bufferView",r.sparse.indices.bufferView)),i.push(this.getDependency("bufferView",r.sparse.values.bufferView))),Promise.all(i).then(function(s){let a=s[0],l=na[r.type],u=Ho[r.componentType],f=u.BYTES_PER_ELEMENT,p=f*l,h=r.byteOffset||0,m=r.bufferView!==void 0?o.bufferViews[r.bufferView].byteStride:void 0,y=r.normalized===!0,g,v;if(m&&m!==p){let x=Math.floor(h/m),T="InterleavedBuffer:"+r.bufferView+":"+r.componentType+":"+x+":"+r.count,S=n.cache.get(T);S||(g=new u(a,x*m,r.count*m/f),S=new Fs(g,m/f),n.cache.add(T,S)),v=new cn(S,l,h%m/f,y)}else a===null?g=new u(r.count*l):g=new u(a,h,r.count*l),v=new bt(g,l,y);if(r.sparse!==void 0){let x=na.SCALAR,T=Ho[r.sparse.indices.componentType],S=r.sparse.indices.byteOffset||0,M=r.sparse.values.byteOffset||0,_=new T(s[1],S,r.sparse.count*x),H=new u(s[2],M,r.sparse.count*l);a!==null&&(v=new bt(v.array.slice(),v.itemSize,v.normalized)),v.normalized=!1;for(let O=0,B=_.length;O<B;O++){let Z=_[O];if(v.setX(Z,H[O*l]),l>=2&&v.setY(Z,H[O*l+1]),l>=3&&v.setZ(Z,H[O*l+2]),l>=4&&v.setW(Z,H[O*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}v.normalized=y}return v})}loadTexture(e){let n=this.json,o=this.options,i=n.textures[e].source,s=n.images[i],a=this.textureLoader;if(s.uri){let l=o.manager.getHandler(s.uri);l!==null&&(a=l)}return this.loadTextureImage(e,i,a)}loadTextureImage(e,n,o){let r=this,i=this.json,s=i.textures[e],a=i.images[n],l=(a.uri||a.bufferView)+":"+s.sampler;if(this.textureCache[l])return this.textureCache[l];let u=this.loadImageSource(n,o).then(function(f){f.flipY=!1,f.name=s.name||a.name||"",f.name===""&&typeof a.uri=="string"&&a.uri.startsWith("data:image/")===!1&&(f.name=a.uri);let h=(i.samplers||{})[s.sampler]||{};return f.magFilter=Wu[h.magFilter]||Pn,f.minFilter=Wu[h.minFilter]||Os,f.wrapS=Gu[h.wrapS]||yn,f.wrapT=Gu[h.wrapT]||yn,f.generateMipmaps=!f.isCompressedTexture&&f.minFilter!==Ro&&f.minFilter!==Pn,r.associations.set(f,{textures:e}),f}).catch(function(){return null});return this.textureCache[l]=u,u}loadImageSource(e,n){let o=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());let s=r.images[e],a=self.URL||self.webkitURL,l=s.uri||"",u=!1,f;if(n.isKTX2Loader===!0&&s.bufferView!==void 0)f=o.getDependency("bufferView",s.bufferView).then(function(h){return new Promise(function(m,y){n.parse(h,m,y)})});else{if(s.bufferView!==void 0)l=o.getDependency("bufferView",s.bufferView).then(function(h){u=!0;let m=new Blob([h],{type:s.mimeType});return l=a.createObjectURL(m),l});else if(s.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");f=Promise.resolve(l).then(function(h){return new Promise(function(m,y){let g=m;n.isImageBitmapLoader===!0&&(g=function(v){let x=new zs(v);x.needsUpdate=!0,m(x)}),n.load(Do.resolveURL(h,i.path),g,void 0,y)})})}let p=f.then(function(h){return u===!0&&a.revokeObjectURL(l),bn(h,s),h.userData.mimeType=s.mimeType||Hh(s.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=p,p}assignTexture(e,n,o,r){let i=this;return this.getDependency("texture",o.index).then(function(s){if(!s)return null;if(o.texCoord!==void 0&&o.texCoord>0&&(s=s.clone(),s.channel=o.texCoord),i.extensions[ke.KHR_TEXTURE_TRANSFORM]){let a=o.extensions!==void 0?o.extensions[ke.KHR_TEXTURE_TRANSFORM]:void 0;if(a){let l=i.associations.get(s);s=i.extensions[ke.KHR_TEXTURE_TRANSFORM].extendTexture(s,a),i.associations.set(s,l)}}return r!==void 0&&(s.colorSpace=r),e[n]=s,s})}assignFinalMaterial(e){let n=e.geometry,o=e.material,r=n.attributes.tangent===void 0,i=n.attributes.color!==void 0,s=n.attributes.normal===void 0;if(e.isPoints){let a="PointsMaterial:"+o.uuid,l=this.cache.get(a);l||(l=new Kl,ri.prototype.copy.call(l,o),l.color.copy(o.color),l.map=o.map,l.sizeAttenuation=!1,this.cache.add(a,l)),o=l}else if(e.isLine){let a="LineBasicMaterial:"+o.uuid,l=this.cache.get(a);l||(l=new Gl,ri.prototype.copy.call(l,o),l.color.copy(o.color),l.map=o.map,this.cache.add(a,l)),o=l}if(r||i||s){let a="ClonedMaterial:"+o.uuid+":";r&&(a+="derivative-tangents:"),i&&(a+="vertex-colors:"),s&&(a+="flat-shading:");let l=this.cache.get(a);l||(l=o.clone(),i&&(l.vertexColors=!0),s&&(l.flatShading=!0),r&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(a,l),this.associations.set(l,this.associations.get(o))),o=l}e.material=o}getMaterialType(){return Ot}loadMaterial(e){let n=this,o=this.json,r=this.extensions,i=o.materials[e],s,a={},l=i.extensions||{},u=[];if(l[ke.KHR_MATERIALS_UNLIT]){let p=r[ke.KHR_MATERIALS_UNLIT];s=p.getMaterialType(),u.push(p.extendParams(a,i,n))}else{let p=i.pbrMetallicRoughness||{};if(a.color=new at(1,1,1),a.opacity=1,Array.isArray(p.baseColorFactor)){let h=p.baseColorFactor;a.color.setRGB(h[0],h[1],h[2],Ft),a.opacity=h[3]}p.baseColorTexture!==void 0&&u.push(n.assignTexture(a,"map",p.baseColorTexture,zt)),a.metalness=p.metallicFactor!==void 0?p.metallicFactor:1,a.roughness=p.roughnessFactor!==void 0?p.roughnessFactor:1,p.metallicRoughnessTexture!==void 0&&(u.push(n.assignTexture(a,"metalnessMap",p.metallicRoughnessTexture)),u.push(n.assignTexture(a,"roughnessMap",p.metallicRoughnessTexture))),s=this._invokeOne(function(h){return h.getMaterialType&&h.getMaterialType(e)}),u.push(Promise.all(this._invokeAll(function(h){return h.extendMaterialParams&&h.extendMaterialParams(e,a)})))}i.doubleSided===!0&&(a.side=Mt);let f=i.alphaMode||oa.OPAQUE;if(f===oa.BLEND?(a.transparent=!0,a.depthWrite=!1):(a.transparent=!1,f===oa.MASK&&(a.alphaTest=i.alphaCutoff!==void 0?i.alphaCutoff:.5)),i.normalTexture!==void 0&&s!==St&&(u.push(n.assignTexture(a,"normalMap",i.normalTexture)),a.normalScale=new Je(1,1),i.normalTexture.scale!==void 0)){let p=i.normalTexture.scale;a.normalScale.set(p,p)}if(i.occlusionTexture!==void 0&&s!==St&&(u.push(n.assignTexture(a,"aoMap",i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(a.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&s!==St){let p=i.emissiveFactor;a.emissive=new at().setRGB(p[0],p[1],p[2],Ft)}return i.emissiveTexture!==void 0&&s!==St&&u.push(n.assignTexture(a,"emissiveMap",i.emissiveTexture,zt)),Promise.all(u).then(function(){let p=new s(a);return i.name&&(p.name=i.name),bn(p,i),n.associations.set(p,{materials:e}),i.extensions&&co(r,p,i),p})}createUniqueName(e){let n=au.sanitizeNodeName(e||"");return n in this.nodeNamesUsed?n+"_"+ ++this.nodeNamesUsed[n]:(this.nodeNamesUsed[n]=0,n)}loadGeometries(e){let n=this,o=this.extensions,r=this.primitiveCache;function i(a){return o[ke.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(a,n).then(function(l){return ju(l,a,n)})}let s=[];for(let a=0,l=e.length;a<l;a++){let u=e[a],f=Lh(u),p=r[f];if(p)s.push(p.promise);else{let h;u.extensions&&u.extensions[ke.KHR_DRACO_MESH_COMPRESSION]?h=i(u):h=ju(new Vt,u,n),u.mode===Qt.TRIANGLE_STRIP?h=h.then(m=>ta(m,ni)):u.mode===Qt.TRIANGLE_FAN&&(h=h.then(m=>ta(m,ar))),r[f]={primitive:u,promise:h},s.push(h)}}return Promise.all(s)}loadMesh(e){let n=this,o=this.json,r=this.extensions,i=o.meshes[e],s=i.primitives,a=[];for(let l=0,u=s.length;l<u;l++){let f=s[l].material===void 0?Ch(this.cache):this.getDependency("material",s[l].material);a.push(f)}return a.push(n.loadGeometries(s)),Promise.all(a).then(async function(l){let u=l.slice(0,l.length-1),f=l[l.length-1],p=[];for(let m=0,y=f.length;m<y;m++){let g=f[m],v=s[m],x,T=u[m];if(v.mode===Qt.TRIANGLES||v.mode===Qt.TRIANGLE_STRIP||v.mode===Qt.TRIANGLE_FAN||v.mode===void 0){let S=i.isSkinnedMesh===!0,M=g.hasAttribute("skinIndex")&&g.hasAttribute("skinWeight");S&&M===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),x=S&&M?new Vl(g,T):new We(g,T),x.isSkinnedMesh===!0&&x.normalizeSkinWeights()}else if(v.mode===Qt.LINES)x=new ql(g,T);else if(v.mode===Qt.LINE_STRIP)x=new jl(g,T);else if(v.mode===Qt.LINE_LOOP)x=new $l(g,T);else if(v.mode===Qt.POINTS)x=new Xl(g,T);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+v.mode);Object.keys(x.geometry.morphAttributes).length>0&&Ih(x,i),x.name=n.createUniqueName(i.name||"mesh_"+e),bn(x,i),v.extensions&&co(r,x,v),n.assignFinalMaterial(x),p.push(x)}for(let m=0,y=p.length;m<y;m++)n.associations.set(p[m],{meshes:e,primitives:m});if(p.length===1)return i.extensions&&co(r,p[0],i),p[0];let h=new je;i.extensions&&co(r,h,i),n.associations.set(h,{meshes:e});for(let m=0,y=p.length;m<y;m++)h.add(p[m]);return h})}loadCamera(e){let n,o=this.json.cameras[e],r=o[o.type];if(!r){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return o.type==="perspective"?n=new ui(Cn.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):o.type==="orthographic"&&(n=new Co(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),o.name&&(n.name=this.createUniqueName(o.name)),bn(n,o),Promise.resolve(n)}loadSkin(e){let n=this.json.skins[e],o=[];for(let r=0,i=n.joints.length;r<i;r++)o.push(this._loadNodeShallow(n.joints[r]));return n.inverseBindMatrices!==void 0?o.push(this.getDependency("accessor",n.inverseBindMatrices)):o.push(null),Promise.all(o).then(function(r){let i=r.pop(),s=r,a=[],l=[];for(let u=0,f=s.length;u<f;u++){let p=s[u];if(p){a.push(p);let h=new Tt;i!==null&&h.fromArray(i.array,u*16),l.push(h)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',n.joints[u])}return new Wl(a,l)})}loadAnimation(e){let n=this.json,o=this,r=n.animations[e],i=r.name?r.name:"animation_"+e,s=[],a=[],l=[],u=[],f=[];for(let p=0,h=r.channels.length;p<h;p++){let m=r.channels[p],y=r.samplers[m.sampler],g=m.target,v=g.node,x=r.parameters!==void 0?r.parameters[y.input]:y.input,T=r.parameters!==void 0?r.parameters[y.output]:y.output;g.node!==void 0&&(s.push(this.getDependency("node",v)),a.push(this.getDependency("accessor",x)),l.push(this.getDependency("accessor",T)),u.push(y),f.push(g))}return Promise.all([Promise.all(s),Promise.all(a),Promise.all(l),Promise.all(u),Promise.all(f)]).then(function(p){let h=p[0],m=p[1],y=p[2],g=p[3],v=p[4],x=[];for(let S=0,M=h.length;S<M;S++){let _=h[S],H=m[S],O=y[S],B=g[S],Z=v[S];if(_===void 0)continue;_.updateMatrix&&_.updateMatrix();let ue=o._createAnimationTracks(_,H,O,B,Z);if(ue)for(let W=0;W<ue.length;W++)x.push(ue[W])}let T=new eu(i,void 0,x);return bn(T,r),T})}createNodeMesh(e){let n=this.json,o=this,r=n.nodes[e];return r.mesh===void 0?null:o.getDependency("mesh",r.mesh).then(function(i){let s=o._getNodeRef(o.meshCache,r.mesh,i);return r.weights!==void 0&&s.traverse(function(a){if(a.isMesh)for(let l=0,u=r.weights.length;l<u;l++)a.morphTargetInfluences[l]=r.weights[l]}),s})}loadNode(e){let n=this.json,o=this,r=n.nodes[e],i=o._loadNodeShallow(e),s=[],a=r.children||[];for(let u=0,f=a.length;u<f;u++)s.push(o.getDependency("node",a[u]));let l=r.skin===void 0?Promise.resolve(null):o.getDependency("skin",r.skin);return Promise.all([i,Promise.all(s),l]).then(function(u){let f=u[0],p=u[1],h=u[2];h!==null&&f.traverse(function(m){m.isSkinnedMesh&&m.bind(h,Oh)});for(let m=0,y=p.length;m<y;m++)f.add(p[m]);if(f.userData.pivot!==void 0&&p.length>0){let m=f.userData.pivot,y=p[0];f.pivot=new P().fromArray(m),f.position.x-=m[0],f.position.y-=m[1],f.position.z-=m[2],y.position.set(0,0,0),delete f.userData.pivot}return f})}_loadNodeShallow(e){let n=this.json,o=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=n.nodes[e],s=i.name?r.createUniqueName(i.name):"",a=[],l=r._invokeOne(function(u){return u.createNodeMesh&&u.createNodeMesh(e)});return l&&a.push(l),i.camera!==void 0&&a.push(r.getDependency("camera",i.camera).then(function(u){return r._getNodeRef(r.cameraCache,i.camera,u)})),r._invokeAll(function(u){return u.createNodeAttachment&&u.createNodeAttachment(e)}).forEach(function(u){a.push(u)}),this.nodeCache[e]=Promise.all(a).then(function(u){let f;if(i.isBone===!0?f=new Ul:u.length>1?f=new je:u.length===1?f=u[0]:f=new cr,f!==u[0])for(let p=0,h=u.length;p<h;p++)f.add(u[p]);if(i.name&&(f.userData.name=i.name,f.name=s),bn(f,i),i.extensions&&co(o,f,i),i.matrix!==void 0){let p=new Tt;p.fromArray(i.matrix),f.applyMatrix4(p)}else i.translation!==void 0&&f.position.fromArray(i.translation),i.rotation!==void 0&&f.quaternion.fromArray(i.rotation),i.scale!==void 0&&f.scale.fromArray(i.scale);if(!r.associations.has(f))r.associations.set(f,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let p=r.associations.get(f);r.associations.set(f,{...p})}return r.associations.get(f).nodes=e,f}),this.nodeCache[e]}loadScene(e){let n=this.extensions,o=this.json.scenes[e],r=this,i=new je;o.name&&(i.name=r.createUniqueName(o.name)),bn(i,o),o.extensions&&co(n,i,o);let s=o.nodes||[],a=[];for(let l=0,u=s.length;l<u;l++)a.push(r.getDependency("node",s[l]));return Promise.all(a).then(function(l){for(let f=0,p=l.length;f<p;f++){let h=l[f];h.parent!==null?i.add(Fu(h)):i.add(h)}let u=f=>{let p=new Map;for(let[h,m]of r.associations)(h instanceof ri||h instanceof zs)&&p.set(h,m);return f.traverse(h=>{let m=r.associations.get(h);m!=null&&p.set(h,m)}),p};return r.associations=u(i),i})}_createAnimationTracks(e,n,o,r,i){let s=[],a=e.name?e.name:e.uuid,l=[];function u(m){m.morphTargetInfluences&&l.push(m.name?m.name:m.uuid)}Gn[i.path]===Gn.weights?(u(e),e.isGroup&&e.children.forEach(u)):l.push(a);let f;switch(Gn[i.path]){case Gn.weights:f=Us;break;case Gn.rotation:f=Ws;break;case Gn.translation:case Gn.scale:f=Gs;break;default:o.itemSize===1?f=Us:f=Gs;break}let p=r.interpolation!==void 0?Ph[r.interpolation]:Ns,h=this._getArrayFromAccessor(o);for(let m=0,y=l.length;m<y;m++){let g=new f(l[m]+"."+Gn[i.path],n.array,h,p);r.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),s.push(g)}return s}_getArrayFromAccessor(e){let n=e.array;if(e.normalized){let o=ka(n.constructor),r=new Float32Array(n.length);for(let i=0,s=n.length;i<s;i++)r[i]=n[i]*o;n=r}return n}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(o){let r=this instanceof Ws?_a:Ei;return new r(this.times,this.values,this.getValueSize()/3,o)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Nh(t,e,n){let o=e.attributes,r=new Ze;if(o.POSITION!==void 0){let a=n.json.accessors[o.POSITION],l=a.min,u=a.max;if(l!==void 0&&u!==void 0){if(r.set(new P(l[0],l[1],l[2]),new P(u[0],u[1],u[2])),a.normalized){let f=ka(Ho[a.componentType]);r.min.multiplyScalar(f),r.max.multiplyScalar(f)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let i=e.targets;if(i!==void 0){let a=new P,l=new P;for(let u=0,f=i.length;u<f;u++){let p=i[u];if(p.POSITION!==void 0){let h=n.json.accessors[p.POSITION],m=h.min,y=h.max;if(m!==void 0&&y!==void 0){if(l.setX(Math.max(Math.abs(m[0]),Math.abs(y[0]))),l.setY(Math.max(Math.abs(m[1]),Math.abs(y[1]))),l.setZ(Math.max(Math.abs(m[2]),Math.abs(y[2]))),h.normalized){let g=ka(Ho[h.componentType]);l.multiplyScalar(g)}a.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}r.expandByVector(a)}t.boundingBox=r;let s=new Po;r.getCenter(s.center),s.radius=r.min.distanceTo(r.max)/2,t.boundingSphere=s}function ju(t,e,n){let o=e.attributes,r=[];function i(s,a){return n.getDependency("accessor",s).then(function(l){t.setAttribute(a,l)})}for(let s in o){let a=Ra[s]||s.toLowerCase();a in t.attributes||r.push(i(o[s],a))}if(e.indices!==void 0&&!t.index){let s=n.getDependency("accessor",e.indices).then(function(a){t.setIndex(a)});r.push(s)}return Bs.workingColorSpace!==Ft&&"COLOR_0"in o&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Bs.workingColorSpace}" not supported.`),bn(t,e),Nh(t,e,n),Promise.all(r).then(function(){return e.targets!==void 0?Dh(t,e.targets,n):t})}var $u=new Ze,vi=new P,Jt=class extends iu{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";let e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],n=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],o=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(o),this.setAttribute("position",new so(e,3)),this.setAttribute("uv",new so(n,2))}applyMatrix4(e){let n=this.attributes.instanceStart,o=this.attributes.instanceEnd;return n!==void 0&&(n.applyMatrix4(e),o.applyMatrix4(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let o=new ur(n,6,1);return this.setAttribute("instanceStart",new cn(o,3,0)),this.setAttribute("instanceEnd",new cn(o,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let o=new ur(n,6,1);return this.setAttribute("instanceColorStart",new cn(o,3,0)),this.setAttribute("instanceColorEnd",new cn(o,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new Yl(e.geometry)),this}fromLineSegments(e){let n=e.geometry;return this.setPositions(n.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ze);let e=this.attributes.instanceStart,n=this.attributes.instanceEnd;e!==void 0&&n!==void 0&&(this.boundingBox.setFromBufferAttribute(e),$u.setFromBufferAttribute(n),this.boundingBox.union($u))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Po),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,n=this.attributes.instanceEnd;if(e!==void 0&&n!==void 0){let o=this.boundingSphere.center;this.boundingBox.getCenter(o);let r=0;for(let i=0,s=e.count;i<s;i++)vi.fromBufferAttribute(e,i),r=Math.max(r,o.distanceToSquared(vi)),vi.fromBufferAttribute(n,i),r=Math.max(r,o.distanceToSquared(vi));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}};dr.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new Je},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};pr.line={uniforms:Vs.merge([dr.common,dr.fog,dr.line]),vertexShader:`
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
		`};var xn=class extends Un{constructor(e){super({type:"LineMaterial",uniforms:Vs.clone(pr.line.uniforms),vertexShader:pr.line.vertexShader,fragmentShader:pr.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}};var Ca=new ko,Ku=new P,Xu=new P,At=new ko,_t=new ko,wn=new ko,Da=new P,Ia=new Tt,Rt=new cu,Zu=new P,Mi=new Ze,Ti=new Po,En=new ko,vn,lo;function Yu(t,e,n){return En.set(0,0,-e,1).applyMatrix4(t.projectionMatrix),En.multiplyScalar(1/En.w),En.x=lo/n.width,En.y=lo/n.height,En.applyMatrix4(t.projectionMatrixInverse),En.multiplyScalar(1/En.w),Math.abs(Math.max(En.x,En.y))}function Bh(t,e){let n=t.matrixWorld,o=t.geometry,r=o.attributes.instanceStart,i=o.attributes.instanceEnd,s=Math.min(o.instanceCount,r.count);for(let a=0,l=s;a<l;a++){Rt.start.fromBufferAttribute(r,a),Rt.end.fromBufferAttribute(i,a),Rt.applyMatrix4(n);let u=new P,f=new P;vn.distanceSqToSegment(Rt.start,Rt.end,f,u),f.distanceTo(u)<lo*.5&&e.push({point:f,pointOnLine:u,distance:vn.origin.distanceTo(f),object:t,face:null,faceIndex:a,uv:null,uv1:null})}}function zh(t,e,n){let o=e.projectionMatrix,i=t.material.resolution,s=t.matrixWorld,a=t.geometry,l=a.attributes.instanceStart,u=a.attributes.instanceEnd,f=Math.min(a.instanceCount,l.count),p=-e.near;vn.at(1,wn),wn.w=1,wn.applyMatrix4(e.matrixWorldInverse),wn.applyMatrix4(o),wn.multiplyScalar(1/wn.w),wn.x*=i.x/2,wn.y*=i.y/2,wn.z=0,Da.copy(wn),Ia.multiplyMatrices(e.matrixWorldInverse,s);for(let h=0,m=f;h<m;h++){if(At.fromBufferAttribute(l,h),_t.fromBufferAttribute(u,h),At.w=1,_t.w=1,At.applyMatrix4(Ia),_t.applyMatrix4(Ia),At.z>p&&_t.z>p)continue;if(At.z>p){let S=At.z-_t.z,M=(At.z-p)/S;At.lerp(_t,M)}else if(_t.z>p){let S=_t.z-At.z,M=(_t.z-p)/S;_t.lerp(At,M)}At.applyMatrix4(o),_t.applyMatrix4(o),At.multiplyScalar(1/At.w),_t.multiplyScalar(1/_t.w),At.x*=i.x/2,At.y*=i.y/2,_t.x*=i.x/2,_t.y*=i.y/2,Rt.start.copy(At),Rt.start.z=0,Rt.end.copy(_t),Rt.end.z=0;let g=Rt.closestPointToPointParameter(Da,!0);Rt.at(g,Zu);let v=Cn.lerp(At.z,_t.z,g),x=v>=-1&&v<=1,T=Da.distanceTo(Zu)<lo*.5;if(x&&T){Rt.start.fromBufferAttribute(l,h),Rt.end.fromBufferAttribute(u,h),Rt.start.applyMatrix4(s),Rt.end.applyMatrix4(s);let S=new P,M=new P;vn.distanceSqToSegment(Rt.start,Rt.end,M,S),n.push({point:M,pointOnLine:S,distance:vn.origin.distanceTo(M),object:t,face:null,faceIndex:h,uv:null,uv1:null})}}}var jn=class extends We{constructor(e=new Jt,n=new xn({color:Math.random()*16777215})){super(e,n),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let e=this.geometry,n=e.attributes.instanceStart,o=e.attributes.instanceEnd,r=new Float32Array(2*n.count);for(let s=0,a=0,l=n.count;s<l;s++,a+=2)Ku.fromBufferAttribute(n,s),Xu.fromBufferAttribute(o,s),r[a]=a===0?0:r[a-1],r[a+1]=r[a]+Ku.distanceTo(Xu);let i=new ur(r,2,1);return e.setAttribute("instanceDistanceStart",new cn(i,1,0)),e.setAttribute("instanceDistanceEnd",new cn(i,1,1)),this}raycast(e,n){let o=this.material.worldUnits,r=e.camera;if(r===null&&!o&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),o===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2!==void 0&&e.params.Line2.threshold||0;vn=e.ray;let s=this.matrixWorld,a=this.geometry,l=this.material;lo=l.linewidth+i,a.boundingSphere===null&&a.computeBoundingSphere(),Ti.copy(a.boundingSphere).applyMatrix4(s);let u;if(o)u=lo*.5;else{let p=Math.max(r.near,Ti.distanceToPoint(vn.origin));u=Yu(r,p,l.resolution)}if(Ti.radius+=u,vn.intersectsSphere(Ti)===!1)return;a.boundingBox===null&&a.computeBoundingBox(),Mi.copy(a.boundingBox).applyMatrix4(s);let f;if(o)f=lo*.5;else{let p=Math.max(r.near,Mi.distanceToPoint(vn.origin));f=Yu(r,p,l.resolution)}Mi.expandByScalar(f),vn.intersectsBox(Mi)!==!1&&(o?Bh(this,n):zh(this,r,n))}onBeforeRender(e){let n=this.material.uniforms;n&&n.resolution&&(e.getViewport(Ca),this.material.uniforms.resolution.value.set(Ca.z,Ca.w))}};var Oo=class extends Jt{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){let n=e.length-3,o=new Float32Array(2*n);for(let r=0;r<n;r+=3)o[2*r]=e[r],o[2*r+1]=e[r+1],o[2*r+2]=e[r+2],o[2*r+3]=e[r+3],o[2*r+4]=e[r+4],o[2*r+5]=e[r+5];return super.setPositions(o),this}setColors(e){let n=e.length-3,o=new Float32Array(2*n);for(let r=0;r<n;r+=3)o[2*r]=e[r],o[2*r+1]=e[r+1],o[2*r+2]=e[r+2],o[2*r+3]=e[r+3],o[2*r+4]=e[r+4],o[2*r+5]=e[r+5];return super.setColors(o),this}setFromPoints(e){let n=e.length-1,o=new Float32Array(6*n);for(let r=0;r<n;r++)o[6*r]=e[r].x,o[6*r+1]=e[r].y,o[6*r+2]=e[r].z||0,o[6*r+3]=e[r+1].x,o[6*r+4]=e[r+1].y,o[6*r+5]=e[r+1].z||0;return super.setPositions(o),this}fromLine(e){let n=e.geometry;return this.setPositions(n.attributes.position.array),this}};var Si=class extends jn{constructor(e=new Oo,n=new xn({color:Math.random()*16777215})){super(e,n),this.isLine2=!0,this.type="Line2"}};var Fh='-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',Vh=420,Uh=36,Wh=new P,Qu=new P,Ju=new P,La=new P,uo=new P,qn=new P;function Na(t){return new P(t[0]*.001,t[2]*.001,-t[1]*.001)}function Ha(t,e){if(typeof t=="number"&&Number.isFinite(t))return t;if(typeof t!="string")return e;let n=t.trim().replace("#","");return/^[0-9a-fA-F]{6}$/.test(n)?Number.parseInt(n,16):e}function ef(t){let e=[];if(Array.isArray(t.anchor)&&t.anchor.length>=3&&e.push(t.anchor),Array.isArray(t.tips))for(let n of t.tips)Array.isArray(n)&&n.length>=3&&e.push(n);return e.length?e:[t.anchor]}function Gh(t){let e=Math.abs(t)*1e3;return Number.isFinite(e)?Math.abs(e-Math.round(e))<.05?`${Math.round(e)} mm`:e>=100?`${e.toFixed(1)} mm`:`${e.toFixed(2)} mm`:""}function Ai(t,e){return t==null?"":typeof t=="string"?t:String(t[e==="cs"?"cs":"en"]||t.en||t.cs||"")}function jh(t){if(!Number.isFinite(t)||t<=0)return"";let e=t*1e3/Vh,n=Math.max(1,Math.round(e));return Number.isFinite(n)?`1:${n}`:""}function qh(t,e){if(e==="plate")return Uh;let n=Math.min(Math.max(1,t.clientWidth),Math.max(1,t.clientHeight));return Math.round(Math.min(14,Math.max(12,n*.034)))}function No(t,e,n,o="center",r=null,i=1){let s=Number.isFinite(i)&&i>0?i:1,a=Math.max(8,Math.round(n*s)),l=t.map(O=>String(O)).filter(O=>O.length),u=document.createElement("canvas"),f=u.getContext("2d"),p=`600 ${a}px ${Fh}`,h=Math.ceil(a*.35),m=Math.ceil(a*.2),y=Math.ceil(a*1.25);f&&(f.font=p);let g=a;if(f)for(let O of l)g=Math.max(g,f.measureText(O).width);let v=Math.ceil(g+h*2),x=Math.ceil(Math.max(l.length,1)*y+m*2),T=2;u.width=v*T,u.height=x*T;let S=u.getContext("2d");if(S){S.scale(T,T),S.clearRect(0,0,v,x);let O=e==="plate";S.font=p,S.textAlign="left",S.textBaseline="middle",S.lineJoin="round",S.miterLimit=2,S.lineWidth=Math.max(2,a*.28),S.strokeStyle=O?"#ffffff":"rgba(0,0,0,0.92)",S.fillStyle=r||(O?"#141414":"#f7f7f8"),l.forEach((B,Z)=>{let ue=h,W=m+y*Z+y*.5;S.strokeText(B,ue,W),S.fillText(B,ue,W)})}let M=new ai(u);M.colorSpace=zt,M.flipY=!0,M.needsUpdate=!0;let _=new St({map:M,depthTest:!1,depthWrite:!1,transparent:!0,toneMapped:!1,side:Mt}),H=new We(new Dn(1,1),_);return H.renderOrder=30,H.frustumCulled=!1,H.userData.cssWidth=v,H.userData.cssHeight=x,H.userData.anchor=o,H.userData.fill=r,H.userData.fontScale=s,H}function Oa(t){return`#${(t>>>0).toString(16).padStart(6,"0")}`}function Mn(t,e=!1){let n=new Oo;n.setPositions([0,0,0,0,0,0]);let o=new xn({color:t,linewidth:e?2.4:1.75,depthTest:!1,depthWrite:!1,transparent:!0,toneMapped:!1,worldUnits:!1,dashed:!!e,dashSize:.08,gapSize:.06,dashScale:1});e&&(o.dashed=!0);let r=new Si(n,o);return r.renderOrder=25,r.frustumCulled=!1,r.computeLineDistances(),r}function Ln(t,e,n){t.geometry.setPositions([e.x,e.y,e.z,n.x,n.y,n.z]),t.computeLineDistances()}function tf(t){let{scene:e,getCamera:n,getCanvas:o,getLocale:r,getVisibleWidthM:i,getTarget:s}=t,a=t.getExaggeration||(()=>1),l=new je;l.name="Annotations",l.userData.blueprintAnnotations=!0,e.add(l);let u=null,f="viewer",p=!0,h=0,m=[],y=null,g=null,v=null;function x(){return f==="plate"?1315860:15921908}function T(K){return K&&K.color!=null?Ha(K.color,x()):u&&u.annotationColor!=null?Ha(u.annotationColor,x()):x()}function S(K){return Oa(T(K))}function M(K){let le=Number(K&&K.size);return Number.isFinite(le)&&le>0?le:1}function _(K){K.traverse(le=>{le.geometry&&le.geometry.dispose();let he=le.material;he&&(he.map&&he.map.dispose(),he.dispose())})}function H(){for(let K of[...l.children])l.remove(K),_(K);m=[],y=null,g=null,v=null}function O(){return qh(o(),f)}function B(){l.visible=!!u&&p}function Z(){if(H(),h=O(),!u){B();return}let K=r(),le=x(),he=h,ve=Array.isArray(u.annotations)?u.annotations:[];for(let Q of ve)if(!(!Q||typeof Q!="object")){if(Q.kind==="callout"&&Array.isArray(Q.anchor)){let ge=Ai(Q.text,K);if(!ge)continue;let se=No(ge.split(`
`),f,he,"center",S(Q),M(Q)),Ee=(Q.leader===!1?[]:ef(Q)).map(()=>Mn(T(Q)));l.add(...Ee,se),m.push({kind:"callout",sprite:se,lines:Ee,data:Q})}else if(Q.kind==="dim"&&Array.isArray(Q.a)&&Array.isArray(Q.b)){let ge=T(Q),se=No(["0"],f,he,"center",Oa(ge),M(Q)),Ee=Mn(ge),me=Mn(ge),ie=Mn(ge),He=Mn(ge),Se=Mn(ge);l.add(Ee,me,ie,He,Se,se),m.push({kind:"dim",sprite:se,lines:[Ee,me,ie,He,Se],data:Q})}else if(Q.kind==="line"&&Array.isArray(Q.points)&&Q.points.length>=2){let ge=Ha(Q.color,x()),Ee=[Mn(ge,!!Q.dashed)];Q.arrow&&Ee.push(Mn(ge,!1),Mn(ge,!1));let me=null,ie=Ai(Q.text,K);ie&&(me=No(ie.split(`
`),f,he,"center",Oa(ge),M(Q))),l.add(...Ee),me&&l.add(me),m.push({kind:"line",sprite:me,lines:Ee,data:Q})}}let ee=Ai(u.title,K),Ae=u.project?String(u.project):"",oe=[...ee.split(`
`),Ae].filter(Boolean);oe.length&&(y=No(oe,f,he,"topleft"),l.add(y)),g=No(["1:1"],f,he,"bottomleft"),v=Mn(le),l.add(v,g),B()}function ue(K){let le=Na(K),he=a();return he!==1&&(le.y*=he),le}function W(K,le=Wh){return le.copy(K).project(n())}function k(K,le,he,ve=new P){return ve.set(K,le,he).unproject(n())}function w(K){let le=n(),he=o(),ve=Math.max(1,he.clientHeight);if(le.isOrthographicCamera){let oe=Math.max(le.zoom,1e-6);return(le.top-le.bottom)/oe/ve}let ee=Math.max(le.position.distanceTo(K),1e-4),Ae=(le.fov||45)*Math.PI/180;return 2*Math.tan(Ae/2)*ee/ve}let I=new P,L=new P;function D(K,le){let he=n(),ve=w(le),ee=ve*K.userData.cssWidth,Ae=ve*K.userData.cssHeight;I.set(1,0,0).applyQuaternion(he.quaternion),L.set(0,1,0).applyQuaternion(he.quaternion);let oe=K.userData.anchor||"center";K.position.copy(le),oe==="topleft"?(K.position.addScaledVector(I,ee*.5),K.position.addScaledVector(L,-Ae*.5)):oe==="bottomleft"&&(K.position.addScaledVector(I,ee*.5),K.position.addScaledVector(L,Ae*.5)),K.quaternion.copy(he.quaternion),K.scale.set(ee,Ae,1)}function j(){let K=o(),le=Math.max(1,K.width),he=Math.max(1,K.height);l.traverse(ve=>{let ee=ve.material;ee&&ee.resolution&&ee.resolution.set(le,he)})}function pe(K,le){let he=No(le,f,h||O(),K.userData.anchor,K.userData.fill,K.userData.fontScale||1);K.material.map?.dispose(),K.material.dispose(),K.material=he.material,K.userData.cssWidth=he.userData.cssWidth,K.userData.cssHeight=he.userData.cssHeight,he.geometry.dispose()}function z(){if(!u||!p||(O()!==h&&Z(),!l.visible))return;j();let le=r();n().updateMatrixWorld();for(let oe of m)if(oe.kind==="callout"){let Q=ue(oe.data.anchor),ge=W(Q,Qu),se=Array.isArray(oe.data.offset)?oe.data.offset:[.08,.06],Ee=ge.x+Number(se[0]||0)*2,me=ge.y+Number(se[1]||0)*2,ie=k(Ee,me,ge.z,Ju);D(oe.sprite,ie);let He=w(ie),Se=He*oe.sprite.userData.cssWidth*.5,nt=ef(oe.data);for(let De=0;De<oe.lines.length;De+=1){let et=ue(nt[De]||oe.data.anchor);uo.copy(ie).sub(et);let ze=uo.length();ze>Se+He?(uo.setLength(ze-Se),uo.add(et)):uo.copy(ie),Ln(oe.lines[De],et,uo)}}else if(oe.kind==="dim"){let Q=ue(oe.data.a),ge=ue(oe.data.b),se=W(Q,Qu),Ee=W(ge,Ju),me=Ee.x-se.x,ie=Ee.y-se.y,He=Math.hypot(me,ie)||1e-6;me/=He,ie/=He;let Se=Number(oe.data.offset)||.04,nt=-ie*Se*2,De=me*Se*2,et=(se.z+Ee.z)*.5,ze=k(se.x+nt,se.y+De,et,new P),ot=k(Ee.x+nt,Ee.y+De,et,new P),U=w(ze),be=U*6,Te=U*8;qn.copy(ze).sub(Q);let Ve=qn.length()||1;qn.multiplyScalar((Ve+Te)/Ve);let pt=Q.clone().add(qn);qn.copy(ot).sub(ge);let N=qn.length()||1;qn.multiplyScalar((N+Te)/N);let $=ge.clone().add(qn),G=Q.clone().lerp(ze,Math.min(.85,be/Ve)),de=ge.clone().lerp(ot,Math.min(.85,be/N));Ln(oe.lines[0],G,pt),Ln(oe.lines[1],de,$),Ln(oe.lines[2],ze,ot);let ae=U*10,fe=k(se.x+nt-ie*.012,se.y+De+me*.012,et,new P).sub(ze);fe.lengthSq()<1e-16?fe.set(0,ae,0):fe.setLength(ae),Ln(oe.lines[3],ze.clone().sub(fe),ze.clone().add(fe)),Ln(oe.lines[4],ot.clone().sub(fe),ot.clone().add(fe)),La.copy(ze).lerp(ot,.5);let te=k(se.x+nt-ie*.03,se.y+De+me*.03,et,new P).sub(k(se.x+nt,se.y+De,et,new P));te.lengthSq()>1e-12&&La.add(te);let Pe=Ai(oe.data.text,le)||Gh(Q.distanceTo(ge));oe.sprite.userData.labelText!==Pe&&(pe(oe.sprite,[Pe]),oe.sprite.userData.labelText=Pe),D(oe.sprite,La)}else if(oe.kind==="line"){let Q=oe.data.points.map(se=>ue(se)),ge=[];for(let se of Q)ge.push(se.x,se.y,se.z);if(oe.lines[0].geometry.setPositions(ge),oe.lines[0].computeLineDistances(),oe.data.arrow&&Q.length>=2&&oe.lines.length>=3){let se=Q[Q.length-2],Ee=Q[Q.length-1],me=Ee.clone().sub(se);if(me.lengthSq()>1e-12){me.normalize();let ie=w(Ee),He=me.clone().multiplyScalar(-ie*16),Se=new P().crossVectors(me,n().up).normalize().multiplyScalar(ie*7);Se.lengthSq()<1e-16&&Se.set(ie*7,0,0),Ln(oe.lines[1],Ee,Ee.clone().add(He).add(Se)),Ln(oe.lines[2],Ee,Ee.clone().add(He).sub(Se))}}if(oe.sprite){let se=Q[0].clone().lerp(Q[Q.length-1],.5);D(oe.sprite,se)}}let ve=W(s(),uo).z;if(y){let oe=k(-.94,.9,ve,new P);D(y,oe)}let ee=i(),Ae=jh(ee??NaN);if(g&&v){let oe=ee!=null&&ee>8?2:1,Q=k(-.9,-.86,ve,new P),ge=k(-.9+.08,-.86,ve,new P).sub(Q),se=w(Q),Ee=ee&&ee>0?oe/ee*Math.max(1,o().clientWidth):80;ge.lengthSq()>1e-12?ge.setLength(Math.max(Ee*se,se*40)):ge.set(se*80,0,0),Ln(v,Q,Q.clone().add(ge));let me=g.userData.labelText,ie=Ae?`${Ae}  \xB7  ${Math.round(oe*1e3)} mm`:"";me!==ie&&(pe(g,ie?[ie]:["\u2014"]),g.userData.labelText=ie);let He=k(-.9,-.8,ve,new P).sub(Q);D(g,Q.clone().add(He))}}return{group:l,setSpec(K){u=K&&typeof K=="object"?K:null,Z(),z()},setInk(K){f=K==="plate"?"plate":"viewer",Z(),z()},setVisible(K){p=!!K,B(),l.visible&&z()},isVisible(){return p},relocalize(){Z(),z()},glyphBoundsNdc(){let K=o(),le=Math.max(1,K.clientWidth),he=Math.max(1,K.clientHeight),ve=1/0,ee=-1/0,Ae=1/0,oe=-1/0,Q=!1;for(let ge of m){let se=ge.sprite;if(!se||se===y||se===g||ge.kind!=="callout"&&ge.kind!=="dim"&&ge.kind!=="line")continue;let Ee=W(se.position),me=(se.userData.cssWidth||0)/le,ie=(se.userData.cssHeight||0)/he;ve=Math.min(ve,Ee.x-me),ee=Math.max(ee,Ee.x+me),Ae=Math.min(Ae,Ee.y-ie),oe=Math.max(oe,Ee.y+ie),Q=!0}return Q?{minX:ve,maxX:ee,minY:Ae,maxY:oe}:null},update:z,clear(){u=null,H(),l.visible=!1}}}var $h=2,Kh=.45,nf=.015;function Ba(t){let e=new Ze().setFromObject(t);if(e.isEmpty())return{cx:0,cz:0,minY:0,spanM:0,scale:1,liftM:nf};let n=new P;e.getSize(n);let o=Math.max(n.x,n.y,n.z,1e-9),r=o>$h?Kh/o:1;return{cx:(e.min.x+e.max.x)/2,cz:(e.min.z+e.max.z)/2,minY:e.min.y,spanM:o,scale:r,liftM:nf}}function of(t,e=Ba(t)){let{cx:n,cz:o,minY:r,scale:i,liftM:s}=e;return t.position.set(-n*i,-r*i+s,-o*i),t.scale.setScalar(i),t.updateMatrixWorld(!0),e}var Xh="blueprints.camera.";var Zh=new Set([1]),Yh=50;function rf(t){return`${Xh}${String(t||"").trim()}`}function mr(t){if(!Array.isArray(t)||t.length<3)return null;let e=Number(t[0]),n=Number(t[1]),o=Number(t[2]);return!Number.isFinite(e)||!Number.isFinite(n)||!Number.isFinite(o)?null:[e,n,o]}function za(t,e){let n=t[0]-e[0],o=t[1]-e[1],r=t[2]-e[2];return n*n+o*o+r*r}function Qh(t){if(!t||typeof t!="object")return null;let e=mr(t.min),n=mr(t.max);if(e&&n)return{center:[(e[0]+n[0])/2,(e[1]+n[1])/2,(e[2]+n[2])/2],span:Math.max(n[0]-e[0],n[1]-e[1],n[2]-e[2],0)};let o=mr(t.center),r=Number(t.span);return o&&Number.isFinite(r)&&r>=0?{center:o,span:r}:null}function Jh(t,e,n){let o=Qh(n);if(!o)return!0;let r=Math.max(o.span,1)*Yh,i=r*r;return za(t,o.center)<=i&&za(e,o.center)<=i}function sf(t,e){let n=t&&typeof t=="object"?t:null;if(!n)return null;let o=mr(n.position),r=mr(n.target);if(!o||!r)return null;let i=n.mode==="walk"?"walk":n.mode==="orbit"?"orbit":null;if(!i||i==="orbit"&&za(o,r)<1e-12||!Jh(o,r,e))return null;let s={v:1,mode:i,position:o,target:r},a=Number(n.heightCm);return Number.isFinite(a)&&a>=50&&a<=250&&(s.heightCm=a),s}function af(t,e,n){if(!t||!e)return null;try{let o=t.getItem(rf(e));if(!o)return null;let r=JSON.parse(o);return!r||typeof r!="object"||!Zh.has(r.v)?null:sf(r,n)}catch{return null}}function cf(t,e,n){if(!t||!e)return!1;let o=sf(n);if(!o)return!1;try{return t.setItem(rf(e),JSON.stringify(o)),!0}catch{return!1}}var em=`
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
`,lf=!1;function tm(){if(lf)return;lf=!0;let t=document.createElement("style");t.id="bp-viewer-chrome",t.textContent=em,document.head.appendChild(t)}function uf(t){tm();let e=document.getElementById("sheet"),n=document.getElementById("sheet-handle"),o=document.getElementById("sheet-scroll"),r=window.matchMedia("(min-width: 768px)"),i=window.matchMedia("(prefers-color-scheme: dark)"),s=[],a="peek";function l(){return r.matches}function u(){return a}function f(){for(let U of s)U(a)}function p(U){s.push(U),U(a)}function h(){if(!e||!o)return;let U=document.getElementById("sheet-inspector"),be=document.getElementById("sheet-main");if(U&&!U.hidden&&be?.hidden){let te=parseFloat(e.style.getPropertyValue("--sheet-partial-h"));if(Number.isFinite(te)&&te>0)return te}let Te=document.getElementById("section-view"),Ve=document.getElementById("section-cuts"),pt=n?.offsetHeight||22,N=16,$=0;if(Te&&($+=Te.offsetHeight),Ve){let te=Ve.querySelector(".sheet-title"),_e=Ve.querySelector(".cut-row");$+=32,te&&($+=te.offsetHeight+8),_e?$+=_e.offsetHeight:$+=Ve.offsetHeight}let G=pt+$+N,de=window.innerHeight||640,ae=Math.round(de*.28),ne=Math.round(de*.45),fe=Math.max(ae,Math.min(ne,Math.round(G)));return e.style.setProperty("--sheet-partial-h",`${fe}px`),fe}function m(){h(),!l()&&a==="partial"&&f()}function y(U){let be=getComputedStyle(document.documentElement).getPropertyValue(`--safe-${U}`).trim(),Te=parseFloat(be);return Number.isFinite(Te)?Te:0}function g(){let U={top:0,right:0,bottom:0,left:0};if(!e)return U;if(l()){if(a!=="open")return U;let Te=e.offsetWidth||0;return{top:0,right:Math.max(0,Math.round(Te)),bottom:0,left:0}}if(a!=="partial")return U;let be=Math.round(ee()+y("b"));return{top:0,right:0,bottom:Math.max(0,Math.min(window.innerHeight-80,be)),left:0}}function v(U,be={}){if(!e)return;(l()?["closed","open"]:["peek","partial","full"]).includes(U)||(U=l()?"open":"peek"),a=U,e.dataset.detent=U,e.classList.toggle("sheet-open",U!=="peek"&&U!=="closed"),document.body.classList.toggle("sheet-open",U!=="peek"&&U!=="closed"),M(),be.silent||f()}function x(){l()?v("open"):v("peek"),h()}let T=document.getElementById("top-chrome"),S=document.getElementById("sheet-toggle");if(!S&&T){let U=T.querySelector(".top-chrome-end");U||(U=document.createElement("div"),U.className="top-chrome-end",T.append(U)),S=document.createElement("button"),S.type="button",S.id="sheet-toggle",S.className="chrome-btn sheet-toggle",U.append(S)}function M(){if(!S)return;let U=a==="open";S.setAttribute("aria-expanded",U?"true":"false"),S.setAttribute("aria-label",U?"Hide controls":"Show controls"),S.title=U?"Hide controls":"Show controls",S.textContent=U?"\u203A":"\u2039"}S?.addEventListener("click",()=>{l()&&v(a==="open"?"closed":"open")});let _=!1,H=null,O=!1,B=!1,Z=0,ue=0,W=0,k=0,w="peek",I=0,L=0,D=0,j=0,pe=0,z=null,K=12,le=28,he='input, button, a, textarea, select, label, .seg, [role="slider"], [data-no-sheet-drag]';function ve(){return Math.max(n?.offsetHeight||34,34)+8}function ee(){return h()||window.innerHeight*.38}function Ae(){let U=window.innerHeight||640;return Math.min(U*.92,U-72)}function oe(){return e?.offsetWidth||0}function Q(U){return U instanceof Element?!!U.closest(he):!1}function ge(){if(l()){v(a==="open"?"closed":"open");return}v(a==="peek"?"partial":a==="partial"?"full":"peek")}function se(){e&&(e.style.transform="",e.style.opacity="",e.style.pointerEvents="")}function Ee(U,be,Te){if(e){_=!0,O=!1,H=be,B=!1,w=a,Z=U.clientY,ue=U.clientX,I=Z,L=ue,D=performance.now(),j=0,pe=0,k=Te,z=U.pointerId,e.classList.add("is-dragging"),e.style.transform=`translateX(${k}px)`,e.style.pointerEvents="auto";try{e.setPointerCapture(U.pointerId)}catch{}}}function me(U){if(!(!e||!n)&&!(U.target!==n&&!n.contains(U.target)&&U.target!==e)){_=!0,O=!1,H="narrow",B=!1,w=a,e.classList.add("is-dragging"),Z=U.clientY,ue=U.clientX,I=Z,L=ue,D=performance.now(),j=0,pe=0,W=e.getBoundingClientRect().height,z=U.pointerId;try{n.setPointerCapture(U.pointerId)}catch{}U.preventDefault()}}function ie(U){if(!e||U.pointerType==="mouse"&&U.button!==0||U.target instanceof Element&&U.target.closest(".chrome-btn"))return;let be=oe();if(a==="closed"){let Te=window.innerWidth-le-y("r");if(U.clientX<Te)return;Ee(U,"wide-open",be),U.preventDefault();return}e.contains(U.target)&&(Q(U.target)||(_=!0,O=!0,H="wide-close",B=!1,w=a,Z=U.clientY,ue=U.clientX,I=Z,L=ue,D=performance.now(),j=0,pe=0,k=0,z=U.pointerId))}function He(U){l()?ie(U):me(U)}function Se(U){if(!_||!e||z!=null&&U.pointerId!==z)return;let be=performance.now(),Te=Math.max(1,be-D),Ve=Math.hypot(U.clientX-ue,U.clientY-Z);if(O){if(Ve<=K)return;let G=U.clientX-ue,de=U.clientY-Z;if(Math.abs(G)<Math.abs(de)*1.15||G<=0){_=!1,O=!1,H=null,z=null;return}O=!1,B=!0,e.classList.add("is-dragging"),o&&(o.style.overflow="hidden");try{e.setPointerCapture(U.pointerId)}catch{}U.preventDefault()}if(Ve>K&&(B=!0),H==="narrow"){let G=Z-U.clientY;j=(I-U.clientY)/Te*1e3,I=U.clientY,D=be;let de=ve(),ae=Ae(),ne=Math.max(de,Math.min(ae,W+G));e.style.height=`${ne}px`;return}let pt=U.clientX-ue;pe=(U.clientX-L)/Te*1e3,L=U.clientX,D=be;let N=oe(),$=Math.max(0,Math.min(N,k+pt));e.style.transform=`translateX(${$}px)`}function nt(U,be){let Te=[{name:"peek",h:ve()},{name:"partial",h:ee()},{name:"full",h:Ae()}],Ve=Math.max(0,Te.findIndex(ae=>ae.name===w)),pt=Te[Ve].h;if(Math.abs(U-pt)<36&&Math.abs(be)<1100)return w;let N=U+be*.05,$=(Te[0].h+Te[1].h)/2,G=(Te[1].h+Te[2].h)/2,de=N<$?0:N<G?1:2;if(de>Ve+1&&(de=Ve+1),de<Ve-1&&(de=Ve-1),de===2&&Ve<2){let ae=G+(Te[2].h-G)*.25;U<ae&&be<1400&&(de=1)}return Te[de].name}function De(U,be){let Te=oe();return Te<=0||Math.abs(U-(w==="closed"?Te:0))<28&&Math.abs(be)<800?w:be>900?"closed":be<-900?"open":U>Te*.45?"closed":"open"}function et(U){if(!_||!e||z!=null&&U.pointerId!==z)return;let be=H,Te=O;if(_=!1,O=!1,H=null,z=null,e.classList.remove("is-dragging"),o&&(o.style.overflow=""),Te&&!B)return;if(!B){be==="narrow"?(e.style.height="",ge()):be==="wide-open"?(se(),v("open")):se();return}if(be==="narrow"){let N=e.getBoundingClientRect().height;e.style.height="",v(nt(N,j));return}let Ve=/translateX\(([-\d.]+)px\)/.exec(e.style.transform||""),pt=Ve?parseFloat(Ve[1]):0;se(),v(De(pt,pe))}n?.addEventListener("pointerdown",U=>{l()||He(U)}),n?.addEventListener("pointermove",Se),n?.addEventListener("pointerup",et),n?.addEventListener("pointercancel",et),n&&n.setAttribute("aria-label","Sheet handle \u2014 tap to resize, drag to adjust"),document.addEventListener("pointerdown",U=>{l()&&ie(U)},{capture:!0}),document.addEventListener("pointermove",Se,{capture:!0}),document.addEventListener("pointerup",et,{capture:!0}),document.addEventListener("pointercancel",et,{capture:!0});let ze=()=>{e&&(e.style.height=""),se(),o&&(o.style.overflow=""),x()};r.addEventListener?r.addEventListener("change",ze):r.addListener(ze);function ot(){t(i.matches)}return ot(),i.addEventListener?i.addEventListener("change",ot):i.addListener(ot),window.addEventListener("resize",()=>{h(),f()}),x(),M(),{getDetent:u,getSafeInsets:g,onDetentChange:p,refreshPartialHeight:m,setDetent:v}}function nm(t,e){if(!t.isMesh||t.isInstancedMesh||t.isSkinnedMesh||t.isBatchedMesh||t.children.length||Array.isArray(t.material)||!t.material)return!1;let n=t.geometry;return!(!n||!n.isBufferGeometry||!n.getAttribute("position")||Object.keys(n.morphAttributes).length||n.groups.length||e&&!e(t))}function om(t){let e=[t.index?"i":"n"];for(let n of Object.keys(t.attributes).sort()){let o=t.attributes[n],r=(o.isInterleavedBufferAttribute?o.data.array:o.array).constructor.name;e.push(`${n}:${o.itemSize}:${o.normalized?1:0}:${r}`)}return e.join("|")}function rm(t,e,n){if(!t.isInterleavedBufferAttribute&&t.array.length===t.count*t.itemSize){e.set(t.array,n);return}let o=t.itemSize;for(let r=0;r<t.count;r++)for(let i=0;i<o;i++)e[n+r*o+i]=t.getComponent(r,i)}function im(t){let e=t[0].geometry,n=Object.keys(e.attributes),o=0,r=0;for(let y of t){let g=y.geometry;o+=g.getAttribute("position").count,r+=g.index?g.index.count:g.getAttribute("position").count}let i=new Vt,s={};for(let y of n){let g=e.attributes[y],v=(g.isInterleavedBufferAttribute?g.data.array:g.array).constructor;s[y]=new v(o*g.itemSize)}let a=o>65535?Uint32Array:Uint16Array,l=new a(r),u=0,f=0,p=new Uint32Array(t.length*4),h=new P,m=new oi;for(let y of t){let g=y.geometry,v=g.getAttribute("position").count;y.updateMatrix();let x=sm(y.matrix);for(let S of n){let M=g.attributes[S];if(rm(M,s[S],u*M.itemSize),!x&&(S==="position"||S==="normal")&&M.itemSize===3){let _=s[S];S==="normal"&&m.getNormalMatrix(y.matrix);for(let H=0;H<v;H++){let O=(u+H)*3;h.set(_[O],_[O+1],_[O+2]),S==="position"?h.applyMatrix4(y.matrix):h.applyMatrix3(m).normalize(),_[O]=h.x,_[O+1]=h.y,_[O+2]=h.z}}}let T=t.indexOf(y)*4;if(p[T]=u,p[T+1]=v,p[T+2]=f,p[T+3]=g.index?g.index.count:v,g.index){let S=g.index;for(let M=0;M<S.count;M++)l[f+M]=S.getX(M)+u;f+=S.count}else{for(let S=0;S<v;S++)l[f+S]=u+S;f+=v}u+=v}for(let y of n){let g=e.attributes[y];i.setAttribute(y,new bt(s[y],g.itemSize,g.normalized))}return i.setIndex(new bt(l,1)),i.computeBoundingBox(),i.computeBoundingSphere(),Object.assign(i.userData,e.userData),i.userData.bpPrimitiveRanges=p,i}function sm(t){let e=t.elements,n=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(let o=0;o<16;o++)if(Math.abs(e[o]-n[o])>1e-9)return!1;return!0}function Fa(t,e={}){let n=0,o=0,r=[];t.traverse(s=>{s.isMesh&&(n+=1),s.children.length>1&&r.push(s)});let i=new Set;for(let s of r){if(e.keepSeparate&&e.keepSeparate(s))continue;let a=new Map;for(let l of s.children){if(!nm(l,e.isPrimitive))continue;let u=[l.material.uuid,om(l.geometry),l.castShadow?1:0,l.receiveShadow?1:0,l.renderOrder,l.visible?1:0,l.layers.mask].join("#"),f=a.get(u);f||a.set(u,f=[]),f.push(l)}for(let l of a.values()){if(l.length<2)continue;let u=l[0],f=im(l),p=new We(f,u.material);p.name=u.name,p.castShadow=u.castShadow,p.receiveShadow=u.receiveShadow,p.renderOrder=u.renderOrder,p.visible=u.visible,p.frustumCulled=u.frustumCulled,p.layers.mask=u.layers.mask,Object.assign(p.userData,u.userData),p.userData.bpMergedPrimitives=l.length;let h=s.children.indexOf(u);for(let m of l)i.add(m.geometry),m.removeFromParent();s.children.splice(Math.min(h,s.children.length),0,p),p.parent=s,p.dispatchEvent({type:"added"})}}for(let s of i)s.dispose();return t.traverse(s=>{s.isMesh&&(o+=1)}),{before:n,after:o}}function Va(t){let e=t?.parser?.associations;return e?n=>{let o=e.get(n);return!!o&&o.primitives!==void 0&&o.nodes===void 0}:()=>!1}function Ua(t){let e=t?.userData?.bpPrimitiveRanges,n=t?.getAttribute?.("position");if(!e||!n||e.length<8||n.isInterleavedBufferAttribute)return[t];let o=t.index,r=[];for(let i=0;i+3<e.length;i+=4){let s=e[i],a=e[i+1],l=e[i+2],u=e[i+3],f=new Vt;if(f.setAttribute("position",new bt(n.array.subarray(s*3,(s+a)*3),3)),o){let p=new Uint32Array(u);for(let h=0;h<u;h++)p[h]=o.getX(l+h)-s;f.setIndex(new bt(p,1))}r.push(f)}return r}var pf="blueprints.edgeMode",am="blueprints.edgesEnabled",fo="none",po="transparent",yr="opaque",cm=20,hf=2.5,mf=0,Ri=35e-5,Ga=2e-6;function lm(t){let n=(Array.isArray(t?.material)?t.material[0]:t?.material)?.userData?.layerDepthBias??0;return(Number(n)+1)*Ga}var gr=1,gf=4,um=.0012,fm=.0036,dm=.02,pm=.0035,ff=.012;function df(t){return t===fo||t===po||t===yr?t:t==="1"||t==="true"?po:t==="0"||t==="false"?fo:null}function yf(){try{let t=df(localStorage.getItem(pf));if(t)return t;let e=df(localStorage.getItem(am));if(e)return qa(e),e}catch{}return po}function qa(t){try{localStorage.setItem(pf,t)}catch{}}function Dt(t){return!!(t&&t.userData&&t.userData.isEdgeOverlay)}function hm(t){return Ua(t).map(e=>mm(e))}function ki(t){if(t.length===1)return t[0];let e=0;for(let r of t)e+=r.length;let n=new Float32Array(e),o=0;for(let r of t)n.set(r,o),o+=r.length;return n}function mm(t){let e=t?.getAttribute?.("position");if(!e||!e.count)return new Float32Array(0);let n=new Zl(t,cm),o=n.getAttribute("position"),r=o&&o.array?o.array instanceof Float32Array?o.array.slice():Float32Array.from(o.array):new Float32Array(0);return n.dispose(),r}function gm(t,e){if(!e.length)return t;if(!t.length)return e;let n=new Float32Array(t.length+e.length);return n.set(t,0),n.set(e,t.length),n}var _i=new P;function bf(t){let e=[];for(let n=0;n+5<t.length;n+=6){let o=t[n],r=t[n+1],i=t[n+2],s=t[n+3],a=t[n+4],l=t[n+5],u=s-o,f=a-r,p=l-i,h=Math.hypot(u,f,p);h<1e-6||e.push({ax:o,ay:r,az:i,bx:s,by:a,bz:l,dx:u/h,dy:f/h,dz:p/h,len:h})}return e}function ym(t,e,n,o,r,i){let s=m=>Math.round(m/5e-4),a=s(t),l=s(e),u=s(n),f=s(o),p=s(r),h=s(i);if(a>f||a===f&&l>p||a===f&&l===p&&u>h){let m=a;a=f,f=m;let y=l;l=p,p=y;let g=u;u=h,h=g}return`${a},${l},${u},${f},${p},${h}`}function xf(t){let e=bf(t),n=[],o=new Set;for(let r=0;r<e.length;r++){let i=e[r];for(let s=r+1;s<e.length;s++){let a=e[s];if(Math.abs(i.dx*a.dx+i.dy*a.dy+i.dz*a.dz)<.985)continue;let u=i.ax-a.ax,f=i.ay-a.ay,p=i.az-a.az,h=u*i.dx+f*i.dy+p*i.dz,m=u-h*i.dx,y=f-h*i.dy,g=p-h*i.dz,v=Math.hypot(m,y,g);if(v<um||v>fm)continue;let x=(a.ax-i.ax)*i.dx+(a.ay-i.ay)*i.dy+(a.az-i.az)*i.dz,T=(a.bx-i.ax)*i.dx+(a.by-i.ay)*i.dy+(a.bz-i.az)*i.dz,S=Math.max(0,Math.min(x,T)),M=Math.min(i.len,Math.max(x,T));if(M-S<dm)continue;let _=-m/v*(v*.5),H=-y/v*(v*.5),O=-g/v*(v*.5),B=i.ax+i.dx*S+_,Z=i.ay+i.dy*S+H,ue=i.az+i.dz*S+O,W=i.ax+i.dx*M+_,k=i.ay+i.dy*M+H,w=i.az+i.dz*M+O,I=ym(B,Z,ue,W,k,w);o.has(I)||(o.add(I),n.push(B,Z,ue,W,k,w))}}return new Float32Array(n)}function bm(t){let e=t.getAttribute("position"),n=t.getIndex(),o=0,r=0,i=0,s=n?n.count:e.count,a=u=>{let f=n?n.getX(u):u;return[e.getX(f),e.getY(f),e.getZ(f)]};for(let u=0;u+2<s;u+=3){let f=a(u),p=a(u+1),h=a(u+2),m=p[0]-f[0],y=p[1]-f[1],g=p[2]-f[2],v=h[0]-f[0],x=h[1]-f[1],T=h[2]-f[2];o+=y*T-g*x,r+=g*v-m*T,i+=m*x-y*v}let l=Math.hypot(o,r,i)||1;return{x:o/l,y:r/l,z:i/l}}function xm(t,e){let n=t.getAttribute("position"),o,r,i;Math.abs(e.z)<.9?(o=-e.y,r=e.x,i=0):(o=0,r=-e.z,i=e.y);let s=Math.hypot(o,r,i)||1;o/=s,r/=s,i/=s;let a=e.y*i-e.z*r,l=e.z*o-e.x*i,u=e.x*r-e.y*o,f=1/0,p=-1/0,h=1/0,m=-1/0;for(let y=0;y<n.count;y++){let g=n.getX(y),v=n.getY(y),x=n.getZ(y),T=g*o+v*r+x*i,S=g*a+v*l+x*u;T<f&&(f=T),T>p&&(p=T),S<h&&(h=S),S>m&&(m=S)}return Math.min(p-f,m-h)}function wm(t){let e=t.getAttribute("position");if(!e||e.count<3)return!1;let n=bm(t),o=xm(t,n);return n.z>.5?o>ff:n.z<-.5||(t.boundingBox||t.computeBoundingBox(),t.boundingBox.max.z-t.boundingBox.min.z<.05)?!1:o>ff}function wf(t,e){t.updateWorldMatrix(!0,!1);let n=t.matrixWorld,o=new Float32Array(e.length);for(let r=0;r<e.length;r+=3)_i.set(e[r],e[r+1],e[r+2]).applyMatrix4(n),o[r]=_i.x,o[r+1]=_i.y,o[r+2]=_i.z;return o}function Em(t,e,n){if(!n||n.length<6)return t;let o=wf(e,t),r=bf(n),i=[];for(let s=0;s+5<t.length;s+=6){let a=o[s],l=o[s+1],u=o[s+2],f=o[s+3],p=o[s+4],h=o[s+5],m=f-a,y=p-l,g=h-u,v=Math.hypot(m,y,g);if(v<1e-6)continue;let x=m/v,T=y/v,S=g/v,M=!1;for(let _ of r){if(Math.abs(x*_.dx+T*_.dy+S*_.dz)<.95)continue;let O=a-_.ax,B=l-_.ay,Z=u-_.az,ue=O*_.dx+B*_.dy+Z*_.dz,W=O-ue*_.dx,k=B-ue*_.dy,w=Z-ue*_.dz;if(Math.hypot(W,k,w)>pm)continue;let I=(a-_.ax)*_.dx+(l-_.ay)*_.dy+(u-_.az)*_.dz,L=(f-_.ax)*_.dx+(p-_.ay)*_.dy+(h-_.az)*_.dz,D=Math.min(I,L),j=Math.max(I,L);if(Math.min(j,_.len)-Math.max(D,0)>.01){M=!0;break}}M||i.push(t[s],t[s+1],t[s+2],t[s+3],t[s+4],t[s+5])}return new Float32Array(i)}function vm(t,e){if(!t)return;let n=Math.max(0,Math.min(1,Number(e)||0));n<1?(t.transparent=!0,t.opacity=n,t.depthWrite=!1):(t.transparent=!1,t.opacity=1),t.needsUpdate=!0}function Mm(t){if(!t?.visible)return 0;let e=Array.isArray(t.material)?t.material[0]:t.material;return e&&e.transparent&&typeof e.opacity=="number"?e.opacity:1}function Tm(t,e=po){return e===fo?0:e===yr?t?.visible===!1?0:1:Mm(t)}function ja(t,e,n=1,o=Ga){let r=Math.max(0,Math.min(1,Number(n)||0)),i=Number.isFinite(o)?o:Ga,s=new xn({color:mf,linewidth:hf,worldUnits:!1,toneMapped:!1,depthTest:!0,depthWrite:!1,transparent:r<1,opacity:r<1?r:1,clippingPlanes:t,clipIntersection:!1});return s.onBeforeCompile=a=>{a.vertexShader=a.vertexShader.replace(`vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );`,`vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );
			start.z += ${Ri};
			end.z += ${Ri};`),a.fragmentShader=a.fragmentShader.replace("#include <logdepthbuf_fragment>",`#include <logdepthbuf_fragment>
			#if ${Xa}
				gl_FragDepth -= ${i};
			#else
				gl_FragDepth = gl_FragCoord.z - ${i};
			#endif`)},s.customProgramCacheKey=()=>`bp-edge-depth-bias-r${gf}-${i}-${Ri}`,e&&s.resolution.set(e.x,e.y),s}function Ef(t,e,n,o){let r=Math.max(0,Math.min(1,Number(e)||0)),i=ja(n,null,r);i.depthTest=!1,i.depthWrite=!1,i.transparent=!0,i.opacity=r;let s=i.onBeforeCompile?.bind(i),a=i.customProgramCacheKey?.bind(i);i.customProgramCacheKey=()=>`${a?a():"edge"}|peelEdge1`,i.onBeforeCompile=(f,p)=>{s?.(f,p),f.uniforms.uPeelStage=o.stage,f.uniforms.tPrevViewZ=o.prevZ,f.uniforms.tPeelViewZ=o.peelZ,f.uniforms.tOpaqueViewZ=o.opaqueZ,f.uniforms.uViewZEps=o.eps,f.uniforms.uBpPeelRes=o.resolution,f.vertexShader=f.vertexShader.replace("void main() {",`varying float vBpEdgeViewZ;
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
			gl_FragColor = vec4( diffuseColor.rgb, alpha );`)},i.needsUpdate=!0;let l=new Jt;l.setPositions(t);let u=new jn(l,i);return u.frustumCulled=!1,u.matrixAutoUpdate=!1,u.renderOrder=1e3,u.raycast=()=>{},u.userData.isPeeledEdgeBatch=!0,u}function Pi(t){if(!t)return;t.parent?.remove(t),t.geometry?.dispose?.();let e=t.material;if(Array.isArray(e))for(let n of e)n?.dispose?.();else e?.dispose?.()}function vf(t){if(!t)return;let e=[];t.traverse(n=>{Dt(n)&&e.push(n)});for(let n of e)Pi(n)}function $n(t,e){t&&t.traverse(n=>{Dt(n)&&(n.visible=e)})}function Mf(t,e,n){if(!t)return;let o=Math.max(1,e),r=Math.max(1,n);t.traverse(i=>{if(!Dt(i)||!i.material)return;let s=Array.isArray(i.material)?i.material:[i.material];for(let a of s)a?.resolution&&a.resolution.set(o,r)})}function $a(t,e){if(!t)return;let n=e||[];t.traverse(o=>{if(!Dt(o)||!o.material)return;let r=Array.isArray(o.material)?o.material:[o.material];for(let i of r){if(!i)continue;let s=i.clippingPlanes?i.clippingPlanes.length:0;i.clippingPlanes=n,i.clipIntersection=!1,s!==n.length&&(i.needsUpdate=!0)}})}function Sm(t,e,n){let o=Tf(t);if(e==="grout")return ki(o.map(r=>xf(r)));if(e==="tile"||e==="floor_tile"||e==="wall_tile"){let r=t.userData.bpTileCapMask;(!Array.isArray(r)||r.length!==o.length)&&(r=Ua(t.geometry).map(s=>wm(s)),t.userData.bpTileCapMask=r);let i=o.filter((s,a)=>r[a]);return i.length?Em(ki(i),t,n):new Float32Array(0)}return ki(o)}function Tf(t){let e=t.userData.bpHardEdgeParts;return(!Array.isArray(e)||t.userData.bpHardEdgeGeometry!==t.geometry)&&(e=hm(t.geometry),t.userData.bpHardEdgeParts=e,delete t.userData.bpTileCapMask,t.userData.bpHardEdgeGeometry=t.geometry),e}function Am(t,e){if(t.bpPackedSource===e)return;t.bpPackedSource=e;let n=new Jt,o=t.geometry;e.length>=6?(n.setPositions(e),t.geometry=n,t.computeLineDistances()):t.geometry=n,o?.dispose?.()}function _m(t,e,n,o,r){t.updateWorldMatrix(!0,!1),e.bpPackedSource=null;let i=Sm(t,o,r),s=Ci(n,t.matrixWorld),a=Af(t.geometry,s),l=gm(i,a),u=new Jt,f=e.geometry;l.length>=6?(u.setPositions(l),e.geometry=u,e.computeLineDistances()):e.geometry=u,f?.dispose?.()}function Rm(t){let e=[],n=t.get("grout")||[];for(let o of n){if(!o||!o.isMesh||!o.geometry)continue;let r=ki(Tf(o).map(s=>xf(s)));if(r.length<6)continue;let i=wf(o,r);for(let s=0;s<i.length;s++)e.push(i[s])}return new Float32Array(e)}function Sf(t,e,n={}){let o=n.clippingPlanes??[],r=n.resolution||null,i=n.edgeMode??po,s=e?Rm(t):new Float32Array(0);for(let[a,l]of t)for(let u of l){if(!u||!u.isMesh||!u.geometry||Dt(u))continue;let f=null;for(let y of u.children)if(Dt(y)){f=y;break}let p=u.userData.bpModelReplaced?u.userData.bpModelEdgePositions:null;if(!e||u.userData.bpModelReplaced&&!(p instanceof Float32Array)){f&&Pi(f);continue}f&&!f.isLineSegments2&&(Pi(f),f=null);let h=Tm(u,i),m=lm(u);if(f){let y=f.material,g=y?.customProgramCacheKey?.(),v=`bp-edge-depth-bias-r${gf}-${m}-${Ri}`;if(!y||typeof y.customProgramCacheKey!="function"||g!==v){Pi(f);let x=ja(o,r,h,m),T=new Jt;f=new jn(T,x),f.name=`${a}__edges`,f.userData.isEdgeOverlay=!0,f.userData.edgeLabel=a,f.raycast=()=>{},f.renderOrder=1e3,f.layers.set(gr),u.add(f)}else y.color&&y.color.setHex(mf),typeof y.linewidth=="number"&&(y.linewidth=hf),y.clippingPlanes=o,y.clipIntersection=!1,r&&y.resolution&&y.resolution.set(r.x,r.y),vm(y,h),y.needsUpdate=!0}else{let y=ja(o,r,h,m),g=new Jt;f=new jn(g,y),f.name=`${a}__edges`,f.userData.isEdgeOverlay=!0,f.userData.edgeLabel=a,f.raycast=()=>{},f.renderOrder=1e3,f.layers.set(gr),u.add(f)}f.layers.set(gr),p instanceof Float32Array?Am(f,p):_m(u,f,o,a,s)}}function km(t){if(!t.isMesh||Dt(t))return!1;let e=Array.isArray(t.material)?t.material[0]:t.material;return!!(e&&e.transparent&&e.opacity<1-1e-4)}function Ka(t,e,n,o,r={}){if(!o)return;let i=!!r.reuseDepth,s=!1;if(o.traverse(g=>{Dt(g)&&(s=!0)}),!s){Wa(t);return}let a=t.autoClear,l=e.background,u=e.overrideMaterial,f=n.layers.mask;if(e.background=null,t.autoClear=!1,i){$n(o,!0),n.layers.set(gr),t.render(e,n),n.layers.mask=f,e.background=l,e.overrideMaterial=u,t.autoClear=a,Wa(t);return}$n(o,!1);let p=[];o.traverse(g=>{!km(g)||g.visible===!1||(p.push(g),g.visible=!1)});let h=[],m=new Set;e.traverse(g=>{if(!g.isMesh||Dt(g)||g.visible===!1)return;let v=Array.isArray(g.material)?g.material:[g.material];for(let x of v)!x||m.has(x)||(m.add(x),h.push({mat:x,colorWrite:x.colorWrite!==!1,depthWrite:x.depthWrite!==!1}),x.colorWrite=!1,x.depthWrite=!0)}),e.overrideMaterial=null,t.clearDepth();try{t.render(e,n)}finally{for(let g of h)g.mat.colorWrite=g.colorWrite,g.mat.depthWrite=g.depthWrite;for(let g of p)g.visible=!0}$n(o,!0);let y=[];r.opaqueEdgesOnly&&o.traverse(g=>{if(!Dt(g))return;let v=Array.isArray(g.material)?g.material[0]:g.material;v&&v.transparent&&v.opacity<1-1e-4&&(y.push(g),g.visible=!1)}),n.layers.set(gr);try{t.render(e,n)}finally{for(let g of y)g.visible=!0}n.layers.mask=f,e.background=l,e.overrideMaterial=u,t.autoClear=a,Wa(t)}function Wa(t){t.state.buffers.color.setMask(!0),t.state.buffers.depth.setMask(!0)}function Za(t){return!!(t?.userData?.bpStage||t?.userData?.bpSceneContent)}function Pf(t){let e=Number(t);return Number.isFinite(e)&&e>1e-4&&e<1-1e-4}var _f=!0,Rf=5,Ja=12,Pm=Ja,Cf=.001,Cm=.5,Dm=1;function kf(t){let e=String(t.length);for(let n of t){let o=Array.isArray(n.material)?"m":n.material?.id??0;e+=`|${n.id}:${o}:${n.geometry?.id??0}`;let r=n.children;if(r)for(let i=0;i<r.length;i++){let s=r[i];s?.userData?.isEdgeOverlay&&(e+=`>${s.id}:${s.geometry?.id??0}`)}}return e}var Di=1e5,ln={value:0},ft={tPrevViewZ:{value:null},tPeelViewZ:{value:null},tOpaqueViewZ:{value:null},uViewZEps:{value:Cf},uResolution:{value:new Je(1,1)}};function Ya(t){let e=t?.userData?.shader;if(!e?.uniforms)return;let n=e.uniforms;n.uPeelStage&&(n.uPeelStage.value=ln.value),n.tPrevViewZ&&(n.tPrevViewZ.value=ft.tPrevViewZ.value),n.tPeelViewZ&&(n.tPeelViewZ.value=ft.tPeelViewZ.value),n.tOpaqueViewZ&&(n.tOpaqueViewZ.value=ft.tOpaqueViewZ.value),n.uViewZEps&&(n.uViewZEps.value=ft.uViewZEps.value),n.uResolution&&n.uResolution.value.copy(ft.uResolution.value)}function br(t){if(!t||t.userData.depthPeelPatched)return;t.userData.depthPeelPatched=!0;let e=t.customProgramCacheKey?.bind(t);t.customProgramCacheKey=()=>`${e?e():t.type}|depthPeel11|${t.defines?.USE_BP_PEEL?1:0}`;let n=t.onBeforeCompile?.bind(t);t.onBeforeCompile=(o,r)=>{n?.(o,r),o.uniforms.uPeelStage=ln,o.uniforms.tPrevViewZ=ft.tPrevViewZ,o.uniforms.tPeelViewZ=ft.tPeelViewZ,o.uniforms.tOpaqueViewZ=ft.tOpaqueViewZ,o.uniforms.uViewZEps=ft.uViewZEps,o.uniforms.uResolution=ft.uResolution,t.userData.shader=o,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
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
#endif`)},t.needsUpdate=!0}function Qa(t,e){for(let n of t){if(!n)continue;let o=!!(n.defines&&Object.prototype.hasOwnProperty.call(n.defines,"USE_BP_PEEL"));e!==o&&(n.defines||(n.defines={}),e?n.defines.USE_BP_PEEL="1":delete n.defines.USE_BP_PEEL,n.needsUpdate=!0)}}function Df(t){let e=new Je,n=new at,o=null,r=null,i=null,s=null,a=null,l=null,u=new Co(-1,1,1,-1,0,1),f=new Yt,p=new Un({uniforms:{tOpaque:{value:null},tAccum:{value:null},uBackground:{value:new at(1118481)}},vertexShader:`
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
    `,depthTest:!1,depthWrite:!1,toneMapped:!0}),h=new We(new Dn(2,2),p);f.add(h);let m=new Un({uniforms:{tSrc:{value:null}},vertexShader:`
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
    `,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:_l,blendSrc:Hs,blendDst:_o,blendSrcAlpha:Hs,blendDstAlpha:_o,blendEquation:Jr}),y=new We(new Dn(2,2),m),g=new Yt;g.add(y);let v=new Un({uniforms:{uValue:{value:0}},vertexShader:`
      void main() {
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,fragmentShader:`
      uniform float uValue;
      void main() {
        gl_FragColor = vec4(uValue, 0.0, 0.0, 1.0);
      }
    `,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:ir}),x=new We(new Dn(2,2),v),T=new Yt;T.add(x);let S=new Un({vertexShader:`
      void main() {
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,fragmentShader:`
      void main() {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
      }
    `,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:ir}),M=new We(new Dn(2,2),S),_=new Yt;_.add(M);function H(){t.state.buffers.color.setMask(!0),t.state.buffers.depth.setMask(!0)}function O(N){H();let $=t.autoClear;t.setRenderTarget(N),t.autoClear=!1,t.render(_,u),t.autoClear=$}let B=new Un({vertexShader:`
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
    `,depthTest:!0,depthWrite:!0,toneMapped:!1,side:Mt,clipping:!0,blending:ir});function Z(N,$,G={}){v.uniforms.uValue.value=$;let de=t.autoClear;H(),t.setRenderTarget(N),G.clearDepth&&(t.setClearColor(0,1),t.clear(!1,!0,!1)),t.autoClear=!1,t.render(T,u),t.autoClear=de}function ue(){o?.dispose(),r?.dispose(),i?.dispose(),s?.dispose(),a?.dispose(),l?.dispose(),o=null,r=null,i=null,s=null,a=null,l=null}let W=0;function k(N,$,G){let de=Math.max(1,Math.floor(N)),ae=Math.max(1,Math.floor($)),ne=Math.min(1,Math.max(.25,G)),fe=Math.max(1,Math.floor(de*ne)),te=Math.max(1,Math.floor(ae*ne));if(o&&o.width===de&&o.height===ae&&i&&i.width===fe&&i.height===te&&W===ne)return;ue(),W=ne,o=new io(de,ae,{format:sr,type:ti,colorSpace:Ft,depthBuffer:!0,stencilBuffer:!1});let _e={format:sr,type:Hl,depthBuffer:!0,stencilBuffer:!1,magFilter:Ro,minFilter:Ro};r=new io(fe,te,_e),i=new io(fe,te,_e),s=new io(fe,te,_e),a=new io(fe,te,{format:sr,type:ti,colorSpace:Ft,depthBuffer:!1,stencilBuffer:!1,magFilter:Pn,minFilter:Pn}),l=new io(fe,te,{format:sr,type:ti,colorSpace:Ft,depthBuffer:!1,stencilBuffer:!1,magFilter:Pn,minFilter:Pn}),p.uniforms.tOpaque.value=o.texture,p.uniforms.tAccum.value=a.texture,ft.tOpaqueViewZ.value=r.texture,ft.uResolution.value.set(fe,te)}function w(N){let $=[],G=[];return N?(N.traverse(de=>{if(!de.isMesh||!de.visible||Dt(de))return;let ae=de,ne=Array.isArray(ae.material)?ae.material:[ae.material],fe=!1;for(let te of ne)if(te&&te.transparent&&te.opacity<1-1e-4){fe=!0;break}fe?G.push(ae):$.push(ae)}),{opaque:$,transparent:G}):{opaque:$,transparent:G}}function I(N,$){for(let G of N)G.visible=$}function L(N,$){N.blending=$.blending,N.blendSrc=$.blendSrc,N.blendDst=$.blendDst,N.blendSrcAlpha=$.blendSrcAlpha,N.blendDstAlpha=$.blendDstAlpha,N.blendEquation=$.blendEquation,N.blendEquationAlpha=$.blendEquation}let D={meshes:[],sources:[],key:""},j={meshes:[],sources:[],key:""},pe="",z="",K=new Yt,le=new Yt,he=new Yt,ve=[];function ee(N){for(let $ of N.meshes)$.geometry.dispose();N.meshes=[],N.sources=[],N.key=""}function Ae(){for(let N of ve){he.remove(N),N.geometry?.dispose?.();let $=N.material;if(Array.isArray($))for(let G of $)G?.dispose?.();else $?.dispose?.()}ve=[]}function oe(){ee(D),ee(j),Ae(),pe="",z=""}function Q(N){if(Ae(),!N.length)return;let $=new Map,G=new P;for(let ae of N){let ne=null;for(let it of ae.children)if(Dt(it)){ne=it;break}if(!ne?.geometry)continue;let fe=ne.material,te=fe&&fe.transparent&&typeof fe.opacity=="number"?fe.opacity:1;if(!(te<1-1e-4))continue;let _e=ne.geometry.getAttribute("instanceStart"),Pe=ne.geometry.getAttribute("instanceEnd");if(!_e||!Pe||!_e.count)continue;let It=te.toFixed(3),Et=$.get(It);Et||(Et={opacity:te,planes:fe.clippingPlanes||[],chunks:[]},$.set(It,Et)),ae.updateWorldMatrix(!0,!1);let rt=_e.count,ht=new Float32Array(rt*6);for(let it=0;it<rt;it++)G.fromBufferAttribute(_e,it).applyMatrix4(ae.matrixWorld),ht[it*6]=G.x,ht[it*6+1]=G.y,ht[it*6+2]=G.z,G.fromBufferAttribute(Pe,it).applyMatrix4(ae.matrixWorld),ht[it*6+3]=G.x,ht[it*6+4]=G.y,ht[it*6+5]=G.z;Et.chunks.push(ht)}let de={stage:ln,prevZ:ft.tPrevViewZ,peelZ:ft.tPeelViewZ,opaqueZ:ft.tOpaqueViewZ,eps:ft.uViewZEps,resolution:ft.uResolution};for(let ae of $.values()){let ne=0;for(let Pe of ae.chunks)ne+=Pe.length;if(ne<6)continue;let fe=new Float32Array(ne),te=0;for(let Pe of ae.chunks)fe.set(Pe,te),te+=Pe.length;let _e=Ef(fe,ae.opacity,ae.planes,de);he.add(_e),ve.push(_e)}}function ge(N,$,G,de){if(!G.length)return;let ae=`${kf(G)}#${kf($)}`;de&&de===pe&&ae===z&&D.meshes.length||(me(D,N,G),me(j,N,$),D.sources.length===G.length&&j.sources.length===$.length&&(Q(G),pe=de||"",z=ae))}function se(N){return Object.keys(N.attributes).sort().join(",")}function Ee(N){let $=N.geometry,G=$.index?$.toNonIndexed():$.clone();return G.applyMatrix4(N.matrixWorld),G}function me(N,$,G){let de=String(G.length);for(let ne of G){let fe=Array.isArray(ne.material)?"m":ne.material?.id||0;de+=`.${ne.id}:${fe}`}if(de===N.key)return;$.updateWorldMatrix(!0,!0),ee(N),N.key=de;let ae=new Map;for(let ne of G){if(!ne.geometry||Array.isArray(ne.material)||!ne.material)continue;let fe=`${ne.material.uuid}:${se(ne.geometry)}`,te=ae.get(fe);te||(te={mat:ne.material,meshes:[]},ae.set(fe,te)),te.meshes.push(ne)}for(let ne of ae.values()){let fe=[];try{for(let Pe of ne.meshes)fe.push(Ee(Pe));let te=zu(fe,!1);if(!te)continue;let _e=new We(te,ne.mat);_e.frustumCulled=!1,_e.matrixAutoUpdate=!1,_e.renderOrder=0,_e.castShadow=ne.meshes.some(Pe=>Pe.castShadow),_e.receiveShadow=ne.meshes.some(Pe=>Pe.receiveShadow),_e.userData.isPeelBatch=!0,N.meshes.push(_e),N.sources.push(...ne.meshes)}catch{}finally{for(let te of fe)te.dispose()}}}function ie(N,$,G,de,ae=[]){if(!N.meshes.length||N.sources.length!==$.length)return t.render(G,de),!1;K.environment=G.environment,K.environmentIntensity=G.environmentIntensity,K.fog=G.fog;let ne=[];for(let te of G.children)te.isLight&&ne.push(te);for(let te of ne)K.add(te);for(let te of N.meshes)K.add(te);let fe=ae.map(te=>({obj:te,parent:te.parent}));for(let{obj:te}of fe)K.add(te);t.render(K,de);for(let{obj:te,parent:_e}of fe)(_e||G).add(te);for(let te of N.meshes)K.remove(te);for(let te of ne)G.add(te);return!0}function He(N,$,G){ie(D,G,N,$)}function Se(N,$,G,de=[]){!G.length&&!de.length||ie(j,G,N,$,de)}function nt(N,$,G,de=[]){if(!j.meshes.length||j.sources.length!==$.length)return!1;le.overrideMaterial=G;for(let ne of j.meshes)le.add(ne);let ae=de.map(ne=>({obj:ne,parent:ne.parent}));for(let{obj:ne}of ae)le.add(ne);t.render(le,N);for(let{obj:ne,parent:fe}of ae)fe?.add(ne);le.overrideMaterial=null;for(let ne of j.meshes)le.remove(ne);return!0}function De(N){let $=new Set;for(let G of N){let de=Array.isArray(G.material)?G.material:[G.material];for(let ae of de)ae&&$.add(ae)}return[...$]}function et(N,$,G){if(!G)return;let de=G.visible,ae=N.background,ne=t.autoClear;G.visible=!1;let fe=N.children.filter(te=>Za(te)&&te.visible);for(let te of fe)te.visible=!1;N.background=null,t.autoClear=!1,H(),t.clearDepth(),t.render(N,$);for(let te of fe)te.visible=!0;G.visible=de,N.background=ae,t.autoClear=ne}function ze(N){return N.children.filter($=>$.userData?.blueprintAnnotations)}function ot(N,$){for(let G of N)G.visible=$}function U(N,$,G){ze(N).some(de=>de.visible)&&et(N,$,G)}function be(N,$,G,de={}){$n(G,!1);let ae=ze(N),ne=ae.map(fe=>fe.visible);ot(ae,!1),t.setRenderTarget(null),t.autoClear=!0,t.render(N,$),de.skipEdges||Ka(t,N,$,G,{reuseDepth:!!de.reuseDepth}),ae.forEach((fe,te)=>{fe.visible=ne[te]}),U(N,$,G)}function Te(N,$,G,de,ae={}){if(!(_f&&(typeof de=="function"?de():!!de)))return Ve(),ln.value=0,be(N,$,G,{reuseDepth:!0}),!1;if(ae.quality!=="high"){ln.value=0,be(N,$,G,{reuseDepth:!0});let V=ae.batchKey||"";if(G&&!ae.deferPrime&&V!==pe){let xe=w(G);ge(G,xe.opaque,xe.transparent,V)}return!0}let{opaque:fe,transparent:te}=w(G);if(!te.length)return ln.value=0,be(N,$,G,{reuseDepth:!0}),!1;G&&ge(G,fe,te,ae.batchKey||"");let _e=ae.quality==="high",Pe=_e?Dm:Cm,It=_e?Ja:Rf;t.getDrawingBufferSize(e),k(e.x,e.y,Pe);let Et=t.autoClear,rt=t.toneMapping,ht=N.background;ht instanceof at?n.copy(ht):n.set(1118481),p.uniforms.uBackground.value.copy(n);let it=[];for(let V of[...fe,...te])it.push({mesh:V,visible:V.visible});let qt=De(te),R=[];for(let V of qt)br(V),R.push({mat:V,snap:{blending:V.blending,blendSrc:V.blendSrc,blendDst:V.blendDst,blendSrcAlpha:V.blendSrcAlpha,blendDstAlpha:V.blendDstAlpha,blendEquation:V.blendEquation,blendEquationAlpha:V.blendEquationAlpha,depthWrite:V.depthWrite,depthTest:V.depthTest,transparent:V.transparent,opacity:V.opacity,colorWrite:V.colorWrite,side:V.side,forceSinglePass:V.forceSinglePass}});Qa(qt,!0);let Y=new Map;for(let V of te)Y.set(V,V.onBeforeRender),V.onBeforeRender=function(Wt,Ke,pn,yt,Lt,Sn){let On=Array.isArray(Lt)?Lt:[Lt];for(let go of On)go&&Ya(go);let Vo=Y.get(V);typeof Vo=="function"&&Vo.call(this,Wt,Ke,pn,yt,Lt,Sn)};let X=null;for(let V of qt)if(V.clippingPlanes?.length){X=V.clippingPlanes;break}if(!X)for(let V of fe){let xe=Array.isArray(V.material)?V.material:[V.material];for(let Wt of xe)if(Wt?.clippingPlanes?.length){X=Wt.clippingPlanes;break}if(X)break}B.clippingPlanes=X||[],B.clipIntersection=!1,N.background=null,t.autoClear=!0,ln.value=0;let q=[];for(let V of N.children)V!==G&&(V.isLight||Za(V)||(q.push({obj:V,visible:V.visible}),V.visible=!1));let ce=N.children.filter(V=>V!==G&&Za(V)&&V.visible);function $e(){for(let[V,xe]of Y)V.onBeforeRender=xe}function Oe(){for(let{mat:V,snap:xe}of R)L(V,xe),V.blendEquationAlpha=xe.blendEquationAlpha,V.depthWrite=xe.depthWrite,V.depthTest=xe.depthTest,V.transparent=xe.transparent,V.opacity=xe.opacity,V.colorWrite=xe.colorWrite!==!1,V.side=xe.side,V.forceSinglePass=xe.forceSinglePass,V.needsUpdate=!0;for(let{mesh:V,visible:xe}of it)V.visible=xe;for(let{obj:V,visible:xe}of q)V.visible=xe;for(let V of ce)V.visible=!0;return $e(),Qa(qt,!1),ln.value=0,N.background=ht,N.overrideMaterial=null,t.toneMapping=rt,t.setRenderTarget(null),t.autoClear=!0,be(N,$,G),t.autoClear=Et,!1}if(I(te,!1),I(fe,!0),$n(G,!1),H(),t.setRenderTarget(o),t.setClearColor(0,0),t.clear(),Se(N,$,fe,ce),t.setRenderTarget(r),t.setClearColor(0,1),Z(r,Di,{clearDepth:!0}),_e){let V=new Float32Array(4);try{t.readRenderTargetPixels(r,2,2,1,1,V)}catch{V[0]=0}if(!Number.isFinite(V[0])||V[0]<Di*.5)return Oe()}let Me=N.overrideMaterial;t.setRenderTarget(r),t.autoClear=!1,nt($,fe,B,ce)||(N.overrideMaterial=B,t.render(N,$),N.overrideMaterial=Me),t.autoClear=!0,ft.tOpaqueViewZ.value=r.texture,O(a),Z(s,0),ft.tPrevViewZ.value=s.texture,I(fe,!1);for(let V of ce)V.visible=!1;I(te,!0),$n(G,!1);let ye=!1;for(let V=0;V<It;V++){ft.tPrevViewZ.value=s.texture,ft.tPeelViewZ.value=s.texture,ln.value=1;for(let{mat:Ke}of R)Ke.depthWrite=!0,Ke.depthTest=!0,Ke.colorWrite=!0,Ke.transparent=!0,Ke.forceSinglePass=!0,L(Ke,{blending:ir,blendSrc:_o,blendDst:Is,blendSrcAlpha:_o,blendDstAlpha:Is,blendEquation:Jr}),Ya(Ke);H(),t.setRenderTarget(i),t.setClearColor(0,1),t.clear(!1,!0,!1),Z(i,Di),t.setRenderTarget(i),t.autoClear=!1,He(N,$,te),t.autoClear=!0,ft.tPeelViewZ.value=i.texture,ln.value=2;for(let{mat:Ke}of R)Ke.depthWrite=!1,Ke.depthTest=!1,Ke.colorWrite=!0,Ke.transparent=!0,Ke.forceSinglePass=!0,L(Ke,{blending:Qr,blendSrc:Rl,blendDst:Ls,blendSrcAlpha:_o,blendDstAlpha:Ls,blendEquation:Jr}),Ya(Ke);O(l);let xe=t.autoClear;if(t.autoClear=!1,t.setRenderTarget(l),He(N,$,te),t.autoClear=xe,ve.length&&l){for(let pn of ve)pn.material?.resolution?.set(l.width,l.height);let Ke=$.layers.mask;$.layers.set(0),t.autoClear=!1,t.render(he,$),$.layers.mask=Ke,t.autoClear=!0}ye=!0,m.uniforms.tSrc.value=l.texture,t.setRenderTarget(a),t.autoClear=!1,t.render(g,u),t.autoClear=!0;let Wt=s;s=i,i=Wt}if(!ye)return Oe();for(let{mat:V,snap:xe}of R)L(V,xe),V.blendEquationAlpha=xe.blendEquationAlpha,V.depthWrite=xe.depthWrite,V.depthTest=xe.depthTest,V.transparent=xe.transparent,V.opacity=xe.opacity,V.colorWrite=xe.colorWrite!==!1,V.side=xe.side,V.forceSinglePass=xe.forceSinglePass;for(let{mesh:V,visible:xe}of it)V.visible=xe;for(let{obj:V,visible:xe}of q)V.visible=xe;for(let V of ce)V.visible=!0;$e(),$n(G,!0),Qa(qt,!1),ln.value=0,N.background=ht,t.toneMapping=rt,t.setRenderTarget(null),t.autoClear=!0,t.render(f,u);let Fe=ze(N),Ye=Fe.map(V=>V.visible);return ot(Fe,!1),_e&&G&&Ka(t,N,$,G,{opaqueEdgesOnly:ve.length>0}),Fe.forEach((V,xe)=>{V.visible=Ye[xe]}),U(N,$,G),t.autoClear=Et,!0}function Ve(){(o||D.meshes.length||j.meshes.length||ve.length)&&(oe(),ue())}function pt(){oe(),ue(),p.dispose(),h.geometry.dispose(),m.dispose(),y.geometry.dispose(),v.dispose(),x.geometry.dispose(),S.dispose(),M.geometry.dispose(),B.dispose()}return{render:Te,dispose:pt,MAX_PEELS:Pm,MAX_PEELS_FAST:Rf,MAX_PEELS_HIGH:Ja,VIEW_Z_EPSILON:Cf,USE_DEPTH_PEEL:_f}}var Lf="blueprints.materialMode",Ii="solid",xr="shaded",ho="realistic",Im=[Ii,xr,ho],Lm={floor:[230,115,20],eps:[70,230,25],masonry:[225,70,40],column:[225,70,40],venec:[200,55,35],plaster:[255,225,120],furniture:[255,150,0],cabinet:[214,148,40],gridfinity:[150,154,160],worktop:[236,233,226],hob:[24,24,27],appliance:[176,190,205],sink:[40,185,195],rug:[150,70,175],light:[255,210,40],door:[210,140,70],wall_plate:[200,85,10],pocket_frame:[235,185,80],wall_gkf:[230,230,235],rafters:[200,85,10],plenum_wool:[0,210,155],racking_strap:[70,70,80],tie_rod:[35,38,44],slope_light:[28,28,30],roofing:[235,15,15],glazing:[140,210,255],slope_naturheld_140:[15,85,245],slope_gkf:[230,230,235],slope_cd:[120,120,130],slope_nonius:[90,90,100],soffit_naturheld_140:[15,85,245],soffit_mineral_wool:[0,210,155],soffit_ud:[120,120,130],soffit_gkf:[230,230,235],soffit_gkb:[230,230,235],soffit_cd:[120,120,130],soffit_nonius:[90,90,100],soffit_duct:[168,176,188],bass_mineral_wool:[0,210,155],bass_gkb:[230,230,235],bass_cd:[120,120,130],bass_wall_hanger:[90,90,100],tile:[222,205,176],grout:[48,46,44],drain:[176,184,190],fixture:[236,236,232],prewall:[196,184,168],screen:[170,210,220],profile:[190,196,200],vanity:[186,140,90]},tc={floor:0,eps:1,masonry:2,column:2,venec:2,plaster:3,pocket_frame:4,wall_gkf:4,bass_gkb:4,slope_gkf:4,soffit_gkf:4,soffit_gkb:4,furniture:6,cabinet:6,gridfinity:7,worktop:6,hob:7,appliance:7,sink:7,rug:1,light:8,door:6,soffit_ud:8,slope_cd:8,soffit_cd:8,bass_cd:8,slope_nonius:9,soffit_nonius:9,soffit_duct:9,bass_wall_hanger:9,racking_strap:9,tie_rod:9,slope_light:8,wall_plate:9,plenum_wool:10,soffit_mineral_wool:10,bass_mineral_wool:10,rafters:11,roofing:12,slope_naturheld_140:13,soffit_naturheld_140:13,glazing:14,tile:0,grout:0,drain:0,fixture:6,prewall:5,screen:14,profile:7,vanity:6},Hm=2e-6,Om=3,Xa="defined( USE_LOGARITHMIC_DEPTH_BUFFER ) || defined( USE_LOGDEPTHBUF )";function nc(t,e=0){if(t.userData.layerDepthPatched)return;let n=Math.max(0,Math.round(Number(e)||0));if(t.userData.layerDepthBias=n,!(n>0))return;t.userData.layerDepthPatched=!0;let o=t.onBeforeCompile?.bind(t),r=t.customProgramCacheKey?.bind(t),i=Hm.toExponential(8);t.onBeforeCompile=(s,a)=>{o?.(s,a),s.fragmentShader=s.fragmentShader.replace("#include <logdepthbuf_fragment>",`#include <logdepthbuf_fragment>
#if ${Xa}
	{
		float bpFaceBias = ${n}.0 * ${i};
		float bpGraze = min(bpFaceBias, 0.35 * fwidth(gl_FragDepth));
		gl_FragDepth -= bpFaceBias + bpGraze;
	}
#endif`)},t.customProgramCacheKey=()=>`${r?r():t.type}|bpLayerDepth-r${Om}-${n}`,t.needsUpdate=!0}var Nm=[];function oc(t,e,n){let o=new Set(t),r=Array.isArray(e)&&e.length?e:Nm,i=typeof n=="function"?n:l=>l;function s(l){let u=[];for(let f of l){if(typeof f=="string"){if(!o.has(f))continue;o.delete(f),u.push({type:"leaf",id:f,label:i(f)});continue}let p=s(f.children||[]);p.length&&u.push({type:"group",id:f.id,label:i(f.id),children:p,...f.locked?{locked:!0}:{}})}return u}let a=s(r);if(o.size){let l=[...o].sort((u,f)=>u.localeCompare(f)).map(u=>({type:"leaf",id:u,label:i(u)}));a.push({type:"group",id:"other",label:i("other"),children:l})}return a}function Hf(t,e){if(!t||typeof t!="object")return{};let n=new Map;for(let r of e)r.type==="group"&&n.set(r.id,Li(r));let o={};for(let[r,i]of Object.entries(t)){let s=n.get(r);if(s&&s.length)for(let a of s)o[a]=i;else o[r]=i}return o}function Li(t){if(t.type==="leaf")return[t.id];let e=[];for(let n of t.children)e.push(...Li(n));return e}function Bm(t,e,n="transparent"){if(n==="none")return;let o=n==="opaque"?1:Math.max(0,Math.min(1,Number(e)||0));for(let r of t.children||[]){if(!r?.userData?.isEdgeOverlay||!r.material)continue;let i=Array.isArray(r.material)?r.material:[r.material];for(let s of i)s&&(o<1?(s.transparent=!0,s.opacity=o,s.depthWrite=!1):(s.transparent=!1,s.opacity=1),s.needsUpdate=!0)}}function un(t,e,n={}){let o=Math.max(0,Math.min(1,Number(e)||0)),r=n.edgeMode??"transparent";for(let i of t){if(!i)continue;if(o<=0||i.userData?.bpIfcHidden){i.visible=!1;continue}if(i.visible=!0,!i.isMesh)continue;let s=Array.isArray(i.material)?i.material:[i.material];for(let a of s){if(!a)continue;let l=a.userData?.presetOpacity,u=typeof l=="number"?o*Math.max(0,Math.min(1,l)):o;u<1?(a.transparent=!0,a.opacity=u,a.depthWrite=!1,a.depthTest=!0,a.side=Mt,a.forceSinglePass=!0,a.userData.needsDepthPeel=!0):(a.transparent=!1,a.opacity=1,a.depthWrite=!0,a.depthTest=!0,a.side=Mt,a.forceSinglePass=!1,a.blending=Qr,a.userData.needsDepthPeel=!1),a.needsUpdate=!0}typeof i.userData.opaqueRenderOrder!="number"&&(i.userData.opaqueRenderOrder=i.renderOrder||0),i.renderOrder=o<1?0:i.userData.opaqueRenderOrder,Bm(i,o,r);for(let a of i.children||[]){if(!a?.userData?.isSectionCap||!a.material)continue;a.visible=!0,a.renderOrder=i.renderOrder;let l=Array.isArray(a.material)?a.material:[a.material];for(let u of l)u&&(u.opacity=o,u.transparent=o<1,u.depthWrite=o>=1,u.depthTest=!0,u.forceSinglePass=o<1,u.side=Mt,u.needsUpdate=!0)}}}var zm={floor:{color:[230,115,20],roughness:.68,metalness:0,map:"wood"},eps:{color:[70,230,25],roughness:.94,metalness:0,map:"foam"},masonry:{color:[225,70,40],roughness:.9,metalness:0,map:"masonry"},column:{color:[225,70,40],roughness:.9,metalness:0,map:"masonry"},venec:{color:[200,55,35],roughness:.9,metalness:0,map:"masonry"},plaster:{color:[255,225,120],roughness:.92,metalness:0,map:"plaster"},furniture:{color:[255,150,0],roughness:.38,metalness:0,clearcoat:.35,clearcoatRoughness:.28,map:"wood"},cabinet:{color:[214,148,40],roughness:.4,metalness:0,clearcoat:.3,clearcoatRoughness:.3,map:"wood"},gridfinity:{color:[150,154,160],roughness:.6,metalness:0},worktop:{color:[236,233,226],roughness:.3,metalness:0,clearcoat:.4,clearcoatRoughness:.2,map:"plaster"},hob:{color:[24,24,27],roughness:.1,metalness:0,clearcoat:.8,clearcoatRoughness:.05,map:"none"},appliance:{color:[176,190,205],roughness:.28,metalness:.65,map:"metal"},sink:{color:[40,185,195],roughness:.22,metalness:.15,map:"none"},rug:{color:[150,70,175],roughness:.92,metalness:0,map:"none"},light:{color:[255,210,40],roughness:.35,metalness:.2,map:"metal"},wall_plate:{color:[200,85,10],roughness:.55,metalness:0,map:"wood"},pocket_frame:{color:[235,185,80],roughness:.7,metalness:0,map:"plaster"},wall_gkf:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},rafters:{color:[200,85,10],roughness:.55,metalness:0,map:"wood"},plenum_wool:{color:[0,210,155],roughness:.97,metalness:0,map:"wool"},racking_strap:{color:[70,70,80],roughness:.45,metalness:.8,map:"metal"},tie_rod:{color:[35,38,44],roughness:.35,metalness:.9,map:"metal"},slope_light:{color:[28,28,30],roughness:.4,metalness:.6,map:"metal"},roofing:{color:[235,15,15],roughness:.32,metalness:.45,map:"metal"},glazing:{color:[140,210,255],roughness:.08,metalness:.05,map:"none"},slope_naturheld_140:{color:[15,85,245],roughness:.78,metalness:.08,map:"plaster"},slope_gkf:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},slope_cd:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},slope_nonius:{color:[90,90,100],roughness:.4,metalness:.75,map:"metal"},soffit_mineral_wool:{color:[0,210,155],roughness:.97,metalness:0,map:"wool"},soffit_naturheld_140:{color:[15,85,245],roughness:.78,metalness:.08,map:"plaster"},soffit_ud:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},soffit_gkf:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},soffit_gkb:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},soffit_cd:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},soffit_nonius:{color:[90,90,100],roughness:.4,metalness:.75,map:"metal"},soffit_duct:{color:[168,176,188],roughness:.35,metalness:.85,map:"metal"},bass_mineral_wool:{color:[0,210,155],roughness:.97,metalness:0,map:"wool"},bass_gkb:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},bass_cd:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},bass_wall_hanger:{color:[90,90,100],roughness:.4,metalness:.75,map:"metal"},tile:{color:[222,205,176],roughness:.42,metalness:0,map:"none"},grout:{color:[48,46,44],roughness:.9,metalness:0,map:"none"},drain:{color:[176,184,190],roughness:.28,metalness:.7,map:"metal"},fixture:{color:[236,236,232],roughness:.35,metalness:0,map:"none"},prewall:{color:[196,184,168],roughness:.8,metalness:0,map:"none"},screen:{color:[170,210,220],roughness:.08,metalness:.05,map:"none"},profile:{color:[190,196,200],roughness:.25,metalness:.85,map:"metal"},vanity:{color:[186,140,90],roughness:.55,metalness:0,map:"wood"}},ec=new Map;function Fm(t){if(!t||t==="none")return null;let e=ec.get(t);if(e)return e;let n=128,o=document.createElement("canvas");o.width=n,o.height=n;let r=o.getContext("2d");if(!r)return null;if(t==="wood"){r.fillStyle="#c49858",r.fillRect(0,0,n,n);for(let s=0;s<n;s++){let a=Math.sin(s*.35)*8+Math.sin(s*.11)*4,l=130+s*17%50;r.strokeStyle=`rgba(${l-40}, ${l-60}, ${l-100}, 0.55)`,r.lineWidth=1.2,r.beginPath(),r.moveTo(0,s+a*.15),r.lineTo(n,s-a*.1),r.stroke()}for(let s=0;s<60;s++){let a=s*37%n,l=s*53%n;r.fillStyle="rgba(70, 40, 15, 0.22)",r.fillRect(a,l,2,7+s%5)}}else if(t==="foam"){r.fillStyle="#9ed468",r.fillRect(0,0,n,n);for(let s=0;s<n;s+=7)for(let a=0;a<n;a+=7){let l=s/7%2*3.5,u=2.4+a*s%5*.2;r.beginPath(),r.arc(a+l+3.5,s+3.5,u,0,Math.PI*2),r.fillStyle="rgba(255,255,255,0.55)",r.fill(),r.strokeStyle="rgba(40,90,30,0.35)",r.stroke()}}else if(t==="plaster"){let s=r.createImageData(n,n);for(let a=0;a<s.data.length;a+=4){let l=200+a*13%45;s.data[a]=l,s.data[a+1]=l-10,s.data[a+2]=l-22,s.data[a+3]=255}r.putImageData(s,0,0)}else if(t==="wool"){r.fillStyle="#88c860",r.fillRect(0,0,n,n);for(let s=0;s<1400;s++){let a=s*47%n,l=s*91%n;r.fillStyle=s%3===0?"rgba(255,255,255,0.4)":"rgba(30,70,20,0.28)",r.fillRect(a,l,1+s%2,2+s%3)}}else if(t==="metal"){let s=r.createLinearGradient(0,0,n,n);s.addColorStop(0,"#a02820"),s.addColorStop(.4,"#f07060"),s.addColorStop(.55,"#701810"),s.addColorStop(1,"#d04838"),r.fillStyle=s,r.fillRect(0,0,n,n);for(let a=0;a<n;a+=9)r.fillStyle="rgba(255,255,255,0.22)",r.fillRect(0,a,n,2),r.fillStyle="rgba(0,0,0,0.28)",r.fillRect(0,a+4,n,2)}else if(t==="masonry"){r.fillStyle="#b88868",r.fillRect(0,0,n,n);let s=16,a=32;for(let l=0;l<n/s;l++){let u=l%2*(a/2);for(let f=-1;f<n/a+1;f++){let p=f*a+u,h=l*s;r.fillStyle=`rgba(${170+(l+f)%3*18}, ${110+l%4*10}, ${70+f%3*12}, 0.75)`,r.fillRect(p+1,h+1,a-2,s-2),r.strokeStyle="rgba(70,45,30,0.55)",r.strokeRect(p+.5,h+.5,a-1,s-1)}}}else return null;let i=new ai(o);return i.colorSpace=zt,i.wrapS=yn,i.wrapT=yn,i.repeat.set(2.5,2.5),i.needsUpdate=!0,ec.set(t,i),i}function If(t){return new at(t[0]/255,t[1]/255,t[2]/255)}function Vm(t){return Lm[t]||[160,160,160]}function wr(t,e,n=0){t.side=Mt,n>0?(t.polygonOffset=!0,t.polygonOffsetFactor=-n,t.polygonOffsetUnits=-n*2):(t.polygonOffset=!1,t.polygonOffsetFactor=0,t.polygonOffsetUnits=0),e?(t.clippingPlanes=e,t.clipIntersection=!1):t.clippingPlanes=[],nc(t,n),br(t),t.needsUpdate=!0}function Of(t){t.computeBoundingBox();let e=t.boundingBox,n=new P;e.getSize(n);let o=Math.max(n.x,1e-6),r=Math.max(n.y,1e-6),i=Math.max(n.z,1e-6),s=Math.max(o,r,i);t.getAttribute("normal")||t.computeVertexNormals();let a=t.getAttribute("position"),l=t.getAttribute("normal");if(!a)return s;let u=t.getAttribute("uv");if(u&&u.count===a.count)return s;let f=new Float32Array(a.count*2),p=new P;for(let h=0;h<a.count;h++){p.fromBufferAttribute(a,h);let m=Math.abs(l.getX(h)),y=Math.abs(l.getY(h)),g=Math.abs(l.getZ(h)),v,x;y>=m&&y>=g?(v=(p.x-e.min.x)/o,x=(p.z-e.min.z)/i):m>=g?(v=(p.z-e.min.z)/i,x=(p.y-e.min.y)/r):(v=(p.x-e.min.x)/o,x=(p.y-e.min.y)/r),f[h*2]=v,f[h*2+1]=x}return t.setAttribute("uv",new bt(f,2)),s}function Um(t,e){let n=Fm(t);if(!n)return null;let o=n.clone();o.needsUpdate=!0;let r=Math.max(1.2,Math.min(12,e/400));return o.repeat.set(r,r),o}function Hi(t){let e=new Set(ec.values());for(let n of t)if(n){for(let o of["map","normalMap","roughnessMap","aoMap"]){let r=n[o];r&&(!e.has(r)&&!r.userData?.bpShared&&r.dispose?.(),n[o]=null)}n.dispose?.()}}function Nf(t,e,n={}){let o=n.clippingPlanes??null,r=e===xr,i=n.opacityByLabel??null,s=n.edgeMode??"transparent";for(let[a,l]of t){let u=Vm(a),f=tc[a]??0,p=1e3;if(r)for(let v of l)v.isMesh&&v.geometry&&(p=Math.max(p,Of(v.geometry)));let h=1,m;if(r){let v=zm[a]||{color:u,roughness:.7,metalness:0,map:"none"};h=typeof v.opacity=="number"?v.opacity:1;let x=If(v.color),T=Um(v.map||"none",p);v.clearcoat?m=new xt({color:x,map:T,roughness:v.roughness,metalness:v.metalness,clearcoat:v.clearcoat,clearcoatRoughness:v.clearcoatRoughness??.3,envMapIntensity:.85}):m=new Ot({color:x,map:T,roughness:v.roughness,metalness:v.metalness,envMapIntensity:v.metalness>.05?1.1:.55})}else m=new St({color:If(u)});wr(m,o,f),m.userData.presetOpacity=h;let y=new Set;for(let v of l){if(!v.isMesh)continue;let x=v.material;if(x){let T=Array.isArray(x)?x:[x];for(let S of T)y.add(S)}v.material=m,v.userData.opaqueRenderOrder=f,v.renderOrder=f}y.delete(m),Hi(y);let g=1;i&&(i instanceof Map?g=i.has(a)?i.get(a):1:typeof i[a]=="number"&&(g=i[a])),un(l,Number(g)||0,{edgeMode:s})}}function Bf(t,e){let o=(Array.isArray(t)?t:[t]).map(r=>{if(!r)return new Ot({color:13421772,roughness:.65,metalness:0,side:rr});let i=r.color?r.color.clone():new at(13421772),s=typeof r.roughness=="number"?r.roughness:.65,a=typeof r.metalness=="number"?r.metalness:0,l=null;r.map&&e&&(Of(e),l=r.map.clone(),l.needsUpdate=!0);let u=new Ot({color:i,map:l,roughness:s,metalness:a,side:rr,transparent:!!r.transparent,opacity:typeof r.opacity=="number"?r.opacity:1});return u.clippingPlanes=null,u.clipIntersection=!1,u});return Array.isArray(t)?o:o[0]}function zf(){try{let t=localStorage.getItem(Lf);if(t&&Im.includes(t))return t}catch{}return Ii}function Ff(t){try{localStorage.setItem(Lf,t)}catch{}}var Tn=1e-5,Vf=new WeakMap;function jt(t,e,n,o){let r=n/(n-o);return t.clone().lerp(e,r)}function Wm(t,e,n){let[o,r,i]=t,s=e.distanceToPoint(o),a=e.distanceToPoint(r),l=e.distanceToPoint(i),u=s>=-Tn,f=a>=-Tn,p=l>=-Tn,h=(u?1:0)+(f?1:0)+(p?1:0);if(h===3){n.push([o,r,i]);return}if(h===0)return;let m=[o,r,i],y=[s,a,l],g=[u,f,p];if(h===1){let S=g.findIndex(Boolean),M=(S+1)%3,_=(S+2)%3,H=m[S],O=jt(m[S],m[M],y[S],y[M]),B=jt(m[S],m[_],y[S],y[_]);n.push([H,O,B]);return}let v=g.findIndex(S=>!S),x=(v+1)%3,T=(v+2)%3;if(g[x]){let S=m[x],M=m[T],_=jt(m[v],m[x],y[v],y[x]),H=jt(m[v],m[T],y[v],y[T]);n.push([S,M,_]),n.push([M,H,_])}else{let S=m[T],M=jt(m[v],m[x],y[v],y[x]),_=jt(m[v],m[T],y[v],y[T]);n.push([S,M,_])}}function Gm(t,e){let[n,o,r]=t,i=e.distanceToPoint(n),s=e.distanceToPoint(o),a=e.distanceToPoint(r),l=i>=-Tn,u=s>=-Tn,f=a>=-Tn,p=(l?1:0)+(u?1:0)+(f?1:0);if(p===0||p===3)return null;let h=[n,o,r],m=[i,s,a],y=[l,u,f];if(p===1){let T=y.findIndex(Boolean),S=(T+1)%3,M=(T+2)%3;return[jt(h[T],h[S],m[T],m[S]),jt(h[T],h[M],m[T],m[M])]}let g=y.findIndex(T=>!T),v=(g+1)%3,x=(g+2)%3;return y[v]?[jt(h[g],h[v],m[g],m[v]),jt(h[g],h[x],m[g],m[x])]:[jt(h[g],h[v],m[g],m[v]),jt(h[g],h[x],m[g],m[x])]}function jm(t,e,n){let o=t.clone(),r=e.clone();for(let i of n){let s=i.distanceToPoint(o),a=i.distanceToPoint(r),l=s>=-Tn,u=a>=-Tn;if(l&&u)continue;if(!l&&!u)return null;let f=jt(o,r,s,a);l?r=f:o=f}return o.distanceToSquared(r)<Tn*Tn?null:[o,r]}function qm(t,e){let n=t;for(let o of e){let r=[];for(let i of n)Wm(i,o,r);if(n=r,n.length===0)break}return n}function $m(t,e){let n=t.getAttribute("position");if(!n)return[];let o=new P,r=[],i=t.getIndex();function s(a,l,u){r.push([o.fromBufferAttribute(n,a).applyMatrix4(e).clone(),o.fromBufferAttribute(n,l).applyMatrix4(e).clone(),o.fromBufferAttribute(n,u).applyMatrix4(e).clone()])}if(i)for(let a=0;a<i.count;a+=3)s(i.getX(a),i.getX(a+1),i.getX(a+2));else for(let a=0;a<n.count;a+=3)s(a,a+1,a+2);return r}function Km(t){let e=t.getAttribute("position");if(!e)return[];let n=new P,o=[],r=t.getIndex();function i(s,a,l){o.push([n.fromBufferAttribute(e,s).clone(),n.fromBufferAttribute(e,a).clone(),n.fromBufferAttribute(e,l).clone()])}if(r)for(let s=0;s<r.count;s+=3)i(r.getX(s),r.getX(s+1),r.getX(s+2));else for(let s=0;s<e.count;s+=3)i(s,s+1,s+2);return o}var mo=1e-6,Uf=2e-4,Xm=2e-4,Wf=new WeakMap;function Zm(t){let e="";for(let n of t)e+=`${n.normal.x.toFixed(6)},${n.normal.y.toFixed(6)},${n.normal.z.toFixed(6)},${n.constant.toFixed(6)};`;return e}function Gf(t){let e=n=>Math.round(n/mo);return`${e(t.x)},${e(t.y)},${e(t.z)}`}function $f(t,e){let n=Zm(e),o=Wf.get(t);if(o&&o.key===n)return o;let r=[],i=[],s=Vf.get(t);if(s||(s=Km(t),Vf.set(t,s)),s.length&&e?.length)for(let l=0;l<e.length;l++){let u=e[l],f=e.filter((h,m)=>m!==l),p=[];for(let h of s){let m=Gm(h,u);if(!m)continue;let y=f.length?jm(m[0],m[1],f):m;y&&(p.push(y),r.push(y[0].x,y[0].y,y[0].z,y[1].x,y[1].y,y[1].z))}i.push(p)}let a={key:n,segments:new Float32Array(r),perPlane:i};return Wf.set(t,a),a}function Ym(t,e,n){let o=new Map;for(let l of t.keys())o.set(l,l);function r(l){let u=l;for(;o.get(u)!==u;){let f=o.get(o.get(u));o.set(u,f),u=f}return u}function i(l){let u=r(l),f=0;for(let p of n.get(u)||[])e[p].dead||f++;return f}function s(){let l=[];for(let u of t.keys())r(u)===u&&i(u)%2&&l.push(u);return l}let a=Uf*Uf;for(let l=0;l<e.length+2;l++){let u=s();if(u.length<2)break;let f=-1,p=-1,h=1/0;for(let x=0;x<u.length;x++){let T=t.get(u[x]);for(let S=x+1;S<u.length;S++){let M=t.get(u[S]),_=T.x-M.x,H=T.y-M.y,O=T.z-M.z,B=_*_+H*H+O*O;B<h&&(h=B,f=x,p=S)}}if(h>a)break;let m=u[f],y=u[p],g=t.get(m),v=t.get(y);g.add(v).multiplyScalar(.5);for(let x of n.get(y)||[]){let T=e[x];if(T.dead)continue;let S=r(T.a===y?T.b:T.a);if(S===m){T.dead=!0;continue}T.a=m,T.b=S,n.has(m)||n.set(m,[]),n.get(m).push(x)}o.set(y,m)}}function Qm(t){let e=new Map,n=[],o=new Map;for(let[s,a]of t){let l=Gf(s),u=Gf(a);if(l===u)continue;e.has(l)||e.set(l,s.clone()),e.has(u)||e.set(u,a.clone());let f=n.length;n.push({a:l,b:u,used:!1,dead:!1}),o.has(l)||o.set(l,[]),o.has(u)||o.set(u,[]),o.get(l).push(f),o.get(u).push(f)}Ym(e,n,o);function r(s,a){let l=o.get(s)||[],u=-1,f=-1/0,p=e.get(s),h=a?e.get(a):null;for(let m of l){if(n[m].used||n[m].dead)continue;if(!h)return m;let y=n[m],g=y.a===s?y.b:y.a,v=e.get(g),x=p.x-h.x,T=p.y-h.y,S=p.z-h.z,M=v.x-p.x,_=v.y-p.y,H=v.z-p.z,O=x*M+T*_+S*H;O>f&&(f=O,u=m)}return u}let i=[];for(let s=0;s<n.length;s++){if(n[s].used||n[s].dead)continue;let a=[],l=[],u=s,f=n[u].a,p=f,h=null,m=!1,y=n.length+2;for(let g=0;g<y;g++){n[u].used=!0,l.push(u),a.push(e.get(f).clone());let v=n[u].a===f?n[u].b:n[u].a;if(v===p){m=!0;break}let x=r(v,f);if(x<0)break;h=f,f=v,u=x}m&&a.length>=3&&i.push(a)}return i}function Jm(t){let e=t.clone().normalize(),n=Math.abs(e.x)<.9?new P(1,0,0):new P(0,1,0),o=new P().crossVectors(n,e).normalize(),r=new P().crossVectors(e,o).normalize();return{u:o,v:r,n:e}}function eg(t,e,n,o){return t.map(r=>{let i=r.clone().sub(e);return{x:i.dot(n),y:i.dot(o),p3:r}})}function tg(t){let e=0;for(let n=0;n<t.length;n++){let o=(n+1)%t.length;e+=t[n].x*t[o].y-t[o].x*t[n].y}return e*.5}function ng(t){return tg(t)<0&&t.reverse(),t}function jf(t,e,n){let o=!1;for(let r=0,i=n.length-1;r<n.length;i=r++){let s=n[r].y,a=n[i].y,l=n[r].x,u=n[i].x;s>e!=a>e&&t<(u-l)*(e-s)/(a-s+0)+l&&(o=!o)}return o}function Hn(t,e,n){return(e.x-t.x)*(n.y-t.y)-(e.y-t.y)*(n.x-t.x)}function og(t,e,n,o){let r=Hn(t,e,n),i=Hn(t,e,o),s=Hn(n,o,t),a=Hn(n,o,e);return r*i<0&&s*a<0}function qf(t,e,n,o){let r=n.length;for(let i=0;i<r;i++){let s=(i+1)%r;if(!(o>=0&&(i===o||s===o))&&og(t,e,n[i],n[s]))return!0}return!1}function rg(t,e){let n=0;for(let h=1;h<e.length;h++)e[h].x>e[n].x&&(n=h);let o=e[n],r=-1,i=1/0,s=t.length;for(let h=0;h<s;h++){let m=t[h],y=t[(h+1)%s];if(m.y>o.y==y.y>o.y)continue;let g=y.y-m.y;if(Math.abs(g)<1e-15)continue;let v=(o.y-m.y)/g;if(v<-1e-8||v>1+1e-8)continue;let x=m.x+v*(y.x-m.x);x>=o.x-1e-8&&x<i&&(i=x,r=h)}let a=[];r>=0&&a.push(r,(r+1)%s);let l=0,u=1/0;for(let h=0;h<s;h++){let m=(t[h].x-o.x)**2+(t[h].y-o.y)**2;m<u&&(u=m,l=h)}a.push(l);let f=-1;for(let h of a)if(!qf(o,t[h],t,h)&&!qf(o,t[h],e,n)){f=h;break}if(f<0)return null;let p=[];for(let h=0;h<s;h++)if(p.push(t[h]),h===f){for(let m=0;m<e.length;m++)p.push(e[(n-m+e.length)%e.length]);p.push(e[n]),p.push(t[h])}return p}function rc(t,e){return(t.x-e.x)**2+(t.y-e.y)**2<=mo*mo}function ig(t,e,n,o){if(rc(t,e)||rc(t,n)||rc(t,o))return!1;let r=Hn(e,n,t),i=Hn(n,o,t),s=Hn(o,e,t),a=r<-1e-14||i<-1e-14||s<-1e-14,l=r>1e-14||i>1e-14||s>1e-14;return!(a&&l)}function sg(t){let e=[];for(let r of t){let i=e[e.length-1];i&&(i.x-r.x)**2+(i.y-r.y)**2<mo*mo||e.push(r)}if(e.length>=2){let r=e[0],i=e[e.length-1];(r.x-i.x)**2+(r.y-i.y)**2<mo*mo&&e.pop()}let n=[],o=e.length*e.length+8;for(;e.length>3&&o-- >0;){let r=!1,i=e.length;for(let s=0;s<i;s++){let a=(s+i-1)%i,l=(s+1)%i,u=e[a],f=e[s],p=e[l],h=Hn(u,f,p);if(h<-1e-14)continue;if(h<=1e-14){e.splice(s,1),r=!0;break}let m=!1;for(let y=0;y<i;y++)if(!(y===s||y===a||y===l)&&ig(e[y],u,f,p)){m=!0;break}if(!m){n.push([u.p3,f.p3,p.p3]),e.splice(s,1),r=!0;break}}if(!r)break}return e.length===3&&Hn(e[0],e[1],e[2])>1e-14&&n.push([e[0].p3,e[1].p3,e[2].p3]),n}function ag(t,e,n){if(!t.length)return[];let{u:o,v:r,n:i}=Jm(e.normal),s=t[0][0],a=t.map(f=>ng(eg(f,s,o,r))),l=a.map((f,p)=>{let h=f[0],m=0;for(let y=0;y<a.length;y++)y!==p&&jf(h.x,h.y,a[y])&&m++;return m}),u=[];for(let f=0;f<a.length;f++){if(l[f]%2!==0)continue;let p=a[f].slice();for(let m=0;m<a.length;m++){if(l[m]!==l[f]+1||!jf(a[m][0].x,a[m][0].y,p))continue;let y=rg(p,a[m]);y&&(p=y)}let h=sg(p);for(let m of h)u.push(m.map(y=>y.clone().addScaledVector(i,n)))}return u}function Kf(t,e){return!t||!e?.length?[]:$f(t,e).perPlane}function Xf(t,e,n=0){if(!t?.length||!e)return new Float32Array(0);let o=Qm(t),r=ag(o,e,Xm+Math.max(0,n));if(!r.length)return new Float32Array(0);let i=new Float32Array(r.length*9),s=0;for(let[a,l,u]of r)i[s++]=a.x,i[s++]=a.y,i[s++]=a.z,i[s++]=l.x,i[s++]=l.y,i[s++]=l.z,i[s++]=u.x,i[s++]=u.y,i[s++]=u.z;return i}function Af(t,e){return!t||!e?.length?new Float32Array(0):$f(t,e).segments}function Ci(t,e){if(!t?.length)return[];let n=new Tt().copy(e).invert();return t.map(o=>o.clone().applyMatrix4(n))}function cg(t){let e=new Float32Array(t.length*9),n=0;for(let[r,i,s]of t)e[n++]=r.x,e[n++]=r.y,e[n++]=r.z,e[n++]=i.x,e[n++]=i.y,e[n++]=i.z,e[n++]=s.x,e[n++]=s.y,e[n++]=s.z;let o=new Vt;return o.setAttribute("position",new bt(e,3)),o.computeVertexNormals(),o}function Zf(t,e){if(!t.visible||!t.geometry)return null;let n=$m(t.geometry,t.matrixWorld);if(n.length===0)return null;let o=e.length?qm(n,e):n;if(o.length===0)return null;let r=cg(o),i=Bf(t.material,r),s=new We(r,i);return s.name=t.name,s}function vr(t={}){let e=t.min??0,n=t.max??1,o=t.step??.001,r=!!t.thumbScrubOnly,i=Er(t.value??e,e,n),s=document.createElement("div");s.className="coop-range",s.setAttribute("role","slider"),s.tabIndex=0,t.ariaLabel&&s.setAttribute("aria-label",t.ariaLabel),s.setAttribute("aria-valuemin",String(e)),s.setAttribute("aria-valuemax",String(n));let a=document.createElement("div");a.className="coop-range-track";let l=document.createElement("div");l.className="coop-range-fill";let u=document.createElement("div");u.className="coop-range-thumb",a.append(l,u),s.append(a);let f=10,p=14,h=null,m=0,y=0,g=!1,v=!1,x=!1,T=!0;function S(){let I=`${(n===e?0:(i-e)/(n-e))*100}%`;l.style.width=I,u.style.left=I,s.setAttribute("aria-valuenow",String(i));let L=t.formatAriaValue?.(i)??String(i);s.setAttribute("aria-valuetext",L)}function M(w,I){let L=typeof u.getBoundingClientRect=="function"?u.getBoundingClientRect():null;return!L||!(L.width>0)||!(L.height>0)?!0:w>=L.left-p&&w<=L.right+p&&I>=L.top-p&&I<=L.bottom+p}function _(w,I="input"){let L=lg(Er(w,e,n),e,n,o);if(L===i&&I==="silent"){S();return}i=L,S(),(I==="input"||I==="change")&&t.onInput?.(i),I==="change"&&t.onChange?.(i)}function H(w){let I=a.getBoundingClientRect(),L=Math.max(I.width,1),D=Er((w-I.left)/L,0,1);return e+D*(n-e)}function O(w){if(h==null)return;let I=v;h=null,g=!1,v=!1,T=!0,I&&t.onScrubEnd?.(),w&&I&&t.onChange?.(i)}function B(w){h==null&&(w.pointerType==="mouse"&&w.button!==0||(h=w.pointerId,m=w.clientX,y=w.clientY,x=!1,g=!1,v=!1,T=!r||M(w.clientX,w.clientY)))}function Z(w){if(h!==w.pointerId)return;let I=w.clientX-m,L=w.clientY-y;if(!x&&Math.hypot(I,L)>f&&(x=!0),!g){if(!x)return;if(w.pointerType==="touch"&&Math.abs(L)>=Math.abs(I)){O(!1);return}if(!T){O(!1);return}g=!0,v=!0,t.onScrubStart?.();try{s.setPointerCapture(w.pointerId)}catch{}}_(H(w.clientX),"input"),w.preventDefault()}function ue(w){if(h===w.pointerId){if(!x&&!v){h=null,g=!1,v=!1,T=!0,t.onTap?.();return}O(!0)}}function W(w){h===w.pointerId&&O(!1)}function k(w){let I=n-e,L=o>0?o:I/100,D=I/10,j=i;switch(w.key){case"ArrowLeft":case"ArrowDown":j=i-L;break;case"ArrowRight":case"ArrowUp":j=i+L;break;case"PageDown":j=i-D;break;case"PageUp":j=i+D;break;case"Home":j=e;break;case"End":j=n;break;case"Enter":case" ":w.preventDefault(),t.onTap?.();return;default:return}w.preventDefault(),_(j,"change")}return s.addEventListener("pointerdown",B),s.addEventListener("pointermove",Z),s.addEventListener("pointerup",ue),s.addEventListener("pointercancel",W),s.addEventListener("keydown",k),S(),{el:s,get value(){return i},set value(w){_(w,"silent")},refresh(){S()}}}function Er(t,e,n){return Math.min(n,Math.max(e,t))}function lg(t,e,n,o){if(!(o>0))return Er(t,e,n);let r=Math.round((t-e)/o),i=Number((e+r*o).toPrecision(12));return Er(i,e,n)}function Oi(t){if(t.blocked||t.modifiers||t.button!==void 0&&t.button!==0||(t.pointers??1)>1||t.consumed)return"ignore";if(Math.hypot(t.dx??0,t.dy??0)>(t.slop??12))return"drag";let n=t.longPressMs??500;return!t.released&&(t.dt??0)>=n?"longpress":t.released?"tap":"pending"}var Bi=12,nd=500,ug=Math.PI/2,od=.03,Yf=.001;function fg(t){let e=Math.min(1,Math.max(0,t));return e<.5?4*e*e*e:1-(-2*e+2)**3/2}function dg(t){return t.blocked||t.modifiers||t.button!==void 0&&t.button!==0||(t.pointers??1)>1?"ignore":Math.hypot(t.dx,t.dy)>Bi?"drag":"tap"}function zi(t,e){return(e>=0?1:-1)*t*ug}function pg(t,e=null){let n=t.length,o=new Map,r=a=>{let l=o.has(a)?o.get(a):a;return l!==a?(l=r(l),o.set(a,l)):o.has(a)||o.set(a,a),l},i=(a,l)=>{let u=r(a),f=r(l);u!==f&&o.set(u,f)};if(e){let a=new Map,l=1e4,u=e.count??t.reduce((f,p)=>Math.max(f,p),0)+1;for(let f=0;f<u;f++){let p=`${Math.round(e.getX(f)*l)},${Math.round(e.getY(f)*l)},${Math.round(e.getZ(f)*l)}`,h=a.get(p);h===void 0?a.set(p,f):i(f,h)}}for(let a=0;a+2<n;a+=3)i(t[a],t[a+1]),i(t[a+1],t[a+2]);let s=new Map;for(let a=0;a+2<n;a+=3){let l=r(t[a]),u=s.get(l);u||(u=[],s.set(l,u)),u.push(a)}return[...s.values()]}function Qf(t){let e=t.geometry,n=e?.getIndex?.(),o=e?.getAttribute?.("position");if(!n||!o||!t.parent)return[t];let r=pg(n.array,o);if(r.length<2)return[t];let i=e.getAttribute("normal"),s=[];for(let a of r){let l=new Map,u=[],f=[],p=[],h=g=>{let v=l.get(g);return v!==void 0||(v=u.length/3,l.set(g,v),u.push(o.getX(g),o.getY(g),o.getZ(g)),i&&f.push(i.getX(g),i.getY(g),i.getZ(g))),v};for(let g of a)p.push(h(n.getX(g)),h(n.getX(g+1)),h(n.getX(g+2)));let m=new Vt;m.setAttribute("position",new so(u,3)),f.length&&m.setAttribute("normal",new so(f,3)),m.setIndex(p);let y=new We(m,t.material);y.name=t.name,y.position.copy(t.position),y.quaternion.copy(t.quaternion),y.scale.copy(t.scale),y.visible=t.visible,t.parent.add(y),s.push(y)}return t.parent.remove(t),e.dispose?.(),s}function hg(t,e=[]){let n=[];t.traverse(i=>{let s=i.name||"";if(Ct(s).part!=="door")return;let a=i.parent?.name||"";Ct(a).part!=="door"&&n.push(i)});let o=new Set((e||[]).filter(i=>i&&(i.kind==="drawer"||i.kind==="hinged")&&i.element).map(i=>String(i.element)));for(let i of e||[])if(sc(i))for(let s of i.joints)for(let a of s.elements)o.add(String(a.element));o.size&&t.traverse(i=>{let s=Ct(i.name||"");!s.element||!o.has(s.element)||Ct(i.parent?.name||"").element!==s.element&&n.push(i)});let r=[];for(let i of n){if(i.isMesh){r.push(...Qf(i));continue}let s=[];if(i.traverse(a=>{a.isMesh&&s.push(a)}),s.length===1&&!s[0].userData.bpMergedPrimitives){let a=Qf(s[0]);if(a.length>1){r.push(...a);continue}}r.push(i)}return r}function mg(t,e,n=od){let o=[];for(let a of t)for(let l of e){if(!l)continue;let u=l.kind==="drawer"&&Array.isArray(l.slide),f=id(l)||sd(l);if(!u&&!f&&(l.kind!=="hinged"||!l.hinge))continue;let p=l.center;if(!Array.isArray(p)||p.length<3)continue;let h=a.center.x-Number(p[0]),m=a.center.y-Number(p[1]),y=a.center.z-Number(p[2]),g=Math.hypot(h,m,y);g<=n&&o.push({distance:g,entry:a,record:l})}o.sort((a,l)=>a.distance-l.distance);let r=new Set,i=new Set,s=[];for(let a of o)r.has(a.entry)||i.has(a.record.id)||(r.add(a.entry),i.add(a.record.id),s.push({entry:a.entry,record:a.record}));return s}function gg(t){return t.updateWorldMatrix(!0,!0),new Ze().setFromObject(t).getCenter(new P)}function yg(t,e){let n=t.parent;if(!n)return null;if(e.kind==="drawer")return bg(t,e);if(id(e))return Ag(t,e);if(sd(e))return Sg(t,e);let o=new je;o.name=`hinge:${e.id}`,n.add(o),n.updateWorldMatrix(!0,!1);let r=new P(Number(e.hinge[0]),Number(e.hinge[1]),Number(e.hinge[2]));o.position.copy(n.worldToLocal(r)),o.updateWorldMatrix(!0,!1),o.attach(t);let i={id:e.id,pivot:o,host:t,sign:Number(e.sign)>=0?1:-1,goal:0,anim:null},s=a=>{a.userData.bpDoor=i};return s(o),t.traverse(s),i}function bg(t,e){let n=t.parent;if(!n)return null;let o=new je;o.name=`drawer:${e.id}`,n.add(o),n.updateWorldMatrix(!0,!1);let r=e.center.map(Number),i=e.slide.map(Number),s=n.worldToLocal(new P(r[0],r[1],r[2])),a=n.worldToLocal(new P(r[0]+i[0],r[1]+i[1],r[2]+i[2]));o.updateWorldMatrix(!0,!1),o.attach(t);let l={id:e.id,kind:"drawer",pivot:o,host:t,slideLocal:a.sub(s),sign:1,goal:0,anim:null,parentId:e.parent?String(e.parent):null,ridesId:e.rides?String(e.rides):null,coupledDefault:!!e.coupled,coupled:!!e.coupled,parent:null,children:[]},u=f=>{f.userData.bpDoor=l};return u(o),t.traverse(u),l}function sc(t){return!!(t&&t.kind==="linkage"&&Array.isArray(t.joints)&&t.joints.length>0&&t.joints.every((e,n)=>e&&Array.isArray(e.elements)&&Array.isArray(e.pivot)&&Array.isArray(e.axis)&&Array.isArray(e.angles)&&e.angles.length>0&&(e.parent===null||e.parent===void 0||Number.isInteger(e.parent)&&e.parent>=0&&e.parent<n)))}function ic(t,e){let n=t.length;if(!n)return 0;if(n===1)return Number(t[0]);let o=Math.min(1,Math.max(0,e))*(n-1),r=Math.min(n-2,Math.floor(o)),i=o-r;return Number(t[r])*(1-i)+Number(t[r+1])*i}function xg(t,e,n=new Set,o=od){return e.joints.map(r=>{let i=[];for(let s of r.elements){let a=Array.isArray(s?.center)?s.center.map(Number):null;if(!a||a.length<3)continue;let l=null,u=o;for(let f of t){if(n.has(f)||Ct(f.host.name||"").element!==String(s.element))continue;let p=Math.hypot(f.center.x-a[0],f.center.y-a[1],f.center.z-a[2]);p<=u&&(l=f,u=p)}l&&(n.add(l),i.push(l.host))}return i})}var wg=new P(0,1,0);function Eg(t,e){if(!sc(t))return null;let n=e[0]?.[0];if(!n?.parent)return null;let o=n.parent,r=[],i=[],s=new gt;t.joints.forEach((u,f)=>{let p=e[f]||[],h=u.parent===null||u.parent===void 0?null:r[u.parent];if(!p.length||u.parent!==null&&u.parent!==void 0&&!h){r.push(null);return}let m=h?h.pivot:p[0].parent||o;m.updateWorldMatrix(!0,!1),m.getWorldQuaternion(s).invert();let y=new je;y.name=`linkage:${t.id}:${f}`,m.add(y),y.position.copy(m.worldToLocal(new P(...u.pivot.map(Number))));let g=new P(...u.axis.map(Number)).applyQuaternion(s);if(g.lengthSq()<1e-12){m.remove(y),r.push(null);return}g.normalize();let v=y,x=null,T=u.stretch;if(T&&Array.isArray(T.along)&&Array.isArray(T.scales)&&T.scales.length){let _=new P(...T.along.map(Number)).applyQuaternion(s);if(_.lengthSq()>1e-12){let H=new gt().setFromUnitVectors(wg,_.normalize()),O=new je;O.quaternion.copy(H);let B=new je,Z=new je;Z.quaternion.copy(H).invert(),y.add(O),O.add(B),B.add(Z),v=Z,x={group:B,scales:T.scales.map(Number)}}}let S=null,M=u.slide;if(M&&Array.isArray(M.along)&&Array.isArray(M.amounts)&&M.amounts.length){let _=m.worldToLocal(new P(...u.pivot.map(Number))),H=m.worldToLocal(new P(...u.pivot.map((O,B)=>Number(O)+Number(M.along[B]))));S={base:_.clone(),along:H.sub(_),amounts:M.amounts.map(Number)}}v.updateWorldMatrix(!0,!1);for(let _ of p)v.attach(_),i.push(_);r.push({pivot:y,axis:g,angles:u.angles.map(Number),stretch:x,slide:S})});let a=r.filter(Boolean);if(!a.length)return null;let l={id:t.id,kind:"linkage",pivot:a[0].pivot,host:n,hosts:i,joints:a,duration:Number(t.duration_ms)>0?Number(t.duration_ms):nd,sign:1,goal:0,anim:null};rd(l,0);for(let u of a)u.pivot.traverse(f=>{f.userData.bpDoor=l});return l}function rd(t,e){for(let n of t.joints)n.pivot.quaternion.setFromAxisAngle(n.axis,ic(n.angles,e)),n.stretch&&n.stretch.group.scale.set(1,ic(n.stretch.scales,e),1),n.slide&&n.pivot.position.copy(n.slide.base).addScaledVector(n.slide.along,ic(n.slide.amounts,e))}function id(t){return!!(t&&t.kind==="sliding"&&Array.isArray(t.start)&&Array.isArray(t.end)&&Array.isArray(t.panels)&&t.panels.length>0)}var vg=new P(1,0,0);function sd(t){return!!(t&&t.kind==="sectional"&&["start","end","bottom","top","inward"].every(e=>Array.isArray(t[e]))&&Number(t.sections)>=1)}function Mg(t,e,n){if(t<=e||n<=0)return{y:t,z:0,tilt:0};let o=Math.PI/2*n;if(t<=e+o){let r=(t-e)/n;return{y:e+n*Math.sin(r),z:n*(1-Math.cos(r)),tilt:r}}return{y:e+n,z:n+(t-e-o),tilt:Math.PI/2}}function Tg(t,e){return t+Math.PI/2*Math.max(0,e)}function Sg(t,e){let n=t.parent;if(!n)return null;n.updateWorldMatrix(!0,!1),t.updateWorldMatrix(!0,!0);let o=_=>n.worldToLocal(new P(Number(_[0]),Number(_[1]),Number(_[2]))),r=o(e.start),i=o(e.end),s=o(e.bottom),a=o(e.top),l=o([Number(e.bottom[0])+Number(e.inward[0]),Number(e.bottom[1])+Number(e.inward[1]),Number(e.bottom[2])+Number(e.inward[2])]),u=i.clone().sub(r),f=a.clone().sub(s),p=f.length();if(u.lengthSq()<1e-12||p<1e-6)return null;u.normalize(),f.normalize();let h=l.sub(s);if(h.addScaledVector(f,-h.dot(f)).addScaledVector(u,-h.dot(u)),h.lengthSq()<1e-12)return null;h.normalize();let m=new P().crossVectors(f,h),y=new Tt().makeBasis(m,f,h),g=new je;g.name=t.name,g.position.copy(s),g.quaternion.setFromRotationMatrix(y),n.add(g),g.updateWorldMatrix(!0,!1),g.attach(t);let v=Math.max(1,Math.round(Number(e.sections))),x=p/v,T=Math.max(0,Number(e.bend)||0),S=[];for(let _=0;_<v;_++){let H=_===0?t:t.clone(!0),O=new je;O.name=`section:${e.id}:${_}`;let B=new je;B.position.y=-x/2,B.scale.y=1/v,O.add(B),g.add(O),B.add(H),S.push({pivot:O,s0:(_+.5)*x})}let M={id:e.id,kind:"sectional",pivot:g,host:g,sections:S,rise:p,bend:T,travel:Tg(p,T),sign:1,goal:0,anim:null};return ad(M,0),g.traverse(_=>{_.userData.bpDoor=M}),M}function ad(t,e){for(let n of t.sections){let o=Mg(n.s0+e*t.travel,t.rise,t.bend);n.pivot.position.set(0,o.y,o.z),n.pivot.rotation.set(o.tilt,0,0)}}function Ag(t,e){let n=t.parent;if(!n)return null;n.updateWorldMatrix(!0,!1),t.updateWorldMatrix(!0,!0);let o=m=>n.worldToLocal(new P(Number(m[0]),Number(m[1]),Number(m[2]))),r=o(e.start),s=o(e.end).clone().sub(r);if(s.lengthSq()<1e-12)return null;let a=s.clone().normalize(),l=new gt().setFromUnitVectors(vg,a),u=new je;u.name=t.name,n.add(u);let f=e.panels.map((m,y)=>y===0?t:t.clone(!0)),p=[];e.panels.forEach((m,y)=>{let g=Array.isArray(m.span)?m.span.map(Number):[0,1],v=Array.isArray(m.slide)?m.slide:[0,0,0],x=o([Number(e.start[0])+Number(v[0]),Number(e.start[1])+Number(v[1]),Number(e.start[2])+Number(v[2])]).sub(r),T=new je;T.name=`slide:${e.id}:${y}`,u.add(T);let S=new je;S.position.copy(r),S.quaternion.copy(l),T.add(S),T.updateWorldMatrix(!0,!0);let M=f[y];M!==t&&(n.add(M),M.updateWorldMatrix(!0,!0)),S.attach(M),S.scale.x=Math.max(.001,g[1]-g[0]);let _=s.clone().multiplyScalar(g[0]);T.position.copy(_),p.push({pivot:T,base:_,slideLocal:x,span:g})});let h={id:e.id,kind:"sliding",pivot:u,host:u,panels:p,sign:1,goal:0,anim:null};return u.traverse(m=>{m.userData.bpDoor=h}),h}function fn(t,e){let n=t.anim;if(!n)return t.goal;let o=(e-n.t0)/(t.duration||nd);return o>=1?(t.anim=null,t.goal=n.to,n.to):n.from+(n.to-n.from)*fg(o)}var Jf=new gt,Mr=new P;function _g(t,e){if(t.quaternion.identity(),Math.abs(e)<=1e-8)return;let n=t.parent;Mr.set(0,1,0),n&&(n.updateWorldMatrix(!0,!1),n.getWorldQuaternion(Jf).invert(),Mr.applyQuaternion(Jf)),!(Mr.lengthSq()<1e-12)&&(Mr.normalize(),t.rotateOnAxis(Mr,e))}function Rg(t,e){let n=fn(t,e);if(t.joints)return rd(t,n),n;if(t.sections)return ad(t,n),n;if(t.panels){for(let o of t.panels)o.pivot.position.copy(o.base).addScaledVector(o.slideLocal,n);return n}return t.slideLocal?(t.pivot.position.copy(t.slideLocal).multiplyScalar(n),n):(_g(t.pivot,zi(n,t.sign)),n)}function kg(t,e){let n=fn(t,e),o=t.goal>.5?0:1;t.goal=o,t.anim={from:n,to:o,t0:e}}function Pg(t){let e=new Map(t.map(n=>[n.id,n]));for(let n of t){if(!n.parentId)continue;let o=e.get(n.parentId);!o||o===n||(n.parent=o,o.children=o.children||[],o.children.includes(n)||o.children.push(n))}}function Cg(t){let e=new Map(t.map(o=>[o.id,o])),n=[];for(let o of t){let r=o.ridesId?e.get(o.ridesId):null;if(!r||r===o||!r.pivot||!o.pivot){n.push(o);continue}r.pivot.updateWorldMatrix(!0,!1),r.pivot.attach(o.pivot);let i=s=>{s.userData.bpDoor=r};o.pivot.traverse(i),r.riders=r.riders||[],r.riders.push(o.id)}return n}function cd(t,e){let n=[],o=(s,a)=>{let l=fn(s,e);s.goal===a&&!s.anim&&Math.abs(l-a)<1e-6||(s.goal=a,s.anim={from:l,to:a,t0:e},n.push([s,l,a]))},r=t.parent;if(r)return r.goal>.5?(t.goal>.5?(t.coupled=!1,o(t,0)):o(t,1),n):cd(r,e);let i=!(t.goal>.5);o(t,i?1:0);for(let s of t.children||[])i?s.coupled&&o(s,1):(o(s,0),s.coupled=s.coupledDefault);return n}function Dg(t,e){let n=fn(t,e);return n<=.001?!1:(t.goal>.5&&(t.goal=0,t.anim={from:n,to:0,t0:e}),!0)}var Ni=new P,Ig=new St({side:Mt,transparent:!0,opacity:0,depthWrite:!1});function Lg(t){let e=[];if(t.updateWorldMatrix(!0,!0),t.traverse(v=>{v.isMesh&&v.geometry?.getAttribute?.("position")&&e.push(v)}),!e.length)return null;let n=new P,o=new P,r=new P;if(e[0].updateWorldMatrix(!0,!1),e[0].matrixWorld.extractBasis(n,o,r),n.lengthSq()<1e-12||o.lengthSq()<1e-12||r.lengthSq()<1e-12)return null;n.normalize(),o.normalize(),r.normalize();let i=1/0,s=1/0,a=1/0,l=-1/0,u=-1/0,f=-1/0;for(let v of e){let x=v.geometry;x.boundingBox||x.computeBoundingBox();let T=x.boundingBox,S=[T.min.x,T.max.x],M=[T.min.y,T.max.y],_=[T.min.z,T.max.z];for(let H of S)for(let O of M)for(let B of _){Ni.set(H,O,B).applyMatrix4(v.matrixWorld);let Z=Ni.dot(n),ue=Ni.dot(o),W=Ni.dot(r);Z<i&&(i=Z),ue<s&&(s=ue),W<a&&(a=W),Z>l&&(l=Z),ue>u&&(u=ue),W>f&&(f=W)}}let p=[(l-i)/2,(u-s)/2,(f-a)/2];if(p.some(v=>!(v>1e-6)))return null;let h=(i+l)/2,m=(s+u)/2,y=(a+f)/2;return{center:new P(n.x*h+o.x*m+r.x*y,n.y*h+o.y*m+r.y*y,n.z*h+o.z*m+r.z*y),axes:[n,o,r],half:p}}function Hg(t,e){let n=new ci(t.half[0]*2,t.half[1]*2,t.half[2]*2),o=new We(n,Ig);return o.name=e||"opening",o.matrix.makeBasis(t.axes[0],t.axes[1],t.axes[2]),o.matrix.setPosition(t.center),o.matrixAutoUpdate=!1,o.matrixWorld.copy(o.matrix),o.matrixWorldNeedsUpdate=!1,o.visible=!1,o.frustumCulled=!1,o.userData.bpHitProxy=!0,o.raycast=()=>{},o}function Og(t,e){let n=t.origin,o=t.direction,r=0,i=1/0;for(let s=0;s<3;s++){let a=e.axes[s],l=a.x*(e.center.x-n.x)+a.y*(e.center.y-n.y)+a.z*(e.center.z-n.z),u=a.x*o.x+a.y*o.y+a.z*o.z,f=e.half[s];if(Math.abs(u)>1e-8){let p=(l+f)/u,h=(l-f)/u;if(p>h){let m=p;p=h,h=m}if(p>r&&(r=p),h<i&&(i=h),r>i)return null}else if(-l-f>0||-l+f<0)return null}return i<0?null:{tEnter:r,tExit:i}}function Ng(t){if(!t.length)return null;let e=t[0];for(let n of t)n.tEnter>e.tEnter&&(e=n);return e.binding}function ed(t){let e=t;for(;e;){if(e.userData?.bpDoor&&!di(e))return e.userData.bpDoor;e=e.parent}return null}function Bg(t){for(let e=t;e;e=e.parent)if(!e.visible)return!1;return!0}function td(t){return Wn(t.object)}function zg(t){t.proxy?.geometry?.dispose?.(),t.proxy=null,t.obb=null}function ld(t){let e=Array.isArray(t.records)?t.records:[],n=t.canvas,o=t.isBlocked||(()=>!1),r=[],i=new Io,s=new Je,a=null,l=0,u=null;function f(){u&&clearTimeout(u),u=null}function p(k){if(k?.captured){try{n.releasePointerCapture?.(k.id)}catch{}k.captured=!1}}function h(k,w={}){k?.hold&&(p(k),t.onHoldEnd?.({clientX:w.clientX??k.x,clientY:w.clientY??k.y,pointerId:w.pointerId??k.id,cancelled:w.cancelled!==!1}))}function m(k,w,I){try{t.onToggle?.(k,{from:w,to:I})}catch(L){console.warn("door onToggle",L)}}let y=bu();y.register({id:"door",priority:100,claim(k,w){let I=ed(k.object);if(!I||I.host?.userData?.bpIfcHidden)return null;let L=w.now??performance.now(),D=fn(I,L)>Yf,j=()=>{let pe=w.now??performance.now();if(I.kind==="drawer"&&(I.parent||I.children?.length)){for(let[K,le,he]of cd(I,pe))m(K,le,he);return}let z=fn(I,pe);kg(I,pe),m(I,z,I.goal)};return{onTap:j,actions:[{id:"door",labelKey:D?"ui.close":"ui.open",run:j}]}},targets(){let k=[];for(let w of r){let I=w.host;if(!I||I.userData?.bpIfcHidden||!Bg(I))continue;let L=new Ze().setFromObject(I);if(L.isEmpty())continue;let D=L.getCenter(new P);k.push({center:D,group:`door:${w.id}`,hit:{object:I,point:D},owns:j=>ed(j)===w})}return k}});function g(k){let w=[],I=Number.isFinite(k.maxT)?k.maxT:1/0;for(let L of r){if(!L.obb||L.host?.userData?.bpIfcHidden||fn(L,k.now)<=Yf)continue;let D=Og(k.raycaster.ray,L.obb);!D||D.tEnter>I||w.push({binding:L,tEnter:D.tEnter})}return Ng(w)}y.register({id:"opening",priority:10,probe:(k,w)=>!!g(w),fallback(k,w){let I=g(w);if(!I)return!1;let L=fn(I,w.now);return Dg(I,w.now)?(m(I,L,0),!0):!1}});function v(k){for(let D of r)zg(D);if(r.length=0,!k||!e.length)return 0;k.updateWorldMatrix(!0,!0);let I=hg(k,e).map(D=>({host:D,center:gg(D)}));for(let D of mg(I,e)){let j=yg(D.entry.host,D.record);if(!j)continue;let pe=j.kind==="drawer"?null:Lg(j.host);j.obb=pe,j.proxy=pe?Hg(pe,`opening:${j.id}`):null,r.push(j)}Pg(r);{let D=Cg(r);r.length=0,r.push(...D)}let L=new Set;for(let D of e){if(!sc(D))continue;let j=Eg(D,xg(I,D,L));j&&r.push(j)}return r.length}function x(k){let w=!1;for(let I of r){let L=!!I.anim;!L&&I.shown===I.goal||(Rg(I,k),I.shown=I.anim?null:I.goal,L&&(w=!0))}return w}function T(k){if(!(k.button!==void 0&&k.button!==0)){if(l+=1,l>1){let w=a;a=null,f(),w?.hold&&h(w,{cancelled:!0});return}if(a={id:k.pointerId,x:k.clientX,y:k.clientY,moved:0,pointers:1,modifiers:k.altKey||k.ctrlKey||k.metaKey||k.shiftKey,consumed:!1,hold:!1,captured:!1},f(),!o()&&t.onHoldStart){let w=t.onHoldStart({clientX:k.clientX,clientY:k.clientY,pointerId:k.pointerId});if(w){a.hold=!0;try{n.setPointerCapture?.(k.pointerId),a.captured=!0}catch{a.captured=!1}if(w.suppressLongPress){a.consumed=!0;return}}}u=setTimeout(()=>{u=null,!(!a||a.consumed||Oi({dt:500,dx:a.moved,dy:0,pointers:l,button:0,blocked:o(),modifiers:a.modifiers,released:!1})!=="longpress")&&(a.consumed=!0,a.hold&&(h(a,{clientX:a.x,clientY:a.y,pointerId:a.id,cancelled:!0}),a.hold=!1),t.onLongPress?.({clientX:a.x,clientY:a.y,pointerId:a.id}))},500)}}function S(k){if(!a||k.pointerId!==a.id)return;let w=Math.hypot(k.clientX-a.x,k.clientY-a.y);w>a.moved&&(a.moved=w),a.moved>Bi&&f()}function M(k){if(l=Math.max(0,l-1),f(),!a||k.pointerId!==a.id)return;let w=a;if(a=null,w.hold){p(w),t.onHoldEnd?.({clientX:k.clientX,clientY:k.clientY,pointerId:k.pointerId,cancelled:!1});return}if(w.consumed)return;let I=Math.max(w.moved,Math.hypot(k.clientX-w.x,k.clientY-w.y));dg({dx:I,dy:0,pointers:l>0?2:1,button:k.button,blocked:o(),modifiers:k.altKey||k.ctrlKey||k.metaKey||k.shiftKey})==="tap"&&Z(k)}function _(k){l=Math.max(0,l-1),f();let w=a;a=null,w?.hold&&h(w,{cancelled:!0,pointerId:k?.pointerId??w.id})}function H(k){if(!a||k.pointerId!==a.id||!a.hold)return;let w=a;a=null,f(),w.captured=!1,t.onHoldEnd?.({clientX:w.x,clientY:w.y,pointerId:w.id,cancelled:!0})}function O(){let k=t.getRoot?.()||r[0]?.pivot?.parent||null;for(;k?.parent;)k=k.parent;return k}function B(k){let w=t.getCamera();if(!w)return null;let I=n.getBoundingClientRect(),L=I.width||n.clientWidth||1,D=I.height||n.clientHeight||1;s.x=(k.clientX-I.left)/L*2-1,s.y=-((k.clientY-I.top)/D)*2+1,i.setFromCamera(s,w);let j=O();return{camera:w,top:j,hits:j?i.intersectObject(j,!0):[],tapCtx:{raycaster:i,now:performance.now(),camera:w,root:j,tap:{x:k.clientX-I.left,y:k.clientY-I.top},size:{w:L,h:D}}}}function Z(k){let w=B(k);w?.top&&y.dispatch(w.hits,w.tapCtx,td)}function ue(k){let w=B(k);return w?.top?y.resolve(w.hits,w.tapCtx,td):null}n.addEventListener("pointerdown",T,!0),n.addEventListener("pointermove",S,!0),n.addEventListener("pointerup",M,!0),n.addEventListener("pointercancel",_,!0),n.addEventListener("lostpointercapture",H,!0),n.addEventListener("contextmenu",k=>k.preventDefault());function W(k,w){Z({clientX:k,clientY:w})}return{bind:v,step:x,bindings:r,taps:y,pickAt:W,resolveAt:ue}}function ud(t){return t/25.4*72}function ac(t,e){let n=URL.createObjectURL(t),o=document.createElement("a");o.href=n,o.download=e,document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(n),3e4)}function Fg(t){let e=document.createElement("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");return n?(n.drawImage(t,0,0),new Promise((o,r)=>{e.toBlob(i=>{i?o(i):r(new Error("PNG capture failed"))},"image/png")})):Promise.reject(new Error("2D canvas unavailable"))}async function Vg(t){let e=await createImageBitmap(t),n=document.createElement("canvas");n.width=e.width,n.height=e.height;let o=n.getContext("2d",{willReadFrequently:!0});if(!o)throw new Error("2D canvas unavailable");return o.drawImage(e,0,0),e.close?.(),o.getImageData(0,0,n.width,n.height)}async function Ug(t){if(typeof CompressionStream>"u")return{bytes:t,filter:""};let e=new Blob([t]).stream().pipeThrough(new CompressionStream("deflate"));return{bytes:new Uint8Array(await new Response(e).arrayBuffer()),filter:"/Filter /FlateDecode "}}function Sr(t){return typeof t=="string"?new TextEncoder().encode(t):t}async function Wg(t){let e=t.width,n=t.height,o=t.data,r=new Uint8Array(e*n*3);for(let M=0,_=0;M<o.length;M+=4,_+=3){let H=o[M+3]/255;r[_]=Math.round(o[M]*H+255*(1-H)),r[_+1]=Math.round(o[M+1]*H+255*(1-H)),r[_+2]=Math.round(o[M+2]*H+255*(1-H))}let{bytes:i,filter:s}=await Ug(r),a=ud(420),l=ud(297),u=`q
${a.toFixed(3)} 0 0 ${l.toFixed(3)} 0 0 cm
/Im0 Do
Q
`,f=new TextEncoder().encode(u),p=[],h=0;function m(M){p.push(M),h+=M.length}let y=[0];function g(M,_){y[M]=h,m(Sr(`${M} 0 obj
`));for(let H of _)m(Sr(H));m(Sr(`
endobj
`))}m(Sr(`%PDF-1.4
`)),g(1,["<< /Type /Catalog /Pages 2 0 R >>"]),g(2,["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"]),g(3,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${a.toFixed(3)} ${l.toFixed(3)}] `,"/Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>"]),g(4,[`<< /Length ${f.length} >>
stream
`,f,`
endstream`]),g(5,[`<< /Type /XObject /Subtype /Image /Width ${e} /Height ${n} `,`/ColorSpace /DeviceRGB /BitsPerComponent 8 ${s}/Length ${i.length} >>
stream
`,i,`
endstream`]);let v=h,x=`xref
0 6
0000000000 65535 f 
`;for(let M=1;M<=5;M++)x+=`${String(y[M]).padStart(10,"0")} 00000 n 
`;x+=`trailer
<< /Size 6 /Root 1 0 R >>
startxref
${v}
%%EOF
`,m(Sr(x));let T=new Uint8Array(h),S=0;for(let M of p)T.set(M,S),S+=M.length;return new Blob([T],{type:"application/pdf"})}async function fd(t){let e=await Fg(t),n=await Vg(e),o=await Wg(n);return{png:e,pdf:o}}var Gg=[{type:"IfcLightFixture",id:"light",priority:60,labelKey:(t,e)=>e.isOn?.(t)?"ui.turnOff":"ui.turnOn",run:(t,e,n,o)=>o.onLight?.(t,e,n)},{type:"IfcSwitchingDevice",id:"switch",priority:70,labelKey:()=>"ui.press",run:(t,e,n,o)=>o.onSwitch?.(t,e,n),actions:(t,e,n,o)=>o.switchActions?.(t,e,n)},{type:"IfcActuator",id:"cover",priority:55,liveOnly:!0,labelKey:(t,e)=>e.isOpen?.(t)?"ui.close":"ui.open",run:(t,e,n,o)=>o.onCover?.(t,e,n),actions:(t,e,n,o)=>o.coverActions?.(t,e,n)},{type:"IfcWindow",id:"window",priority:50,labelKey:(t,e)=>e.isOpen?.(t)?"ui.close":"ui.open",run:(t,e,n,o)=>o.onWindow?.(t,e,n),accepts:(t,e,n)=>n.windowAccepts?n.windowAccepts(t,e):!0}];function dd(t,e){for(let n of Gg)t.register({id:n.id,priority:n.priority,claim(o,r){let i=e.elementOf?.(o.object);if(!i||i.type!==n.type||n.liveOnly&&!e.isLive?.(i)||n.accepts&&!n.accepts(i,o,e))return null;let s=()=>n.run(i,o,r,e),a=n.actions?.(i,o,r,e);return{onTap:s,actions:Array.isArray(a)&&a.length?a:[{id:n.id,labelKey:n.labelKey(i,e),run:s}]}},targets(o){let r=e.targetsFor?.(n.type,o);return Array.isArray(r)?n.liveOnly?r.filter(i=>e.isLive?.(i.element)):r:[]}})}var jg=700,qg=36,Bo=36;function $g(t,e=!1){let n=Math.min(Math.max(t,0),1),o=n<.2?1:1-(n-.2)/.8;if(e)return{opacity:o,rise:0,scale:1};let r=1-(1-n)*(1-n),i=n<.15?.7+.3*n/.15:1;return{opacity:o,rise:qg*r,scale:i}}function pd(t,e){let n=e.x-t.x,o=e.y-t.y;return Math.hypot(n,o)<1e-6?null:Math.atan2(o,n)*180/Math.PI}function Kg(t){return t==="down"?90:-90}function hd(t,e,n){let o=t[0]-e[0],r=t[2]-e[2],i=Math.cos(n),s=Math.sin(n);return[e[0]+i*o+s*r,t[1],e[2]-s*o+i*r]}function Xg(t,e,n){let o=pd(t,e);if(o==null)return null;let r=e.x-t.x,i=e.y-t.y,s=(t.x+e.x)/2,a=(t.y+e.y)/2,u=r*(n.y-a)-i*(n.x-s)>=0?1:-1;return{angle:o+45*u,bend:u}}function Zg(t=jg){let e=[],n=1;return{items:e,add(o,r){let i={id:n++,t0:o,data:r};return e.push(i),i},step(o){let r=[],i=[];for(let s=e.length-1;s>=0;s-=1)(o-e[s].t0)/t>=1&&i.push(...e.splice(s,1));for(let s of e)r.push({item:s,t:(o-s.t0)/t});return{alive:r,expired:i}}}}var Yg="http://www.w3.org/2000/svg",cc='fill="#16181d" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" paint-order="stroke"',Qg={arrow:`<path ${cc} d="M4 12.5 H17 V6 L29 16 L17 26 V19.5 H4 Z"/>`,hinge:`<path fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" d="M5 27 A15 15 0 0 1 18 13"/><path fill="none" stroke="#16181d" stroke-width="4.4" stroke-linecap="round" d="M5 27 A15 15 0 0 1 18 13"/><path ${cc} d="M17 5.5 L28 13 L17 20.5 Z"/>`,ring:`<circle cx="16" cy="16" r="9" fill="none" stroke="#fff" stroke-width="6"/><circle cx="16" cy="16" r="9" fill="none" stroke="#16181d" stroke-width="3"/><circle cx="16" cy="16" r="3" ${cc}/>`},Kn=null;function Jg(t=globalThis){try{let e=t.navigator;if(e&&typeof e.vibrate=="function"&&e.vibrate(10))return"vibrate";let n=t.document,o=t.matchMedia?.("(pointer: coarse)")?.matches;if(!n||!o)return"none";if(!Kn){Kn=n.createElement("label"),Kn.setAttribute("aria-hidden","true"),Kn.style.display="none";let r=n.createElement("input");r.type="checkbox",r.setAttribute("switch",""),Kn.appendChild(r)}return n.head.appendChild(Kn),Kn.click(),Kn.remove(),"ios-switch"}catch{return"none"}}function md(t){let e=t.document||globalThis.document,n=t.now||(()=>performance.now()),o=t.requestFrame||(x=>globalThis.requestAnimationFrame(x)),r=t.reducedMotion||(()=>!!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches),i=t.haptics||(()=>Jg()),s=Zg(),a=new P,l=null,u=!1;function f(){return l||(l=e.createElement("div"),l.className="bp-feedback",l.setAttribute("aria-hidden","true"),Object.assign(l.style,{position:"fixed",left:"0",top:"0",width:"0",height:"0",pointerEvents:"none",zIndex:"40"}),e.body.appendChild(l),l)}function p(x){let T=t.getCamera();if(!T||(Array.isArray(x)?a.set(x[0],x[1],x[2]):a.copy(x),T.updateMatrixWorld?.(),a.project(T),!Number.isFinite(a.x)||a.z>1||a.z<-1))return null;let S=t.canvas.getBoundingClientRect();return{x:S.left+(a.x+1)/2*S.width,y:S.top+(1-a.y)/2*S.height}}function h(x,T){let S=p(x),M=Array.isArray(x)?new P(...x):x.clone(),_=Array.isArray(T)?new P(...T):T.clone(),H=_.length();if(H<1e-9)return null;let O=p(M.add(_.multiplyScalar(.1/H)));return!S||!O?null:pd(S,O)}function m(x){if(x.haptic!==!1)try{i()}catch{}try{return y(x)}catch(T){return console.warn("feedback",T),null}}function y(x){if(!e?.body||!x?.worldPos)return null;let T="arrow",S=-90,M=1;if(x.kind==="switch"||x.kind==="lift")S=Kg(x.direction||"up");else if(x.kind==="slide"){let Z=x.worldDir?h(x.worldPos,x.worldDir):null;if(Z==null)return null;S=Z}else if(x.kind==="hinge"){let Z=p(x.worldPos),ue=x.to?p(x.to):null,W=x.hinge?p(x.hinge):null,k=Z&&ue&&W?Xg(Z,ue,W):null;if(!k)return null;T="hinge",S=k.angle,M=k.bend}else x.kind==="light"&&(T="ring",S=0);let _=Array.isArray(x.worldPos)?new P(...x.worldPos):x.worldPos.clone();if(x.kind==="hinge"&&x.to){let Z=Array.isArray(x.to)?new P(...x.to):x.to;_.lerp(Z,.5)}let H=e.createElement("div");H.className=`bp-feedback-item bp-feedback-${x.kind}`,Object.assign(H.style,{position:"absolute",left:"0",top:"0",width:`${Bo}px`,height:`${Bo}px`,marginLeft:`${-Bo/2}px`,marginTop:`${-Bo/2}px`,willChange:"transform, opacity",filter:"drop-shadow(0 1px 2px rgba(0,0,0,.45))"});let O=e.createElementNS(Yg,"svg");O.setAttribute("viewBox","0 0 32 32"),O.setAttribute("width",String(Bo)),O.setAttribute("height",String(Bo)),O.style.overflow="visible",O.style.transform=`rotate(${S}deg) scale(1, ${M})`,O.innerHTML=Qg[T],H.appendChild(O),f().appendChild(H);let B=s.add(n(),{el:H,anchor:_,kind:x.kind});return g(B,0),u||(u=!0,o(v)),B}function g(x,T){let{el:S,anchor:M,kind:_}=x.data,H=p(M);if(!H){S.style.opacity="0";return}let O=$g(T,r()),B=_==="light"?.8+.7*Math.min(Math.max(T,0),1):O.scale,Z=_==="light"?0:O.rise;S.style.opacity=String(O.opacity),S.style.transform=`translate(${H.x.toFixed(1)}px, ${(H.y-Z).toFixed(1)}px) scale(${B.toFixed(3)})`}function v(){let{alive:x,expired:T}=s.step(n());for(let S of T)S.data.el.remove();for(let{item:S,t:M}of x)g(S,M);x.length?o(v):u=!1}return{showFeedback:m,count:()=>s.items.length,tick:v}}var e0=[{model:"kama-d100",mount:"ceiling",objectType:"Downlight",description:/\bD100\b/},{model:"jung-ls990",mount:"wall",objectType:"PushButton"},{model:"jung-ls995",mount:"wall",objectType:"DoublePushButton"},{model:"unifi-g6-turret",mount:"wall",objectType:"Camera",description:/G6 Turret/i}],t0={"kama-d100":{threshold:30},"jung-ls990":{threshold:50,frontOutline:!0},"jung-ls995":{threshold:50,frontOutline:!0},"unifi-g6-turret":{threshold:45}};function n0(t,e,n){let o=t.getAttribute("position");if(!o||!o.count)return new Float32Array(0);let r=t.getIndex(),i=r?r.count/3:o.count/3,s=Math.cos(n.threshold*Math.PI/180),a=Math.cos(Math.PI/4),l=[new P,new P,new P],u=new zl,f=new P,p=new Map,h=[],m=g=>`${Math.round(g.x*2e4)},${Math.round(g.y*2e4)},${Math.round(g.z*2e4)}`,y=(g,v)=>h.push(g.x,g.y,g.z,v.x,v.y,v.z);for(let g=0;g<i;g++){for(let x=0;x<3;x++){let T=r?r.getX(g*3+x):g*3+x;l[x].fromBufferAttribute(o,T).applyMatrix4(e)}if(u.set(l[0],l[1],l[2]),u.getArea()<1e-12)continue;u.getNormal(f);let v=[m(l[0]),m(l[1]),m(l[2])];for(let x=0;x<3;x++){let T=v[x],S=v[(x+1)%3];if(T===S)continue;let M=p.get(`${S}_${T}`);if(M){p.delete(`${S}_${T}`);let _=f.dot(M.n)<=s,H=n.frontOutline&&f.z>=a!=M.n.z>=a;(_||H)&&y(M.a,M.b)}else p.set(`${T}_${S}`,{a:l[x].clone(),b:l[(x+1)%3].clone(),n:f.clone()})}}if(n.borders!==!1)for(let g of p.values())y(g.a,g.b);return new Float32Array(h)}function o0(t,e){t.updateMatrixWorld(!0);let n=t.matrixWorld.clone().invert(),o=[],r=0;t.traverse(a=>{if(!a.isMesh||!a.geometry?.getAttribute?.("position"))return;let l=n0(a.geometry,n.clone().multiply(a.matrixWorld),e);o.push(l),r+=l.length});let i=new Float32Array(r),s=0;for(let a of o)i.set(a,s),s+=a.length;return i}function r0(t,e){let n=new Float32Array(t.length),o=new P;for(let r=0;r<t.length;r+=3)o.set(t[r],t[r+1],t[r+2]).applyMatrix4(e),n[r]=o.x,n[r+1]=o.y,n[r+2]=o.z;return n}var lc=2.5*Math.PI/180,i0=220;function s0(t){if(!t)return null;for(let e of e0)if(t.objectType===e.objectType&&!(e.description&&!e.description.test(String(t.description||""))))return e;return null}function a0(t){for(let e of t?.propertySets||[]){let n=e?.properties||{};if("RefDirectionX"in n||"RefDirectionY"in n){let o=Number(n.RefDirectionX)||0,r=Number(n.RefDirectionY)||0,i=Math.hypot(o,r);if(i>1e-9)return[o/i,r/i]}}return[1,0]}function c0(t,e,n){let o=n.getCenter(new P),r=n.getSize(new P),i,s,a=o.clone();if(t==="ceiling")i=new P(0,-1,0),s=new P(0,0,-1),a.y=n.max.y;else{i=new P(-e[1],0,-e[0]).normalize(),s=new P(0,1,0);let h=Math.abs(i.x)*r.x*.5+Math.abs(i.z)*r.z*.5;a.addScaledVector(i,-h)}let l=new P().crossVectors(s,i).normalize(),u=new P().crossVectors(i,l).normalize(),f=new Tt().makeBasis(l,u,i),p=new gt().setFromRotationMatrix(f);return{position:a,quaternion:p,normal:i}}function gd(t){let e=String(t.baseUrl||"").replace(/\/?$/,"/"),n=new Map,o=new Map,r=new Map,i=[],s=new Map,a=new Map,l="solid",u=null,f=!!t.baseUrl,p=null,h={matched:0,placed:0,failed:[]};function m(W){return n.has(W)||n.set(W,new In().loadAsync(`${e}${W}.glb`).then(k=>k.scene).catch(k=>(console.warn(`Fixture model ${W} did not load; keeping the box`,k),h.failed.push(W),null))),n.get(W)}function y(){let W=new St({visible:!1});return W.userData.bpAssetHidden=!0,W.clippingPlanes=u&&u.length?u:null,W}function g(W,k,w){let I=t.meshesForElement(W).filter(ee=>ee.isMesh&&!ee.userData.bpEditAddedId);if(!I.length)return;let L=I[0],D=new Ze;for(let ee of I)ee.updateWorldMatrix(!0,!1),ee.geometry.boundingBox||ee.geometry.computeBoundingBox(),D.union(ee.geometry.boundingBox.clone().applyMatrix4(ee.matrixWorld));if(D.isEmpty())return;let j=c0(k.mount,a0(W),D),pe=w.clone(!0),z=new je;z.name=`bpFixtureModel__${k.model}`,z.userData.bpFixtureModel=k.model,z.add(pe);let K=new Tt().compose(j.position,j.quaternion,new P(1,1,1)),le=L.matrixWorld.clone().invert().multiply(K);le.decompose(z.position,z.quaternion,z.scale),a.has(k.model)||a.set(k.model,o0(w,t0[k.model]||{threshold:30})),L.userData.bpModelEdgePositions=r0(a.get(k.model),le);let he=[],ve=new Map;pe.traverse(ee=>{ee.isMesh&&(ee.raycast=()=>{},ee.userData.bpHitProxy=!0,ee.castShadow=!0,ee.receiveShadow=!0,ee.material=ee.material.clone(),ee.material.userData.bpFixtureBase={color:ee.material.color?.getHex(),emissive:ee.material.emissive?.getHex(),emissiveIntensity:ee.material.emissiveIntensity}),String(ee.name||"")==="diffuser"&&ee.isMesh&&he.push(ee)});for(let ee of["rocker","rocker-1","rocker-2"]){let Ae=pe.getObjectByName(ee);if(!Ae)continue;let oe=Ae.parent;z.updateMatrixWorld(!0);let Q=new Ze().setFromObject(Ae),ge=oe.worldToLocal(Q.getCenter(new P)),se=new je;se.name=`${ee}__pivot`,se.position.copy(ge),oe.add(se),Ae.position.sub(ge),se.add(Ae),ve.set(ee,se)}L.add(z),o.set(W.globalId,{holder:z,meshes:I,diffusers:he,rockers:ve,rule:k}),h.placed+=1}function v(){if(!f)return Promise.resolve(h);if(p)return p;let W=[];for(let w of t.elements()){let I=s0(w);!I||o.has(w.globalId)||W.push({element:w,rule:I})}h.matched=W.length;let k=[...new Set(W.map(w=>w.rule.model))];return p=Promise.all(k.map(w=>m(w).then(I=>[w,I]))).then(w=>{let I=new Map(w);for(let{element:L,rule:D}of W){let j=I.get(D.model);j&&g(L,D,j)}for(let[L,D]of r)T(L,D);return x(l,u),t.onChange(),h}),p}function x(W,k){l=W,u=k;let w=f&&l!=="solid";for(let{holder:I,meshes:L}of o.values()){I.visible=w,I.traverse(D=>{D.isMesh&&(D.material.clippingPlanes=u&&u.length?u:null,D.material.clipShadows=!0,D.material.needsUpdate=!0)});for(let D of L){if(D.userData.bpModelReplaced=w,w){let j=D.material;D.material=y(),j&&!Array.isArray(j)&&j.userData?.bpAssetHidden&&j.dispose()}for(let j of D.children)j.userData?.isSectionCap&&(j.visible=!w)}}}function T(W,k){let w=o.get(W);if(w)for(let I of w.diffusers){let L=I.material,D=L.userData.bpFixtureBase||{};k&&k.on?(L.color.copy(k.color).lerp(new at(16777215),.35),L.emissive.copy(k.color),L.emissiveIntensity=.55+.4*k.level):(D.color!=null&&L.color.setHex(D.color),L.emissive.setHex(D.emissive??0),L.emissiveIntensity=D.emissiveIntensity??1)}}function S(W,k){W&&(k?r.set(W.globalId,k):r.delete(W.globalId),T(W.globalId,k))}function M(W,k){let w=W&&o.get(W.globalId);return!w||!w.holder.visible?null:w.rockers.get(k)||w.rockers.get("rocker")||null}function _(W,k){return`${W.globalId}\0${k}`}function H(W,k){let w=M(W,k.rocker);return w?(s.has(_(W,k.rocker))||i.push({pivot:w,sign:k.position==="down"?1:-1,t0:performance.now()}),!0):!1}function O(W,k,w){let I=M(W,k.rocker);if(!I)return!1;let L=_(W,k.rocker),D=k.position==="down"?1:-1;for(let j=i.length-1;j>=0;j--)i[j].pivot===I&&i.splice(j,1);return w?(s.set(L,{pivot:I,sign:D}),I.rotation.x=D*lc):(s.delete(L),I.rotation.x=0),!0}function B(W){let k=s.size>0;for(let w of s.values())w.pivot.rotation.x=w.sign*lc;if(!i.length)return k;for(let w=i.length-1;w>=0;w--){let I=i[w];if([...s.values()].some(j=>j.pivot===I.pivot)){i.splice(w,1);continue}let L=(W-I.t0)/i0;if(L>=1){I.pivot.rotation.x=0,i.splice(w,1);continue}let D=L<.3?L/.3:1-(L-.3)/.7;I.pivot.rotation.x=I.sign*lc*D,k=!0}return k}function Z(W){let k=W&&o.get(W.globalId);if(!k||!k.holder.visible)return[];let w=[];return k.holder.traverse(I=>{I.isMesh&&w.push(I)}),w}function ue(W){let k=[];for(let w of W)for(let I of w.children||[])!I.userData?.bpFixtureModel||!I.visible||I.traverse(L=>{L.isMesh&&k.push(L)});return k}return{install:v,sync:x,setLightLook:S,press:H,setHeld:O,step:B,displayMeshesFor:Z,displayMeshesForMeshes:ue,get stats(){return{...h,placedIds:[...o.values()].map(W=>W.meshes[0]?.userData?.bpElementKey)}},get enabled(){return f},setEnabled(W){f=!!W&&!!t.baseUrl,x(l,u),t.onChange()},placedFor:W=>o.get(W?.globalId)||null,poseOf(W){for(let k of o.values()){if(k.meshes[0]?.userData?.bpElementKey!==W)continue;k.holder.updateWorldMatrix(!0,!1);let w=new P().setFromMatrixPosition(k.holder.matrixWorld),I=new P(0,0,1).transformDirection(k.holder.matrixWorld);return{model:k.rule.model,position:w.toArray(),normal:I.toArray(),visible:k.holder.visible}}return null}}}var l0=new Set(["IfcGroup","IfcSystem","IfcZone","IfcDistributionSystem","IfcDistributionCircuit","IfcBuildingSystem","IfcStructuralAnalysisModel"]);function en(t){return l0.has(t?.type)}function Fi(t,e){return e?Array.isArray(t.groups)?t.groups.includes(e):en(t.elements?.[e]):!1}function bd(t){let e=t&&t.elements&&typeof t.elements=="object"?t.elements:{},n=Array.isArray(t?.roots)?t.roots.filter(r=>e[r]):[],o=Array.isArray(t?.groups)?t.groups.filter(r=>e[r]):Object.values(e).filter(en).map(r=>r.globalId);return{elements:e,roots:n,groups:o}}function Vi(t,e){let n=[];for(let o of Object.values(t.elements)){if(!o)continue;let r=o.parentId||null;(r===e||!r&&o.containerId===e)&&n.push(o)}return n.sort((o,r)=>{let i=(o.order??0)-(r.order??0);return i||String(o.name||"").localeCompare(String(r.name||""))}),n.map(o=>o.globalId)}function uc(t,e){let n=[],o=new Set,r=e||null;for(;r&&t.elements[r]&&!o.has(r);){o.add(r),n.push(r);let i=t.elements[r];r=i.parentId||i.containerId||null}return n.reverse(),n}function fc(t,e){return uc(t,e).slice(0,-1)}function dc(t,e){let n=[],o=new Set,r=(i,s)=>{if(!(!i||o.has(i)||!t.elements[i])&&(o.add(i),n.push({id:i,depth:s}),!!e.has(i)))for(let a of Vi(t,i))r(a,s+1)};for(let i of t.roots)r(i,0);return n}function Ui(t,e){let n=t.elements[e];if(n&&Array.isArray(n.childGroupIds))return Ed(t,n.childGroupIds.filter(r=>t.elements[r]));let o=[];for(let r of Object.values(t.elements)){if(!en(r))continue;(r.parentGroupIds||r.groups||[]).includes(e)&&o.push(r)}return o.sort(wd),o.map(r=>r.globalId)}function u0(t){let n=(Array.isArray(t.groups)?t.groups.filter(o=>t.elements[o]):Object.values(t.elements).filter(en).map(o=>o.globalId)).filter(o=>{let r=t.elements[o];return!(r.parentGroupIds||r.groups||[]).some(s=>Fi(t,s))});return Ed(t,n)}function f0(t,e){let n=[],o=new Set,r=e||null;for(;r&&t.elements[r]&&!o.has(r);){o.add(r),n.push(r);let i=t.elements[r];r=(i.parentGroupIds||i.groups||[]).find(a=>Fi(t,a))||null}return n.reverse(),n}function xd(t,e){return f0(t,e).slice(0,-1)}function pc(t,e){let n=[],o=new Set,r=(i,s)=>{if(!(!i||o.has(i)||!t.elements[i])&&(o.add(i),n.push({id:i,depth:s}),!!e.has(i)))for(let a of Ui(t,i))r(a,s+1)};for(let i of u0(t))r(i,0);return n}function wd(t,e){let n=i=>{let s=i?.id||"";return s==="GRP-FURNITURE"?0:s==="GRP-ELECTRICAL"?1:10},o=n(t)-n(e);if(o)return o;let r=(t.order??0)-(e.order??0);return r||String(t.name||"").localeCompare(String(e.name||""))}function Ed(t,e){let n=[],o=new Set;for(let r of e)!r||o.has(r)||!t.elements[r]||(o.add(r),n.push(r));return n.sort((r,i)=>wd(t.elements[r],t.elements[i])),n}function vd(t){return Math.min(Math.max(0,t),4)*12}function Md(t,e,n,o,r=44,i=4){if(o<=0)return{start:0,end:0};let s=t-n,a=Math.max(0,Math.floor(s/r)-i),l=Math.min(o,Math.ceil((s+e)/r)+i);return{start:a,end:Math.max(a,l)}}var yd=new WeakMap;function d0(t,e){let n=t.elements[e];if(n&&(Array.isArray(n.memberIds)||Array.isArray(n.childGroupIds)))return[...n.childGroupIds||[],...n.memberIds||[]].filter(i=>i&&t.elements[i]);let o=yd.get(t.elements);if(!o){o=new Map;for(let r of Object.values(t.elements))for(let i of r?.groups||[])o.has(i)||o.set(i,[]),o.get(i).push(r.globalId);yd.set(t.elements,o)}return o.get(e)||[]}function Xn(t,e){let n=[],o=[e],r=new Set;for(;o.length;){let i=o.pop();if(!(!i||r.has(i)||!t.elements[i])){r.add(i),n.push(i);for(let s of Vi(t,i))o.push(s);for(let s of d0(t,i))o.push(s)}}return n}function Td(t,e){let n=null,o=null,r=new Set,i=t.elements[e]?.containerId||t.elements[e]?.parentId||null;for(;i&&t.elements[i]&&!r.has(i);){r.add(i);let s=t.elements[i];s.type==="IfcSpace"&&!o&&(o=s),s.type==="IfcBuildingStorey"&&!n&&(n=s),i=s.containerId||s.parentId||null}return{storey:n,space:o}}function Sd(t){if(!t)return[];let e=[];t.description&&e.push(String(t.description)),t.role&&e.push(`Role: ${t.role}`),t.objectType&&t.objectType!==t.role&&e.push(`Object type: ${t.objectType}`),t.predefinedType&&t.predefinedType!==t.role&&e.push(`Predefined type: ${t.predefinedType}`),t.tag&&e.push(`Tag: ${t.tag}`);for(let n of t.circuits||[])e.push(`Circuit: ${n}`);for(let n of t.cables||[])e.push(`Cable: ${n}`);for(let n of t.propertySets||[]){let o=Object.entries(n.properties||{}).filter(([r])=>r!=="id");if(o.length){e.push(String(n.name||"Pset"));for(let[r,i]of o)e.push(`${r}: ${Ad(i)}`)}}return e}function Ad(t){if(typeof t=="number"){if(!Number.isFinite(t))return"";let e=Math.round(t*1e3)/1e3;return String(e)}return typeof t=="boolean"?t?"true":"false":t==null?"":String(t)}function _d(t,e){return t&&t===e?"frame":"pulse"}function Rd(t){return t?(t.dimensions||[]).filter(e=>e&&e.value!=null&&e.value!=="").map(e=>`${e.name}: ${Ad(e.value)}`):[]}function kd(t,e={}){let n=new Set,o=i=>!!e.isLocked?.(i);function r(){return Object.keys(t.elements)}return{isHidden(i){let s=t.elements[i];if(en(s)){let a=Xn(t,i).filter(l=>l!==i&&!en(t.elements[l]));return a.length?a.every(l=>n.has(l)):n.has(i)}return n.has(i)},anyHidden(){return n.size>0},hiddenIds(){return[...n]},hide(i){for(let s of Xn(t,i))o(s)||(!en(t.elements[s])||s===i)&&n.add(s)},unhide(i){for(let s of Xn(t,i))n.delete(s)},hideOthers(i){let s=new Set(Xn(t,i));for(let a of r())s.has(a)||en(t.elements[a])||o(a)||n.add(a)},unhideOthers(i){let s=new Set(Xn(t,i));for(let a of r())s.has(a)||en(t.elements[a])||n.delete(a)},showAll(){n.clear()},restore(i){for(let s of i||[])t.elements[s]&&n.add(s)}}}function Pd(t){let e=document.getElementById("sheet-scroll");if(!e)return{reveal(){},open(){},inspect(){},refresh(){}};let n=document.createElement("div");for(n.id="sheet-main";e.firstChild;)n.append(e.firstChild);let o=document.createElement("button");o.type="button",o.className="ifc-entry",o.dataset.noSheetDrag="true";let r=document.createElement("span");r.dataset.i18n="ui.inspector",r.textContent=t.t("ui.inspector");let i=document.createElement("span");i.className="ifc-entry-chevron",i.setAttribute("aria-hidden","true"),i.textContent="\u203A",o.append(r,i),n.append(o);let s=document.createElement("div");s.id="sheet-inspector",s.hidden=!0,s.dataset.noSheetDrag="true";let a=document.createElement("div");a.className="ifc-toolbar";let l=document.createElement("button");l.type="button",l.className="ifc-back",l.dataset.noSheetDrag="true";let u=document.createElement("button");u.type="button",u.className="ifc-show-all",u.hidden=!0,u.dataset.noSheetDrag="true",a.append(l,u);let f=document.createElement("div");f.className="seg ifc-tabs",f.dataset.noSheetDrag="true";let p=document.createElement("button");p.type="button";let h=document.createElement("button");h.type="button",f.append(p,h);let m=document.createElement("div");m.className="ifc-crumbs",m.dataset.noSheetDrag="true";let y=document.createElement("div");y.className="ifc-tree";let g=document.createElement("div");g.className="ifc-panes";let v=document.createElement("div");v.className="ifc-panes-track";let x=pe(),T=pe();v.append(x.root,T.root),g.append(v),y.append(g);let S=document.createElement("div");S.className="ifc-info",S.hidden=!0;let M=document.createElement("div");M.className="ifc-head",M.append(a,f,m),s.append(M,y,S),e.append(n,s);let _=document.createElement("div");_.id="ifc-row-menu",_.hidden=!0,_.className="ifc-menu",document.body.append(_);let H=new Set,O=new Set,B="spatial",Z=null,ue=null,W=null,k=0,w=null,I=[],L=!1,D="",j={spatial:0,groups:0};function pe(){let R=document.createElement("div");R.className="ifc-pane";let Y=document.createElement("div");Y.className="ifc-list";let X=document.createElement("div");X.className="ifc-list-spacer";let q=document.createElement("div");return q.className="ifc-list-window",Y.append(X,q),R.append(Y),{root:R,list:Y,spacer:X,windowEl:q}}function z(){s.hidden=!0,n.hidden=!1,$(),G()}function K(){n.hidden=!0,s.hidden=!1,Q(),requestAnimationFrame(()=>Q())}function le(){t.openSheet(),K(),e.scrollTop=0}o.addEventListener("click",()=>le()),l.addEventListener("click",()=>{if(w){de();return}z(),e.scrollTop=0}),u.addEventListener("click",()=>{t.visibility.showAll(),t.onVisibility(),Q()}),p.addEventListener("click",()=>he("spatial")),h.addEventListener("click",()=>he("groups"));function he(R,{animate:Y=!0,keepScroll:X=!1}={}){if(R!=="spatial"&&R!=="groups"||B===R)return;w||(j[B]=e.scrollTop),B=R;let q=Y&&!w;q||v.classList.add("is-instant"),w?v.classList.toggle("is-groups",B==="groups"):(Q(),X||(e.scrollTop=j[R]||0),Se()),q||requestAnimationFrame(()=>v.classList.remove("is-instant"))}function ve(R){let Y=t.index.elements[R];return Y&&(Y.name||Y.id||Y.type)||R}function ee(){return B==="groups"?ue:Z}function Ae(R){B==="groups"?ue=R:Z=R}function oe(){if(m.replaceChildren(),B!=="spatial"||w){m.hidden=!0;return}let R=Z?uc(t.index,Z):[];if(!R.length){m.hidden=!0;return}m.hidden=!1,R.forEach((Y,X)=>{if(X){let ce=document.createElement("span");ce.className="ifc-crumb-sep",ce.textContent="\u203A",m.append(ce)}let q=document.createElement("button");q.type="button",q.className="ifc-crumb",q.textContent=ve(Y),q.addEventListener("click",()=>{Z=Y;for(let ce of fc(t.index,Y))H.add(ce);Q(),be(Y)}),m.append(q)})}function Q(){let R=!!w||L;if(R){let Y=I.length?I[I.length-1]:null;l.textContent=Y?`\u2039 ${ve(Y)}`:`\u2039 ${t.t("ui.inspector")}`}else l.textContent=`\u2039 ${t.t("ui.menu")}`;u.textContent=t.t("ui.showAll"),u.hidden=!t.visibility.anyHidden(),r.textContent=t.t("ui.inspector"),p.textContent=t.t("ui.spatial"),h.textContent=t.t("ui.groups"),p.classList.toggle("is-active",B==="spatial"),h.classList.toggle("is-active",B==="groups"),f.hidden=R,y.hidden=R,S.hidden=!R,v.classList.toggle("is-groups",B==="groups"),oe(),R?fe():Se()}function ge(R){let Y=e.getBoundingClientRect();return R.getBoundingClientRect().top-Y.top+e.scrollTop}function se(){let R=e.getBoundingClientRect();return M.getBoundingClientRect().bottom-R.top+6}function Ee(){return B==="groups"?T:x}function me(){return B==="groups"?pc(t.index,O):dc(t.index,H)}function ie(R){return B==="groups"?Ui(t.index,R):Vi(t.index,R)}function He(R,Y,X){if(R.spacer.style.height=`${Y.length*44}px`,!X){R.windowEl.replaceChildren();return}let q=Md(e.scrollTop,e.clientHeight||320,ge(R.list),Y.length,44);R.windowEl.replaceChildren(),R.windowEl.style.transform=`translateY(${q.start*44}px)`;for(let ce=q.start;ce<q.end;ce++)R.windowEl.append(nt(Y[ce]))}function Se(){let R=dc(t.index,H),Y=pc(t.index,O),X=B==="groups"?Y:R;g.style.height=`${X.length*44}px`,He(x,R,B==="spatial"),He(T,Y,B==="groups")}function nt(R){let Y=t.index.elements[R.id],X=ie(R.id),q=document.createElement("div");if(q.className="ifc-row",q.dataset.id=R.id,q.style.paddingLeft=`${vd(R.depth)+8}px`,q.style.height=`${44}px`,(R.id===W||R.id===ee())&&q.classList.add("is-target"),t.visibility.isHidden(R.id)&&q.classList.add("is-hidden"),X.length){let Me=document.createElement("button");Me.type="button",Me.className="ifc-disclosure";let ye=(B==="groups"?O:H).has(R.id);Me.textContent=ye?"\u25BE":"\u203A",Me.setAttribute("aria-expanded",ye?"true":"false"),Me.setAttribute("aria-label",ye?t.t("ui.collapse"):t.t("ui.expand")),Me.addEventListener("click",Fe=>{Fe.stopPropagation();let Ye=B==="groups"?O:H;Ye.has(R.id)?Ye.delete(R.id):Ye.add(R.id),Q()}),q.append(Me)}else{let Me=document.createElement("span");Me.className="ifc-disclosure-spacer",q.append(Me)}let ce=document.createElement("span");ce.className="ifc-row-text";let $e=document.createElement("span");$e.className="ifc-row-name",$e.textContent=ve(R.id);let Oe=document.createElement("span");if(Oe.className="ifc-row-meta",Oe.textContent=Y?.type||"",ce.append($e,Oe),q.append(ce),t.locks?.isLocked(R.id)){let Me=t.locks.isLockedSelf(R.id),ye=document.createElement("button");ye.type="button",ye.className=`ifc-row-lock${Me?" is-on":" is-inherited"}`,ye.textContent="\u{1F512}",ye.disabled=!Me,ye.setAttribute("aria-label",t.t(Me?"ui.unlock":"ui.lockedByGroup")),ye.title=t.t(Me?"ui.unlock":"ui.lockedByGroup");let Fe=!1,Ye=V=>{V.preventDefault(),V.stopPropagation(),!(!Me||Fe)&&(Fe=!0,t.locks?.toggle(R.id),Q())};ye.addEventListener("touchend",Ye),ye.addEventListener("click",Ye);for(let V of["pointerdown","touchstart"])ye.addEventListener(V,xe=>xe.stopPropagation(),{passive:!0});q.classList.add("is-locked"),q.append(ye)}return ot(q,R.id),q}let De=0;function et(R){let Y=performance.now();if(Y-De<40)return;De=Y;let X=_d(ee(),R);Ae(R),t.onFrame(R,{move:X==="frame"}),U(R),oe(),Se()}function ze(R){return R instanceof Element&&!!R.closest(".ifc-disclosure")}function ot(R,Y){let X=null,q=0,ce=()=>{q&&window.clearTimeout(q),q=0},$e=(ye,Fe,Ye)=>{ze(Ye)||(ce(),X={x:ye,y:Fe,moved:0,consumed:!1},q=window.setTimeout(()=>{q=0,!(!X||X.consumed||Oi({dt:500,dx:X.moved,dy:0,released:!1})!=="longpress")&&(X.consumed=!0,Ve(Y,X.x,X.y))},500))},Oe=(ye,Fe)=>{if(!X)return;let Ye=Math.hypot(ye-X.x,Fe-X.y);Ye>X.moved&&(X.moved=Ye),X.moved>12&&ce()},Me=(ye,Fe,Ye)=>{ce();let V=X;X=null,!(!V||V.consumed||ze(Ye)||Math.max(V.moved,Math.hypot(ye-V.x,Fe-V.y))>12)&&et(Y)};R.addEventListener("pointerdown",ye=>{ye.button!==void 0&&ye.button!==0||$e(ye.clientX,ye.clientY,ye.target)}),R.addEventListener("pointermove",ye=>Oe(ye.clientX,ye.clientY)),R.addEventListener("pointerup",ye=>{ye.pointerType!=="touch"&&Me(ye.clientX,ye.clientY,ye.target)}),R.addEventListener("pointercancel",()=>ce()),R.addEventListener("touchend",ye=>{let Fe=ye.changedTouches[0];Fe&&Me(Fe.clientX,Fe.clientY,ye.target)},{passive:!0})}function U(R){W=R,k&&window.clearTimeout(k),k=window.setTimeout(()=>{W===R&&(W=null),w||Se()},1600),w||Se()}function be(R){let X=me().findIndex(ce=>ce.id===R);if(X<0)return;let q=ge(Ee().list)+X*44;e.scrollTop=Math.max(0,q-se()),Se()}let Te=!1;function Ve(R,Y,X){_.replaceChildren(),_.hidden=!1,Te=!1,N("ui.info",()=>ae(R,{fromMenu:!0}));let q=t.visibility.isHidden(R);if(N(q?"ui.unhideThis":"ui.hideThis",()=>{q?t.visibility.unhide(R):t.visibility.hide(R),pt()}),N("ui.hideOthers",()=>{t.visibility.hideOthers(R),pt()}),N("ui.unhideOthers",()=>{t.visibility.unhideOthers(R),pt()}),t.locks&&(t.locks.isLockedSelf(R)||!t.locks.isLocked(R))){let ce=t.locks.isLockedSelf(R);N(ce?"ui.unlock":"ui.lock",()=>{t.locks?.toggle(R),$(),Q()})}rt(_,Y,X)}function pt(){t.onVisibility(),$(),Q()}function N(R,Y){let X=document.createElement("button");X.type="button",X.className="ifc-menu-btn",X.textContent=t.t(R);let q=!1,ce=$e=>{$e.preventDefault(),$e.stopPropagation(),!q&&(q=!0,Y())};X.addEventListener("touchend",ce),X.addEventListener("click",ce),_.append(X)}function $(){_.hidden=!0,_.replaceChildren()}function G(){let R=!!w||L;w=null,I=[],L=!1,D="",S.replaceChildren(),R&&t.onLeaveInfo?.()}function de(){if(I.length){w=I.pop(),ne(w,{switchTab:!0,openInfo:!1,animate:!0});let R=t.index.elements[w];t.onInspectElement?.(R||null),Q();return}G(),Q(),requestAnimationFrame(()=>{let R=ee();R&&be(R)})}function ae(R,Y={}){t.index.elements[R]&&($(),L=!1,D="",Y.push&&w&&w!==R?I.push(w):Y.fromMenu&&(I=[]),w=R,ne(R,{switchTab:!0,openInfo:!1,animate:!0}),t.openSheet(),K(),t.onInspectElement?.(t.index.elements[R]),Q())}function ne(R,Y={}){if(!t.index.elements[R])return;let X=Fi(t.index,R),q=X?"groups":"spatial";if(Y.switchTab!==!1&&B!==q&&he(q,{animate:Y.animate!==!1,keepScroll:!0}),X){for(let ce of xd(t.index,R))O.add(ce);ue=R}else{for(let ce of fc(t.index,R))H.add(ce);Z=R}if(W=R,Y.openInfo){ae(R,{push:!0});return}w||(Q(),requestAnimationFrame(()=>be(R)))}function fe(){S.replaceChildren();let R=w?t.index.elements[w]:null;if(!R){Pe(t.t("ui.noIfc"),D||"");return}let Y=document.createElement("button");Y.type="button",Y.className="ifc-info-swap";let X=document.createElement("div");X.className="ifc-kicker";let q=document.createElement("div");q.className="ifc-name";let ce=R.name||R.id||"",$e=R.globalId||"",Oe=!1,Me=0,ye=()=>{X.hidden=!Oe,X.textContent=Oe?t.t("ui.globalId"):"",q.textContent=Oe?$e:ce,q.className=Oe?"ifc-gid":"ifc-name",Y.setAttribute("aria-label",Oe?ce:t.t("ui.globalId"))},Fe=yt=>{yt.preventDefault(),yt.stopPropagation();let Lt=performance.now();Lt-Me<80||(Me=Lt,Oe=!Oe,ye())};ye(),Y.append(X,q),Y.addEventListener("touchend",Fe),Y.addEventListener("click",Fe);let Ye=document.createElement("div");Ye.className="ifc-info-title",Ye.append(Y),S.append(Ye),Pe(t.t("ui.type"),R.type||"");let V=Td(t.index,R.globalId);V.storey&&Pe(t.t("ui.storey"),V.storey.name||V.storey.id),V.space&&Pe(t.t("ui.space"),V.space.name||V.space.id);let xe=Rd(R);xe.length&&It(t.t("ui.dimensions"),xe);let Wt=Sd(R);Wt.length&&It(t.t("ui.note"),Wt);let Ke=t.liveLines?.(R)||[];if(Ke.length&&It(t.t("home.live"),Ke),R.type==="IfcSwitchingDevice"&&t.switchPanel){let yt=document.createElement("div");yt.className="bp-switch-host",S.append(yt),t.switchPanel(yt,R)}en(R)?(Et(t.t("ui.parentGroups"),R.parentGroupIds||R.groups||[]),Et(t.t("ui.childGroups"),R.childGroupIds||Ui(t.index,R.globalId)),Et(t.t("ui.childElements"),R.memberIds||[])):Et(t.t("ui.groups"),R.groups||[]);let pn=t.actionsFor?.(R)||[];_e(pn),_e(te(R.globalId))}function te(R){if(!R||!t.index.elements[R])return[];let Y=t.visibility.isHidden(R);return[{id:"frame",labelKey:"ui.frame",run:()=>t.onFrame(R,{move:!0})},{id:"hide",labelKey:Y?"ui.unhideThis":"ui.hideThis",run:()=>{Y?t.visibility.unhide(R):t.visibility.hide(R)}},{id:"hideOthers",labelKey:"ui.hideOthers",run:()=>t.visibility.hideOthers(R)},{id:"unhideOthers",labelKey:"ui.unhideOthers",run:()=>t.visibility.unhideOthers(R)}]}function _e(R){if(!R.length)return;let Y=document.createElement("div");Y.className="ifc-actions";for(let X of R){let q=document.createElement("button");if(q.type="button",q.className="ifc-action",q.textContent=X.label||t.t(X.labelKey),X.holdable&&X.onHoldStart&&X.onHoldEnd){let ce=!1,$e=Me=>{Me.preventDefault(),Me.stopPropagation(),!ce&&(ce=!0,X.onHoldStart())},Oe=Me=>{Me.preventDefault(),Me.stopPropagation(),ce&&(ce=!1,X.onHoldEnd(),t.onVisibility(),Q())};q.addEventListener("pointerdown",$e),q.addEventListener("pointerup",Oe),q.addEventListener("pointercancel",Oe),q.addEventListener("pointerleave",Oe)}else q.addEventListener("click",ce=>{ce.preventDefault(),ce.stopPropagation(),X.run(),t.onVisibility(),Q()});Y.append(q)}S.append(Y)}function Pe(R,Y){let X=document.createElement("div");X.className="ifc-line";let q=document.createElement("div");q.className="ifc-kicker",q.textContent=R;let ce=document.createElement("div");ce.className="ifc-value",ce.textContent=Y,X.append(q,ce),S.append(X)}function It(R,Y){let X=document.createElement("div");X.className="ifc-line";let q=document.createElement("div");q.className="ifc-kicker",q.textContent=R;let ce=document.createElement("div");ce.className="ifc-note",ce.textContent=Y.join(`
`),X.append(q,ce),S.append(X)}function Et(R,Y){let X=(Y||[]).filter($e=>t.index.elements[$e]);if(!X.length)return;let q=document.createElement("div");q.className="ifc-info-section";let ce=document.createElement("div");ce.className="ifc-kicker",ce.textContent=R,q.append(ce);for(let $e of X){let Oe=document.createElement("button");Oe.type="button",Oe.className="ifc-info-link";let Me=document.createElement("span");Me.className="ifc-row-name",Me.textContent=ve($e);let ye=document.createElement("span");ye.className="ifc-row-meta",ye.textContent=t.index.elements[$e]?.type||"",Oe.append(Me,ye),Oe.addEventListener("click",Fe=>{Fe.preventDefault(),Fe.stopPropagation(),ne($e,{switchTab:!0,openInfo:!0,animate:!0})}),q.append(Oe)}S.append(q)}function rt(R,Y,X){R.hidden=!1,R.style.left="0px",R.style.top="0px";let q=R.getBoundingClientRect(),ce=8,$e=Math.max(ce,window.innerWidth-q.width-ce),Oe=Math.min(Math.max(ce,Y),$e),Me=X+8;Me+q.height>window.innerHeight-ce&&(Me=Math.max(ce,X-q.height-8)),R.style.left=`${Oe}px`,R.style.top=`${Me}px`}function ht(R,Y={}){$();let X=R?.globalId;X&&t.index.elements[X]?(L=!1,D="",I=[],w=X,ne(X,{switchTab:!0,openInfo:!1,animate:!1}),t.onFrame?.(X,{move:!1}),t.onInspectElement?.(t.index.elements[X])):(w=null,I=[],L=!0,D=Y.partName||"",t.onLeaveInfo?.()),t.openSheet(),K(),Q()}function it(R){t.index.elements[R]&&(G(),t.openSheet(),K(),ne(R,{switchTab:!0,openInfo:!1,animate:!1}))}e.addEventListener("scroll",()=>{!s.hidden&&!w&&!L&&Se()},{passive:!0});let qt=R=>R instanceof Node?!(!_.hidden&&_.contains(R)):!0;return document.addEventListener("pointerup",()=>{_.hidden||(Te=!0)},!0),document.addEventListener("pointerdown",R=>{let Y=R.target;!_.hidden&&Te&&qt(Y)&&$()},!0),{open:le,refresh:Q,inspect:ht,reveal:it,isInspectorOpen:()=>!s.hidden}}var bc=.3,Ld=1.5,p0=.5,hc=new Je,h0=new P,$i=new P,mc=new P,Wi=new P,Gi=new P,Fo=new P,ji=new P,gc=new gt,Cd=new gt,qi=new gt,Dd=new gt,yc=new fr,m0=new P(0,1,0),Id=new Io;function g0(t,e,n=bc,o=Ld){let r=Number.isFinite(e)&&e>0?e:0,i=Number.isFinite(t)&&t>0?t:null;return i!=null&&i>=n?i:i!=null?Math.max(o,n):r>=n?r:Math.max(o,n)}function y0(t,e,n=bc,o=Ld){return Number.isFinite(t)&&t>.001?t:e>=n?null:Math.max(o,n)}function b0(t,e,n=bc,o=p0){return Number.isFinite(t)&&t>0?!(e>0)||e<n?!0:t<e*o:!1}function x0(t,e,n,o=1){let r=2*Math.PI*o/Math.max(1,n);return{theta:-t*r,phi:-e*r}}function w0(t,e,n,o,r){if(!o&&!r||(Gi.copy(t.position).sub(n),Gi.lengthSq()<1e-12))return!1;Fo.copy(t.up),Fo.lengthSq()<1e-12?Fo.set(0,1,0):Fo.normalize(),Dd.setFromUnitVectors(Fo,m0),Wi.copy(Gi).applyQuaternion(Dd),yc.setFromVector3(Wi);let i=1e-6;return r=Math.min(Math.PI-i,Math.max(i,yc.phi+r))-yc.phi,gc.setFromAxisAngle(Fo,o),ji.set(1,0,0).applyQuaternion(t.quaternion).applyQuaternion(gc),ji.lengthSq()<1e-12?!1:(ji.normalize(),Cd.setFromAxisAngle(ji,r),qi.copy(Cd).multiply(gc),Wi.copy(Gi).applyQuaternion(qi),t.position.copy(n).add(Wi),e.sub(n).applyQuaternion(qi).add(n),t.quaternion.premultiply(qi),!0)}function E0(t,e,n){return!(n>0)||(t.getWorldDirection($i),mc.copy(t.position).addScaledVector($i,n),mc.distanceToSquared(e)<1e-12)?!1:(e.copy(mc),!0)}function v0(t,e){let n=t.material,o=Array.isArray(n)?n:[n];for(let r of o){let i=r&&r.clippingPlanes;if(i){for(let s of i)if(s.distanceToPoint(e)<-1e-4)return!1}}return!0}function M0(t,e,n,o,r){if(!e||!n||e.isOrthographicCamera)return null;let i=t.getBoundingClientRect(),s=i.width||t.clientWidth||1,a=i.height||t.clientHeight||1;hc.x=(o-i.left)/s*2-1,hc.y=-((r-i.top)/a)*2+1,n.updateWorldMatrix(!0,!0),Id.setFromCamera(hc,e);let l=Id.intersectObject(n,!0);e.getWorldDirection($i);for(let u of l){let f=u.object;if(!f.visible||di(f))continue;let p=f.userData;if(p&&(p.isEdgeOverlay||p.isSectionCap||p.isPeeledEdgeBatch)||!v0(f,u.point))continue;let h=u.distance;if(!(h>1e-4))continue;let m=h0.copy(u.point).sub(e.position).dot($i);if(m>1e-4)return{point:u.point.clone(),slant:h,depth:m}}return null}function T0(t){let{canvas:e,controls:n}=t,o=t.isBlocked||(()=>!1),r=new Map,i=null;function s(){return n.enabled!==!1&&!o()}function a(){let M=t.getCamera();return!!(M&&M.isPerspectiveCamera)}function l(M,_){return M0(e,t.getCamera(),t.getRoot(),M,_)}function u(M){let _=t.getCamera();!_||!a()||M==null||E0(_,n.target,M)}function f(M,_){let H=t.getCamera();if(!H||!a())return;let O=l(M,_),B=H.position.distanceTo(n.target);u(g0(O?O.slant:null,B))}function p(M,_){let H=t.getCamera();if(!H||!a())return;let O=l(M,_),B=H.position.distanceTo(n.target);u(y0(O?O.depth:null,B))}function h(){i=null,n.enableRotate=!0}function m(M){if(r.set(M.pointerId,{x:M.clientX,y:M.clientY}),!s()){h(),n.zoomToCursor=!1;return}if(!a()){h(),n.zoomToCursor=!1;return}if(r.size>=2){h(),n.zoomToCursor=!0;let ue=y(M);f(ue.x,ue.y);return}let _=M.pointerType==="touch",H=M.button??0;if(!_&&H===2){h(),p(M.clientX,M.clientY);return}if(!_&&H===1){h(),f(M.clientX,M.clientY);return}if(!_&&H!==0)return;if(!_&&(M.shiftKey||M.ctrlKey||M.metaKey)){h(),p(M.clientX,M.clientY);return}let O=t.getCamera(),B=l(M.clientX,M.clientY),Z=O?O.position.distanceTo(n.target):0;if(!B||!b0(B.slant,Z)){h();return}n.enableRotate=!1,i={id:M.pointerId,x:M.clientX,y:M.clientY,lastX:M.clientX,lastY:M.clientY,point:B.point.clone(),dragging:!1},n.dispatchEvent({type:"start"})}function y(M){let _=M.clientX,H=M.clientY,O=1;for(let[B,Z]of r)B!==M.pointerId&&(_+=Z.x,H+=Z.y,O+=1);return{x:_/O,y:H/O}}function g(M){let _=r.get(M.pointerId);if(_&&(_.x=M.clientX,_.y=M.clientY),!i||M.pointerId!==i.id||r.size!==1||!s())return;let H=t.getCamera();if(!H)return;let O=M.clientX-i.lastX,B=M.clientY-i.lastY;if(!i.dragging){if(Math.hypot(M.clientX-i.x,M.clientY-i.y)<=Bi)return;i.dragging=!0}if(!O&&!B)return;let Z=x0(O,B,e.clientHeight||1,n.rotateSpeed);w0(H,n.target,i.point,Z.theta,Z.phi),H.lookAt(n.target),i.lastX=M.clientX,i.lastY=M.clientY}function v(M){r.delete(M.pointerId),i&&i.id===M.pointerId&&h(),r.size<2&&(n.zoomToCursor=!1),r.size===0&&(n.enableRotate=!0)}function x(M){v(M)}function T(M){if(!s()||!a()){n.zoomToCursor=!1;return}if(n.state!==-1||i&&i.dragging){n.zoomToCursor=!1;return}n.zoomToCursor=!0,f(M.clientX,M.clientY)}function S(){r.size<2&&(n.zoomToCursor=!1)}return{onPointerDown:m,onPointerMove:g,onPointerUp:v,onPointerCancel:x,onWheel:T,onWheelDone:S}}function Hd(t){let e=T0(t),n={capture:!0};return t.canvas.addEventListener("pointerdown",e.onPointerDown,n),t.canvas.addEventListener("pointermove",e.onPointerMove,n),t.canvas.addEventListener("pointerup",e.onPointerUp,n),t.canvas.addEventListener("pointercancel",e.onPointerCancel,n),t.canvas.addEventListener("wheel",e.onWheel,n),t.canvas.addEventListener("wheel",e.onWheelDone),e}function Od(t,e){let n=new Set,o=new Set,r=new Map;return t.traverse(i=>{let s=i;if(!s.isMesh)return;let l=(Array.isArray(s.material)?s.material:[s.material]).map(u=>{let f=String(u?.name||"").trim();if(!f)return u;r.has(f)||r.set(f,e(f));let p=r.get(f);return p?(n.add(f),p):(o.add(f),u)});s.material=Array.isArray(s.material)?l:l[0]}),{swapped:[...n],kept:[...o]}}function Nd(t,e){let n=null,o=0;for(let r of t){let i=Pu(r.selector,e);i>o&&(n=r,o=i)}return n}function Bd(t){let e=[];for(let[n,o]of(Array.isArray(t)?t:[]).entries()){let r=o||{},i=[],s=ku(r.selector,i,`asset slot ${n}`);if(!s||!r.url){console.warn(`Realistic: asset slot ${n} ignored`,i.join("; ")||"missing url");continue}e.push({selector:s,url:String(r.url),fit:r.fit==="none"?"none":"contain"})}return e}function zd(t,e,n){let o=e[0].parent;if(!o)return null;let r=new Ze;for(let y of e)r.expandByObject(y);let i=r.getSize(new P);t.updateMatrixWorld(!0);let s=new Ze().setFromObject(t),a=s.getSize(new P),l=1;n==="contain"&&(l=Math.min(i.x/Math.max(a.x,1e-6),i.y/Math.max(a.y,1e-6),i.z/Math.max(a.z,1e-6)));let u=new je;u.name="bpAssetSlot",u.userData.bpAsset=!0,t.scale.multiplyScalar(l);let f=s.getCenter(new P).multiplyScalar(l);t.position.set(-f.x,-s.min.y*l,-f.z),u.add(t);let p=new P((r.min.x+r.max.x)/2,r.min.y,(r.min.z+r.max.z)/2);o.updateMatrixWorld(!0),u.position.copy(o.worldToLocal(p));let h=new gt,m=new P;return o.matrixWorld.decompose(new P,h,m),u.quaternion.copy(h).invert(),u.scale.set(1/m.x,1/m.y,1/m.z),u.traverse(y=>{y.isMesh&&(y.castShadow=!0,y.receiveShadow=!0,y.raycast=()=>{},y.userData.bpHitProxy=!0)}),o.add(u),u}var Fd={glazing:{color:"#dfe9ec",roughness:.05,metalness:0,transmission:.9},screen:{color:"#e6eef0",roughness:.05,metalness:0,transmission:.9},default:{color:"#d9d5ce",roughness:.8,metalness:0}},S0="floor-pu-living";function A0(){try{let t=new URLSearchParams(location.search).get("quality");if(t==="low"||t==="high")return t}catch{}try{let t=typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches,e=typeof navigator<"u"&&navigator.userAgent||"";if(t||/iPhone|iPad|iPod|Android/i.test(e))return"low"}catch{}return"high"}function _0(t){return t==="low"?{maxTexture:1024,anisotropy:4,shadowMap:1024,transmission:!1,transmissionScale:.5}:{maxTexture:2048,anisotropy:8,shadowMap:2048,transmission:!0,transmissionScale:1}}function Vd(t,e,n=!1){let o=t.geometry,r=o.getAttribute("position");if(!r)return null;o.getAttribute("normal")||o.computeVertexNormals();let i=o.getAttribute("normal"),s=new Tt().multiplyMatrices(e,t.matrixWorld),a=new oi().getNormalMatrix(s),l=new P,u=new P,f=new Float32Array(r.count*2),p=new P(1,1,1);if(n){let h=new Ze;for(let m=0;m<r.count;m++)h.expandByPoint(l.fromBufferAttribute(r,m).applyMatrix4(s));h.getSize(p)}for(let h=0;h<r.count;h++){l.fromBufferAttribute(r,h).applyMatrix4(s),u.fromBufferAttribute(i,h).applyMatrix3(a);let m=Math.abs(u.x),y=Math.abs(u.y),g=Math.abs(u.z),v,x,T,S;if(y>=m&&y>=g?(v=l.x,x=u.y>=0?-l.z:l.z,T=p.x,S=p.z):m>=g?(v=u.x>=0?-l.z:l.z,x=l.y,T=p.z,S=p.y):(v=u.z>=0?l.x:-l.x,x=l.y,T=p.x,S=p.y),n&&T>S*1.001){let M=v;v=-x,x=M}f[h*2]=v,f[h*2+1]=x}return new bt(f,2)}function R0(t,e){let n=t.image,o=n?.width||0,r=n?.height||0;if(!o||!r||Math.max(o,r)<=e)return;let i=e/Math.max(o,r),s=document.createElement("canvas");s.width=Math.max(1,Math.round(o*i)),s.height=Math.max(1,Math.round(r*i)),s.getContext("2d")?.drawImage(n,0,0,s.width,s.height),t.image=s}function k0(t){let e=new li,n=Math.min(t.renderer.capabilities.getMaxAnisotropy?.()||1,t.budget.anisotropy),o=new Map,r=new Map,i=new Set,s=new Set,a=new Set;function l(g){o.clear();for(let v of g)o.set(v.id,v)}function u(g){if(i.has(g.id))return;i.add(g.id);let v=["color","normal","roughness","ao"];for(let x of v){let T=g.maps[x];if(!T)continue;let S=Iu(T,t.catalogueUrl);e.load(S,M=>{R0(M,t.budget.maxTexture),M.colorSpace=x==="color"?zt:Bl,M.wrapS=yn,M.wrapT=yn,M.anisotropy=n,M.repeat.set(1/g.tileSize[0],1/g.tileSize[1]),M.rotation=Cn.degToRad(g.rotationDeg||0),M.userData.bpShared=!0,M.needsUpdate=!0,r.has(g.id)||r.set(g.id,{}),r.get(g.id)[x]=M;for(let _ of a)_.userData.bpCatalogueId===g.id&&f(_,g);t.onTexture?.(g.id)},void 0,()=>{s.add(`${g.id}:${x} (${S})`),console.warn(`Realistic: texture ${S} for ${g.id} did not load; using base_color`)})}}function f(g,v){let x=r.get(v.id);if(!x)return;let T=g,S=!1;x.color&&T.map!==x.color&&(T.map=x.color,T.userData.bpLightBase==null&&T.color.set(16777215),S=!0),x.normal&&T.normalMap!==x.normal&&(T.normalMap=x.normal,T.normalScale.set(v.normalScale,v.normalScale),S=!0),x.roughness&&T.roughnessMap!==x.roughness&&(T.roughnessMap=x.roughness,T.roughness=1,S=!0),x.ao&&T.aoMap!==x.ao&&(T.aoMap=x.ao,T.aoMapIntensity=1,S=!0),S&&(T.needsUpdate=!0)}function p(g,v){let T=g.transmission>0||g.clearcoat>0||g.sheen>0||g.ior!=null?new xt:new Ot;T.color.set(g.baseColor),T.roughness=g.roughness,T.metalness=g.metalness,T instanceof xt&&(g.transmission>0&&v.transmission&&(T.transmission=g.transmission,T.thickness=g.thickness??.004),g.ior!=null&&(T.ior=g.ior),T.clearcoat=g.clearcoat,T.clearcoatRoughness=g.clearcoatRoughness,g.sheen>0&&(T.sheen=g.sheen,T.sheenRoughness=g.sheenRoughness,T.sheenColor.set(g.sheenColor||g.baseColor))),T.userData.bpCatalogueId=g.id,T.userData.bpRealistic=!0;let S=g.opacity;return g.transmission>0&&!v.transmission&&(S=Math.min(S,Math.max(.12,1-g.transmission*.85))),T.userData.presetOpacity=S,u(g),f(T,g),a.add(T),T}function h(g,v){let x=o.get(g);return x?p(x,v):null}function m(g){a.delete(g)}function y(g){let v=o.get(g.userData.bpCatalogueId);v&&f(g,v)}return{setEntries:l,create:p,bind:y,materialFor:h,release:m,entry:g=>o.get(g),failedTextures:()=>[...s]}}function P0(t){let{scene:e,renderer:n,budget:o}=t,r=new ao(16774373,2);r.name="RealisticSun",r.castShadow=!0,r.shadow.mapSize.set(o.shadowMap,o.shadowMap),r.shadow.radius=3,r.shadow.blurSamples=12,r.shadow.bias=-4e-4,r.shadow.normalBias=.02,r.visible=!1;let i=new nu(14674162,9076594,.3);i.name="RealisticSky",i.visible=!1,e.add(r,r.target,i);let s=new We(new Dn(1,1),new Ot({color:11051931,roughness:.95,metalness:0}));s.name="RealisticStageFloor",s.rotation.x=-Math.PI/2,s.receiveShadow=!0,s.visible=!1,s.raycast=()=>{},s.userData.bpHitProxy=!0,s.userData.bpStage=!0,e.add(s);let a=new Map(t.baseLights.map(h=>[h,h.intensity])),l=e.environmentIntensity??1,u=!1;function f(h){if(h.isEmpty())return;let m=h.getSize(new P),y=h.getCenter(new P),g=Math.max(m.x,m.y,m.z)*.5+.5,v=new P(-.55,1,.65).normalize();r.position.copy(y).addScaledVector(v,g*2.5),r.target.position.copy(y),r.target.updateMatrixWorld();let x=r.shadow.camera;x.left=-g,x.right=g,x.top=g,x.bottom=-g,x.near=.1,x.far=g*5,x.updateProjectionMatrix();let T=h.min.y<=0&&h.max.y>=0?0:h.min.y;s.position.set(y.x,T-.002,y.z),s.scale.set(Math.max(m.x,4)*3,Math.max(m.z,4)*3,1),n.shadowMap.needsUpdate=!0}function p(h){u=h,r.visible=h,i.visible=h,s.visible=h;for(let[m,y]of a)m.intensity=h?y*(m.isAmbientLight?0:.25):y;e.environmentIntensity=h?.5:l,n.shadowMap.enabled=h,n.shadowMap.type=Sl,n.shadowMap.autoUpdate=!1,n.shadowMap.needsUpdate=!0,n.transmissionResolutionScale=o.transmissionScale}return{fit:f,setEnabled:p,markDirty(){u&&(n.shadowMap.needsUpdate=!0)},get enabled(){return u},floor:s,sun:r}}function Ud(t){let e=A0(),n=_0(e),o={transmission:n.transmission},r=k0({renderer:t.renderer,budget:n,catalogueUrl:t.catalogueUrl||"",onTexture:()=>t.onChange()}),i=P0({scene:t.scene,renderer:t.renderer,budget:n,baseLights:t.baseLights}),s=null,a=[],l=[],u=[],f=new Map,p=new Set,h=Bd(t.assetSlots||[]),m=new St({visible:!1});m.userData.bpAssetHidden=!0;let y=new Map,g=new Map,v=new Set;function x(L){return y.has(L)||y.set(L,new In().loadAsync(L).then(D=>D.scene).catch(D=>(console.warn(`Realistic: asset ${L} did not load; keeping generated geometry`,D),null))),y.get(L)}function T(L){let D=r.materialFor(L,o);return D&&wr(D,null,0),D}function S(L,D,j){if(g.has(L)){g.get(L).visible=j.some(pe=>pe.visible);return}x(D.url).then(pe=>{if(!pe||g.has(L)||!i.enabled){if(!pe)for(let le of j)v.delete(le);pe||t.onChange();return}let z=pe.clone(!0);Od(z,T);let K=zd(z,j,D.fit);K&&g.set(L,K),i.markDirty(),t.onChange()})}function M(){return s||(s=(t.catalogueText?Promise.resolve(t.catalogueText):t.catalogueUrl?fetch(t.catalogueUrl).then(D=>D.ok?D.text():""):Promise.resolve("")).catch(()=>"").then(async D=>{if(!D)return u.push(`no catalogue at ${t.catalogueUrl}; every surface uses its fallback colour`),[];let{parseCatalogue:j}=await import("./chunks/catalogueYaml-GRG46MN7.js"),pe=j(D);l=pe.errors,u=pe.warnings;for(let z of l)console.warn(`Realistic catalogue: ${z}`);return a=pe.entries,r.setEntries(a),a}),s)}function _(L){let D=f.get(L);return D||(D={part:L.userData.bpPart||"part",element:L.userData.bpElementKey||null},f.set(L,D)),D}function H(L,D,j,pe){if(p.has(L)&&L.geometry.userData.bpWorldUvAlign===pe)return;let z=L.geometry,K=j.get(z)||z.userData.bpWorldUvOwner;if(K&&K!==L&&(z=z.clone(),L.geometry=z,delete z.userData.bpWorldUv),j.set(z,L),z.userData.bpWorldUvOwner=L,!z.userData.bpWorldUv||z.userData.bpWorldUvAlign!==pe){let le=Vd(L,D,pe);if(!le)return;"bpModelUv"in z.userData||(z.userData.bpModelUv=z.getAttribute("uv")||null),z.userData.bpWorldUv=le,z.userData.bpWorldUvAlign=pe}z.setAttribute("uv",z.userData.bpWorldUv),p.add(L)}function O(){for(let L of p){let D=L.geometry;D.userData.bpModelUv?D.setAttribute("uv",D.userData.bpModelUv):D.deleteAttribute("uv")}p.clear()}function B(L){let D=Fd[L]||Fd.default;return{id:`uncatalogued:${L}`,name:`${L} (not in catalogue)`,description:"",selectors:[],baseColor:D.color,roughness:D.roughness,metalness:D.metalness,transmission:D.transmission||0,opacity:1,ior:D.transmission?1.5:null,thickness:null,clearcoat:0,clearcoatRoughness:.1,sheen:0,sheenColor:null,sheenRoughness:.8,normalScale:1,maps:{},tileSize:[1,1],rotationDeg:0,directional:!1,status:"assumed",source:"",notes:"",pending:""}}function Z(L,D,j={}){i.enabled||i.setEnabled(!0);let pe=j.clippingPlanes??null,z=j.edgeMode??"transparent";D.updateMatrixWorld(!0);let K=D.matrixWorld.clone().invert(),le=new Map,he=new Map;for(let[ee,Ae]of L){let oe=tc[ee]??0,Q=new Map;for(let me of Ae){let ie=me;if(!ie.isMesh)continue;let He=_(ie),Se=h.length?Nd(h,He):null;if(Se&&He.element){v.add(ie);let et=`${He.part}__${He.element}`;he.set(et,{slot:Se,meshes:[...he.get(et)?.meshes||[],ie]})}let nt=Cu(a,He),De=nt?nt.entry:B(ee);Q.has(De.id)||Q.set(De.id,{entry:De,meshes:[]}),Q.get(De.id).meshes.push(ie),H(ie,K,le,De.directional),ie.castShadow=!0,ie.receiveShadow=!0}let ge=new Set,se=1,Ee=j.opacityByLabel;Ee&&Ee.has(ee)&&(se=Number(Ee.get(ee))||0);for(let{entry:me,meshes:ie}of Q.values()){let He=r.create(me,o);wr(He,pe,oe);for(let Se of ie){let nt=Array.isArray(Se.material)?Se.material:[Se.material];for(let De of nt)De&&ge.add(De);Se.material=He,Se.userData.opaqueRenderOrder=oe,Se.renderOrder=oe}un(ie,se,{edgeMode:z});for(let Se of ie)v.has(Se)&&(Se.material=m)}ge.delete(m);for(let me of ge)r.release(me);Hi(ge)}for(let ee of g.values())ee.visible=!1;for(let[ee,{slot:Ae,meshes:oe}]of he)S(ee,Ae,oe);let ve=new Ze().setFromObject(D);i.fit(ve),k(K)}function ue(){for(let L of v)for(let D of L.children)(D.userData?.isEdgeOverlay||D.userData?.isSectionCap)&&(D.visible=!1)}let W=null;function k(L){let D=i.floor,j=r.entry(S0);if(!j)return;let pe={entry:j};D.updateMatrixWorld(!0),D.geometry.setAttribute("uv",Vd(D,L)),W?.userData.bpCatalogueId!==pe.entry.id&&(W&&(r.release(W),Hi([W])),W=r.create(pe.entry,o),wr(W,null,0),D.material=W)}function w(L){O();for(let D of g.values())D.visible=!1;for(let D of L.values())for(let j of D)j.castShadow=!1,j.receiveShadow=!1;i.setEnabled(!1)}function I(L){let D=[];for(let pe of L.values())for(let z of pe)z.isMesh&&D.push(_(z));let j=Du(a,D);return{tier:e,budget:n,entries:a.length,errors:l,warnings:u,unused:j.unused,unresolved:[...new Set(j.unresolved.map(pe=>`${pe.part}${pe.element?`/${pe.element}`:""}`))],ties:j.ties.map(pe=>({mesh:`${pe.info.part}/${pe.info.element}`,ids:pe.ids})),failedTextures:r.failedTextures()}}return{load:M,apply:Z,afterRefresh:ue,leave:w,stage:i,registry:r,report:I,tier:e,budget:n,caps:o}}var C0=5e-5;function Xi(t){return!!(t&&t.userData&&t.userData.isSectionCap)}function xc(t){return t?Array.isArray(t)?t[0]||null:t:null}function Gd(t,e){let n;return t.isMeshPhysicalMaterial?n=new xt:t.isMeshStandardMaterial?n=new Ot:n=new St,t.color&&n.color&&n.color.copy(t.color),t.map&&"map"in n&&(n.map=t.map),typeof t.roughness=="number"&&"roughness"in n&&(n.roughness=t.roughness),typeof t.metalness=="number"&&"metalness"in n&&(n.metalness=t.metalness),typeof t.clearcoat=="number"&&"clearcoat"in n&&(n.clearcoat=t.clearcoat,n.clearcoatRoughness=t.clearcoatRoughness??.3),typeof t.envMapIntensity=="number"&&"envMapIntensity"in n&&(n.envMapIntensity=t.envMapIntensity),n.opacity=typeof t.opacity=="number"?t.opacity:1,n.transparent=!!t.transparent,n.depthWrite=t.depthWrite!==!1,n.depthTest=t.depthTest!==!1,n.side=Mt,n.forceSinglePass=!!t.forceSinglePass,n.toneMapped=t.toneMapped!==!1,n.polygonOffset=!!t.polygonOffset,n.polygonOffsetFactor=t.polygonOffsetFactor||0,n.polygonOffsetUnits=t.polygonOffsetUnits||0,n.clippingPlanes=e,n.clipIntersection=!1,nc(n,t.userData?.layerDepthBias||0),br(n),n.needsUpdate=!0,n}function Ki(t){t.parent?.remove(t),t.geometry?.dispose?.();let e=t.material,n=Array.isArray(e)?e:[e];for(let o of n)o&&(o.map=null),o?.dispose?.()}function D0(t){let e="";for(let n of t)e+=`${n.normal.x.toFixed(5)},${n.normal.y.toFixed(5)},${n.normal.z.toFixed(5)},${n.constant.toFixed(5)};`;return e}function I0(t,e){if(!t)return null;for(let n of t.children)if(n.userData?.isSectionCap&&n.userData.capLabel===e)return n;return null}function jd(t,e){let n=new Set;for(let o of t){let r=o.parent;if(!r||n.has(r))continue;n.add(r);let i=I0(r,e);if(i)return i}return null}function Wd(t,e,n){t.visible=!0;for(let o of t.children){if(!o.isMesh)continue;let r=xc(o.material);r&&(e.color&&r.color&&r.color.copy(e.color),r.opacity=typeof e.opacity=="number"?e.opacity:1,r.transparent=!!e.transparent,r.depthWrite=e.depthWrite!==!1,r.depthTest=e.depthTest!==!1,r.forceSinglePass=!!e.forceSinglePass,r.side=Mt,r.needsUpdate=!0,o.visible=!0,o.renderOrder=n)}}function L0(t,e,n,o){let r=e.filter(m=>m?.isMesh&&m.visible&&!Xi(m)&&m.geometry),i=jd(e,t);if(!r.length||!n.length){i&&Ki(i);return}let s=r[0],a=s.parent;if(!a)return;i&&i.parent!==a&&Ki(i);let l=i&&i.parent===a?i:new je;for(let m of[...l.children])Ki(m);l.parent||(l.name=`${t}__caps`,l.userData.isSectionCap=!0,l.userData.capLabel=t,a.add(l));let u=xc(s.material);if(!u)return;a.updateWorldMatrix(!0,!0);let f=new Tt().copy(a.matrixWorld).invert(),p=typeof s.userData.opaqueRenderOrder=="number"?s.userData.opaqueRenderOrder:s.renderOrder||0,h=n.map(()=>[]);for(let m of r){m.updateWorldMatrix(!0,!1);let y=Ci(n,m.matrixWorld),g=Kf(m.geometry,y);for(let v=0;v<n.length;v++){let x=g[v]||[];for(let[T,S]of x)h[v].push([T.clone().applyMatrix4(m.matrixWorld),S.clone().applyMatrix4(m.matrixWorld)])}}for(let m=0;m<n.length;m++){let y=Xf(h[m],n[m],p*C0);if(y.length<9)continue;for(let T=0;T<y.length;T+=3){let S=new P(y[T],y[T+1],y[T+2]).applyMatrix4(f);y[T]=S.x,y[T+1]=S.y,y[T+2]=S.z}let g=new Vt;g.setAttribute("position",new bt(y,3)),g.computeVertexNormals();let v=n.filter((T,S)=>S!==m),x=new We(g,Gd(u,v));x.name=`${t}__cap${m}`,x.userData.isSectionCap=!0,x.userData.capPlaneIndex=m,x.userData.capLabel=t,x.renderOrder=s.renderOrder,x.raycast=()=>{},l.add(x)}l.userData.bpCapSig=o,l.userData.bpCapMatUuid=u.uuid,l.visible=l.children.length>0}function Zi(t,e){let n=e||[],o=D0(n);for(let[r,i]of t){let s=(i||[]).filter(f=>f&&!Xi(f)&&!f.userData?.bpModelReplaced);if(!s.length)continue;let a=s.filter(f=>f.visible),l=jd(s,r);if(!n.length||!a.length){l&&Ki(l);continue}let u=xc(a[0].material);if(l&&l.userData.bpCapSig===o&&u&&l.userData.bpCapMatUuid===u.uuid&&l.children.length){Wd(l,u,a[0].renderOrder||0);continue}if(l&&l.userData.bpCapSig===o&&u&&l.children.length){for(let f of l.children){if(!f.isMesh)continue;let p=f.material,h=f.userData.capPlaneIndex,m=typeof h=="number"?n.filter((g,v)=>v!==h):n;f.material=Gd(u,m);let y=Array.isArray(p)?p:[p];for(let g of y)g&&(g.map=null),g?.dispose?.()}l.userData.bpCapMatUuid=u.uuid,Wd(l,u,a[0].renderOrder||0);continue}L0(r,s,n,o)}}var wc="scene";function qd(){try{return(new URLSearchParams(location.search).get(wc)||"").trim()}catch{return""}}function Ec(t){try{let e=new URL(location.href),n=t!=null?String(t).trim():"";n?e.searchParams.set(wc,n):e.searchParams.delete(wc);let o=`${e.pathname}${e.search}${e.hash}`,r=`${location.pathname}${location.search}${location.hash}`;o!==r&&history.replaceState(null,"",o)}catch{}}var dn="cables";function $d(t){let e=Array.isArray(t)?t:[],n=!1,o=r=>r.map(i=>{if(!i||typeof i!="object")return i;let s=o(i.children||[]);return i.id==="electrical"&&!n?(n=!0,{...i,children:[...s,dn]}):{...i,children:s}});return o(e)}var vc=!0;function Ar(t,e,n){return e().then(n).catch(o=>console.error(`Viewer feature "${t}" did not load:`,o))}var H0="blueprints.visibility.";var O0=new Set([1,2]),_r="ifc:";function Tc(t){return`${H0}${String(t||"").trim()}`}function Mc(t){return Array.isArray(t)?[...new Set(t.filter(e=>typeof e=="string"&&e))]:[]}function Kd(t){let e=t&&typeof t=="object"?t:{},n={};if(e.opacity&&typeof e.opacity=="object")for(let[r,i]of Object.entries(e.opacity)){let s=Number(i);r&&Number.isFinite(s)&&(n[r]=Math.max(0,Math.min(1,s)))}let o={};if(e.groupSlider&&typeof e.groupSlider=="object")for(let[r,i]of Object.entries(e.groupSlider)){let s=Number(i);r&&Number.isFinite(s)&&(o[r]=Math.max(0,Math.min(1,s)))}return{v:2,opacity:n,groupSlider:o,detached:Mc(e.detached),locks:Array.isArray(e.locks)?Mc(e.locks):null,ifcHidden:Mc(e.ifcHidden)}}function Xd(t,e){if(!t||!e)return null;try{let n=t.getItem(Tc(e));if(!n)return null;let o=JSON.parse(n);return!o||typeof o!="object"||!O0.has(o.v)?null:{...Kd(o),fromVersion:o.v}}catch{return null}}function Zd(t,e,n){if(!t||!e)return!1;try{return t.setItem(Tc(e),JSON.stringify(Kd(n))),!0}catch{return!1}}function Yd(t,e){if(!(!t||!e))try{t.removeItem(Tc(e))}catch{}}function Yi(t){let e=[],n=o=>{for(let r of o||[])!r||r.type!=="group"||(r.locked&&e.push(r.id),n(r.children))};return n(t),e}function Qi(t,e){let n=new Set(e),o=new Map,r=(i,s)=>{for(let a of i||[]){if(!a)continue;let l=n.has(a.id);l?o.set(a.id,"self"):s&&o.set(a.id,"inherited"),a.type==="group"&&r(a.children,s||l)}};return r(t,!1),o}function Qd(t,e){let n=Qi(t,e),o=new Set,r=i=>{for(let s of i||[])s&&(s.type==="group"?r(s.children):n.has(s.id)&&o.add(s.id))};return r(t),o}function Jd(t,e,n){if(!n||!n.size)return!1;let o=new Set,r=[e];for(;r.length;){let i=r.pop();if(!i||o.has(i))continue;if(o.add(i),n.has(i))return!0;let s=t?.elements?.[i];if(s){s.parentId&&r.push(s.parentId),s.containerId&&r.push(s.containerId);for(let a of s.groups||[])r.push(a);for(let a of s.parentGroupIds||[])r.push(a)}}return!1}function ep(t,e){try{let n=new URLSearchParams(t||"").get(e);if(n==="1")return!0;if(n==="0")return!1}catch{}return null}var N0=.8,B0=.4,tp=.01,z0=1e-9;function Sc(t){let e=Array.isArray(t?.slide)?t.slide.map(Number):[];return e.length===3&&e.some(n=>Math.abs(n)>z0)}function Ac(t){return t?t.operable===!1?!1:Array.isArray(t.panels)&&t.panels.some(Sc):!0}function F0(t,e){let n=Array.isArray(t?.panels)?t.panels:[],o=-1,r=1/0;return n.forEach((i,s)=>{if(!Array.isArray(i.min)||!Array.isArray(i.max))return;let a=!0,l=0;for(let u=0;u<3;u++){let f=Number(i.min[u])-tp,p=Number(i.max[u])+tp;(e[u]<f||e[u]>p)&&(a=!1);let h=(Number(i.min[u])+Number(i.max[u]))/2;l+=(e[u]-h)**2}a&&l<r&&(o=s,r=l)}),o}var np=new Ze,Rr=new P;function V0(t){let e=t.geometry;return e&&!e.boundingBox&&e.computeBoundingBox?.(),t.updateWorldMatrix?.(!0,!1),e?.boundingBox?(np.copy(e.boundingBox).applyMatrix4(t.matrixWorld),np.getCenter(Rr)):t.getWorldPosition(Rr),[Rr.x,Rr.y,Rr.z]}function op(t=[]){let e=new Map;for(let m of Array.isArray(t)?t:[])m&&m.id&&e.set(String(m.id),m);let n=new Map;function o(m){let y=0;for(let v of m){let x=v.geometry;x&&!x.boundingBox&&x.computeBoundingBox?.(),x?.boundingBox&&(y=Math.max(y,x.boundingBox.max.x-x.boundingBox.min.x))}let g=(y||B0)*N0;return{record:null,moving:m.map(v=>({mesh:v,slideLocal:new P(g,0,0),panel:0})),fixed:new Set,panelOf:new Map(m.map(v=>[v,0]))}}function r(m,y){let g=[],v=new Set,x=new Map;for(let T of y){let S=V0(T),M=F0(m,S),_=M>=0?m.panels[M]:null;if(x.set(T,M),!_||!Sc(_)){v.add(T);continue}let H=_.slide.map(Number),O=T.parent,B=new P(H[0],H[1],H[2]);if(O){O.updateWorldMatrix(!0,!1);let Z=O.worldToLocal(new P(S[0],S[1],S[2]));B=O.worldToLocal(new P(S[0]+H[0],S[1]+H[1],S[2]+H[2])).sub(Z)}g.push({mesh:T,slideLocal:B,panel:M})}return{record:m,moving:g,fixed:v,panelOf:x}}function i(m,y){let g=n.get(m);if(g)return g;let v=e.get(String(m))||null,x=v?r(v,y):o(y);for(let{mesh:T}of x.moving)T.userData.bpSlideOrigin||(T.userData.bpSlideOrigin=T.position.clone());return g={...x,goal:0,anim:null,shown:0},n.set(m,g),g}function s(m){return e.get(String(m))||null}function a(m){return Ac(s(m))}function l(m,y){if(!a(m))return[];let g=i(m,y),v=new Set(g.moving.map(x=>x.mesh));return y.filter(x=>v.has(x))}function u(m,y,g){let v=new Set(l(m,y));if(!v.size)return!1;if(!g)return!0;for(let x=g;x;x=x.parent)if(v.has(x))return!0;return!1}function f(m,y,g,v){if(!a(m))return!1;let x=i(m,y);if(!x.moving.length)return!1;let T=fn(x,v);return x.goal=g?1:0,x.anim={from:T,to:x.goal,t0:v},x.shown=null,!0}function p(m){let g=s(m)?.panels?.find(Sc);return g?g.slide.map(Number):null}function h(m){let y=!1;for(let g of n.values()){if(!g.anim&&g.shown===g.goal)continue;let v=fn(g,m);for(let{mesh:x,slideLocal:T}of g.moving)x.position.copy(x.userData.bpSlideOrigin).addScaledVector(T,v);g.shown=g.anim?null:g.goal,y=!0}return y}return{slide:f,step:h,slides:n,isOperable:a,operableMeshes:l,acceptsHit:u,slideOf:p,recordOf:s}}function nx(t,e,n={}){let o,r,i,s,a,l,u,f,p,h,m,y,g,v,x,T,S,M,_,H,O,B,Z,ue,W,k,w,I,L,D,j,pe,z,K,le,he,ve,ee,Ae,oe,Q,ge,se,Ee,me,ie,He,Se,nt,De,et,ze,ot,U,be,Te,Ve,pt,N,$,G,de,ae,ne,fe,te,_e,Pe,It,Et,rt,ht,it,qt,R,Y,X,q,ce,$e,Oe,Me,ye,Fe,Ye,V,xe,Wt,Ke,pn,yt,Lt,Sn,On,Vo,go,Ji,Gt,es,kr,Pr,Cr,Uo,yo,_c,Dr,Ir,hn,$t,ts,vt,ns,kt,os,An,rs,is,tt,ss,tn,Ht,lt,Nn,Ne,Lr,as,Hr,Or,bo,cs,Wo,_n,ls,us,mt,mn,dt,fs,Qe,we,Kt,ut,Go,nn,Rc,Zn,Xt,kc,jo,ip,sp,ap,Nr,qo,Be,on,Zt,Rn,rn,Bn,ds,Ue,zn,ps,Fn,Pc,Br,zr,Yn,Qn;K=Array.isArray(n.scenes)?n.scenes:[],ss=Array.isArray(n.partGroups)?n.partGroups:[],ge=Array.isArray(n.doors)?n.doors:[],zr=Array.isArray(n.windows)?n.windows:[],q=bd(n.ifc),X=pu(Object.values(q.elements||{}).map(c=>c?.id)),An=new Map,xe=()=>{},V=String(n.scene!=null?n.scene:qd()).trim(),Ru(),Ks(document),Nn=[],ut=null,Go=1842206,Wt=!0,$t=zf(),me=yf(),Ne=new Map,lt=new Map,tn=new Map,It=Array.isArray(n.cables?.routes)&&n.cables.routes.length>0,Bn=null;try{Bn=typeof localStorage<"u"?localStorage:null}catch{Bn=null}if(Zt=String(n.modelId||"").trim(),Kt=Zt?Xd(Bn,Zt):null,go=(c,d=!1,E=!1)=>{let b=ep(typeof location<"u"?location.search:"",c);if(b!=null)return b;let A=E&&Kt?.fromVersion===1?void 0:Kt?.opacity?.[c];return A==null?d:A>.001},It){let c=go(dn);lt.set(dn,c?1:0),tn.set(dn,1)}Gt=new Map,Ji=[];for(let c of Array.isArray(n.lazyLayers)?n.lazyLayers:[]){let d=String(c?.id||"").trim(),E=String(c?.url||"").trim();if(!d||!E||d===dn||Gt.has(d))continue;Gt.set(d,{url:E,state:"idle",promise:null});let b=go(d,vc,!0);lt.set(d,b?1:0),tn.set(d,1),b&&Ji.push(d)}es=0,Ke=c=>c===dn||Gt.has(c),Vo=c=>Gt.has(c)&&vc?1:0,_e=new Map,ee=new Set,kr=new Map,te=new Map,Pr=new Map,nt=new Set,Ht=Kt?.locks?new Set(Kt.locks):null,hn=new Set,ce=new Set,Ir=new Map,j=null;function cp(){let c=window.devicePixelRatio||1,d=typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches,E=Math.min(window.screen?.width||1e4,window.screen?.height||1e4);return Math.min(c,d&&E<=500?1.5:2)}function Cc(c){let d=Number(c);qo=Number.isFinite(d)&&d>0?d:1,Qn.scale.set(1,qo,1)}function lp(){return dt||(dt=Ud({renderer:Qe,scene:ut,baseLights:[S,pn,et],catalogueUrl:n.materialsUrl||null,catalogueText:n.materialsText||null,assetSlots:Array.isArray(n.fixtureAssets)?n.fixtureAssets:[],onChange:()=>{we?.traverse(c=>{if(!c.isMesh)return;let d=Array.isArray(c.material)?c.material:[c.material];for(let E of d)E?.userData?.bpOwned&&E.userData.bpCatalogueId&&dt?.registry.bind(E)}),Be=!0}}),dt)}function Dc(c){if(!c.isMesh)return;let d=du(c);d.element&&(d.element=X.get(d.element)||d.element),c.userData.bpPart=d.part,c.userData.bpElementKey=d.element,d.element&&(An.has(d.element)||An.set(d.element,[]),An.get(d.element).push(c));let E=d.part;if(Ne.has(E)||Ne.set(E,[]),Ne.get(E).push(c),c.material){let b=Array.isArray(c.material)?c.material:[c.material];for(let A of b)"side"in A&&(A.side=Mt)}}function up(c){let d=c;for(;d&&!Ct(d.name||"").element;)d=d.parent;return d||c}function Ic(c){let d=Gt.get(c);return d?(d.promise||(d.state="loading",d.promise=new In().loadAsync(d.url).then(E=>{if(!we)throw new Error("model not loaded");let b=E.scene;Fa(b,{isPrimitive:Va(E)}),Qn.add(b),b.updateMatrixWorld(!0);let A=[];b.traverse(C=>{Ct(C.name||"").element&&!Ct(C.parent?.name||"").element&&A.push(C)});for(let C of A){let F=Ct(C.name||"").element,J=X.get(F)||F,re=(An.get(J)||[]).find(Xe=>Xe.userData.bpPart!==c),Re=re?up(re):we,qe=re?re.userData.bpDoor:null,st=qe?.kind==="drawer"?qe.pivot:null,Ie=st?st.position.clone():null;st&&(st.position.set(0,0,0),st.updateMatrixWorld(!0)),Re.attach(C),st&&Ie&&(st.position.copy(Ie),st.updateMatrixWorld(!0)),C.traverse(Xe=>{qe&&(Xe.userData.bpDoor=qe),Dc(Xe)})}Qn.remove(b),Ne.has(c)||Ne.set(c,[]),d.state="loaded",es+=1,Ao(),Wr(),Bt(),Ue?.markColliderStale(),dt?.stage.markDirty(),Be=!0}).catch(E=>{d.state="failed",d.promise=null,console.warn(`Layer ${c} did not load:`,E)})),d.promise):Promise.resolve()}function fp(c){let d=Ct(c.name||"").element;if(!d)return!1;let E=X.get(d)||d,b=zr.find(A=>String(A?.id??"")===E);return!!b&&Ac(b)}function Bt(){we&&(B.setFromObject(we),B.getSize(nn),B.getCenter(D))}function Vn(){let c=Math.max(1,t.clientWidth),d=Math.max(1,t.clientHeight);return c/d}function xo(c,d){let E=c*Math.PI/180;return 2*Math.atan(Math.tan(E/2)/Math.max(d,1e-6))}function Fr(){let c=Vn();_n.aspect=c,_n.fov=xo(Pe,c)*180/Math.PI,_n.updateProjectionMatrix()}function Lc(c,d){let E=Vn(),b=Math.max(c,1e-6)*Math.tan(d/2),A=b*E;tt.left=-A,tt.right=A,tt.top=b,tt.bottom=-b,tt.updateProjectionMatrix()}function dp(){let c=Vn(),E=Math.max(tt.top,1e-6)*c;tt.left=-E,tt.right=E,tt.updateProjectionMatrix()}function Hc(c,d){let E=Vn(),b=Math.max(c,1e-6),C=Math.max(d,1e-6),F=C*E;F<b&&(F=b,C=F/Math.max(E,1e-6)),on=1,tt.left=-F,tt.right=F,tt.top=C,tt.bottom=-C,tt.updateProjectionMatrix(),$o()}function Oc(c){let d=Math.max(c,1e-4),E=g.copy(w.position).sub(z.target);E.lengthSq()<1e-12?E.set(0,0,1):E.normalize(),w.position.copy(z.target).addScaledVector(E,d)}function hs(c){c!==w&&(c.position.copy(w.position),c.quaternion.copy(w.quaternion),c.up.copy(w.up),c.near=w.near,c.far=w.far,w=c,z.object=w,z.update())}function pp(){let c=Math.abs(N)>.05||Math.abs(G)>.05||Math.abs(ne-1)>.001?ne:1;return on*c}function $o(){w.zoom=pp(),w.updateProjectionMatrix()}function hp(){if(Xt||Zn||!w.isOrthographicCamera)return;let c=Math.abs(N)>.05||Math.abs(G)>.05||Math.abs(ne-1)>.001?ne:1;on=Math.max(w.zoom/Math.max(c,1e-6),1e-6)}function ms(){if(mt==="ortho")return;Sn=Pe;let c=w.position.distanceTo(z.target),d=xo(Pe,Vn());Lc(c,d),on=1,gn(()=>{Xt=!0,hs(tt),mt="ortho",$o(),Xt=!1}),Jn()}function Ko(c){if(mt!=="ortho")return;let d=gs(c??Sn),E=Math.max(tt.top,1e-6)/Math.max(on,1e-6),b=xo(d,Vn()),A=E/Math.max(Math.tan(b/2),1e-8);Pe=d,Sn=d,on=1,gn(()=>{Xt=!0,hs(_n),mt="perspective",Fr(),Oc(A),$o(),sn(),z.update(),Xt=!1}),Jn()}function Vr(c,d={}){let E=gs(c);if(mt==="ortho"){Ko(E);return}let b=Vn(),A=xo(Pe,b),C=xo(E,b),F=w.position.distanceTo(z.target);Pe=E,Sn=E,gn(()=>{if(Fr(),d.reframe!==!1){let J=Math.tan(A/2)/Math.max(Math.tan(C/2),1e-8);Oc(F*J),sn(),z.update()}$o()}),Jn()}function Nc(){mt==="ortho"?Ko(Sn):ms()}function gs(c){return Math.min(i,Math.max(s,c))}function Bc(){return mt==="ortho"?l:Pe}function mp(c){return c>i?"ISO":`${Math.round(c)}\xB0`}function Jn(){ot&&(ot.value=Bc()),U&&(U.textContent=mt==="ortho"?"ISO":`${Math.round(Pe)}\xB0`),ot?.refresh()}function zc(c){if(c>i){mt!=="ortho"?ms():Jn();return}let d=gs(c);mt==="ortho"?Ko(d):Vr(d,{reframe:!0})}function Fc(){let c=document.getElementById("fov");if(!c)return;c.replaceChildren();let d=document.createElement("div");d.className="fov-row";let E=document.createElement("span");E.className="fov-label",E.textContent=Ce("ui.fov"),U=document.createElement("span"),U.className="fov-value",U.textContent=`${Math.round(Pe)}\xB0`,ot=vr({min:s,max:l,step:1,value:Bc(),ariaLabel:"Field of view",formatAriaValue:mp,onInput:F=>zc(F),onChange:F=>zc(F),onTap:()=>Nc()}),ot.el.classList.add("fov-range");let b=document.createElement("div");b.className="fov-detent",b.setAttribute("aria-hidden","true");let A=(i-s)/(l-s);b.style.left=`${A*100}%`,ot.el.querySelector(".coop-range-track")?.append(b),d.append(E,ot.el,U),c.append(d),Jn()}function ys(){let c=document.getElementById("walk-height");if(!c)return;c.replaceChildren();let d=document.createElement("div");d.className="fov-row";let E=document.createElement("span");E.className="fov-label",E.textContent=Ce("ui.personHeight");let b=document.createElement("span");b.className="fov-value";let A=Ue?Ue.heightCm:Zs(Number.NaN);b.textContent=`${A} cm`;let C=J=>{let re=Ue?Ue.setHeight(J):Zs(J);Fn&&Fn.value!==re&&(Fn.value=re),b.textContent=`${re} cm`};Fn=vr({min:gi,max:Xs,step:1,value:A,ariaLabel:Ce("ui.personHeight"),formatAriaValue:J=>`${Math.round(J)} cm`,onInput:C,onChange:C}),Fn.el.classList.add("fov-range");let F=Fn.el.querySelector(".coop-range-track");for(let J of Lu){let re=document.createElement("div");re.className="fov-detent",re.setAttribute("aria-hidden","true"),re.style.left=`${(J-gi)/(Xs-gi)*100}%`,F?.append(re)}d.append(E,Fn.el,b),c.append(d)}function sn(){let c=Math.max(nn.x,nn.y,nn.z,.01),d=w.position.distanceTo(z.target),E=Math.round(Math.min(Math.max(d/200,c/5e3,.001),d/10)*1e4)/1e4,b=Math.round(Math.max(d+c*4,c*8,10)*1e4)/1e4;w.near===E&&w.far===b||(w.near=E,w.far=b,w.updateProjectionMatrix())}function gn(c){Zn=!0;try{c()}finally{requestAnimationFrame(()=>{Zn=!1})}}function bs(){we&&(gn(()=>{Bt(),z.target.copy(D);let d=Math.max(nn.x,nn.y,nn.z,1)*1.85;w.position.set(D.x+d*.75,D.y+d*.55,D.z+d*.75),sn(),z.update()}),jr(),wo())}function Vc(c){if(we){if(Ue?.active&&Ue.exit({keepCamera:!0}),T=null,M.clear(),Cc(1),Mp(),Mo(),To(),_n.up.set(0,1,0),tt.up.set(0,1,0),w.up.set(0,1,0),c==="iso"){bs();return}gn(()=>{Bt();let d=Math.max(nn.x,nn.y,nn.z,1),E=d*1.85,b=D;c==="front"?w.position.set(b.x,b.y,b.z+E):c==="top"?w.position.set(b.x,b.y+E,b.z+d*.01):c==="side"&&w.position.set(b.x-E,b.y,b.z),z.target.copy(b),sn(),z.update()}),jr(),wo()}}function gp(){return Bt(),{min:[B.min.x,B.min.y,B.min.z],max:[B.max.x,B.max.y,B.max.z]}}function Uc(){return{v:1,mode:Ue?.active?"walk":"orbit",position:[w.position.x,w.position.y,w.position.z],target:[z.target.x,z.target.y,z.target.z],heightCm:Ue?.heightCm}}function Xo(){W&&clearTimeout(W),W=0,!(!Zt||ue||!L||!we)&&cf(Bn,Zt,Uc())}function wo(){!Zt||ue||!L||(W&&clearTimeout(W),W=setTimeout(Xo,300))}function yp(){if(!Zt||!we)return;let c=af(Bn,Zt,gp());if(c){ue=!0;try{if(gn(()=>{w.position.set(c.position[0],c.position[1],c.position[2]),z.target.set(c.target[0],c.target[1],c.target[2]),w.lookAt(z.target),sn(),z.update()}),c.mode==="walk"&&!Ue)Wo=c;else if(c.mode==="walk"&&Ue){c.heightCm!=null&&Ue.setHeight(c.heightCm);let d=Ys(Ue.heightCm),E=[c.position[0],c.position[1]-d,c.position[2]],b=Qs(w);Ue.enter({pose:{feet:E,yaw:b.yaw,pitch:b.pitch},lock:!1})}}finally{ue=!1}}}function bp(c){let d=Math.min(1,Math.max(0,c));return d<.5?4*d*d*d:1-(-2*d+2)**3/2}function xp(c){let d=c.getSize(y),E=Math.max(d.x,d.y,d.z,.2),b=c.getCenter(new P),A=w.position.clone().sub(z.target);A.lengthSq()<1e-8?A.set(.75,.55,.75):A.normalize();let C;if(w.isOrthographicCamera)C=Math.max(w.position.distanceTo(z.target),E*1.4);else{let F=(w.fov||45)*Math.PI/180;C=Math.max(E*.62/Math.max(Math.tan(F/2),.001),E*1.25)}return{center:b,position:b.clone().addScaledVector(A,C),span:E}}function Wc(c){Z={t0:performance.now(),fromPos:w.position.clone(),toPos:c.position,fromTarget:z.target.clone(),toTarget:c.center,span:c.span},Be=!0}function wp(c){if(!Z)return;let d=Math.min(1,(c-Z.t0)/o),E=bp(d);w.position.lerpVectors(Z.fromPos,Z.toPos,E),z.target.lerpVectors(Z.fromTarget,Z.toTarget,E),w.isOrthographicCamera&&Hc(Z.span*.62,Z.span*.62),Zn=!0,z.update(),Bt(),sn(),Be=!0,d>=1&&(Z=null,requestAnimationFrame(()=>{Zn=!1}),wo())}function Zo(c){if(!we||!c)return;Ue?.active&&Ue.exit({keepCamera:!0}),T=c,Cc(c.verticalExaggeration);let d=qo;if(c.opacityDefault!=null||c.opacity&&typeof c.opacity=="object"){let C=c.opacityDefault!=null?Number(c.opacityDefault):1,F=c.opacity&&typeof c.opacity=="object"?c.opacity:{},J=Hf(F,Nn);for(let re of Ne.keys()){if(Gt.has(re))continue;let Re=Object.prototype.hasOwnProperty.call(J,re)?J[re]:C;Yo(re,Re,{skipUi:!0,skipClip:!0})}Bt(),Qo()}if(Object.prototype.hasOwnProperty.call(c,"cuts")){let C=Array.isArray(c.cuts)?c.cuts:[];he.length=0;for(let F of C){let J=F?.normal;if(!Array.isArray(J)||J.length<3)continue;let re=new P(Number(J[0])||0,Number(J[1])||0,Number(J[2])||0);if(re.lengthSq()<1e-12)continue;re.normalize();let Re=null,qe=Math.min(1,Math.max(0,Number(F.t)||0));if(Array.isArray(F.anchor)&&F.anchor.length>=3){Re=Na(F.anchor),Re.y*=d;let{near:st,far:Ie}=ll(re),Xe=Re.dot(re);qe=Math.min(1,Math.max(0,(Xe-st)/Math.max(Ie-st,1e-6)))}he.push({id:rs++,normal:re,t:qe,anchor:Re,locked:!0,label:al(re)})}I=!1,tr(),vo(),to(),j?.refreshPartialHeight()}c.projection==="ortho"?mt!=="ortho"?ms():Jn():c.hFovDeg!=null&&Number.isFinite(Number(c.hFovDeg))&&Vr(Number(c.hFovDeg),{reframe:!1});let b=c.camera;b&&Array.isArray(b.target)&&Array.isArray(b.position)&&gn(()=>{Xt=!0;let C=new P(0,1,0);Array.isArray(b.up)&&b.up.length>=3&&(C.set(Number(b.up[0])||0,Number(b.up[1])||0,Number(b.up[2])||0),C.lengthSq()<1e-12?C.set(0,1,0):C.normalize()),_n.up.copy(C),tt.up.copy(C),w.up.copy(C),z.target.set(Number(b.target[0])||0,(Number(b.target[1])||0)*d,Number(b.target[2])||0),w.position.set(Number(b.position[0])||0,(Number(b.position[1])||0)*d,Number(b.position[2])||0),w.lookAt(z.target),mt==="ortho"&&Array.isArray(b.orthoFit)&&b.orthoFit.length>=2&&Hc(Number(b.orthoFit[0])||.1,(Number(b.orthoFit[1])||.1)*d),Bt(),sn(),z.update(),Xt=!1}),jr(),wo();let A=c.edges;(A==="none"||A==="transparent"||A==="opaque")&&(me=A,eo()),M.setSpec(c),Mo(),To()}function Ep(c){let d=String(c||"").trim();if(!d)return null;for(let E of K)if(String(E?.id||"").trim()===d)return E;return null}function xs(){let c=x;c&&c.startsWith("scene:")?Ec(c.slice(6)):Ec(null)}function Gc(){return document.querySelectorAll("#cams button, #scenes button")}function jc(){x!=null&&(x=null,Gc().forEach(c=>{c.classList.remove("is-active")}),xs())}function vp(){let c=document.getElementById("scenes");if(!c){let d=document.getElementById("cams");c=document.createElement("div"),c.id="scenes",c.className="scene-list",d?.insertAdjacentElement("afterend",c)}return c}function qc(){let c=document.getElementById("cams");if(!c)return;c.replaceChildren();let d=vp();d.replaceChildren();function E(b,A,C,F){let J=document.createElement("button");J.type="button",J.dataset.preset=A,J.textContent=C,A===x&&J.classList.add("is-active"),J.addEventListener("click",()=>{x=A,Gc().forEach(re=>{re.classList.toggle("is-active",re.dataset.preset===A)}),F(),xs()}),b.append(J)}for(let[b,A]of[["iso","ui.iso"],["front","ui.front"],["side","ui.side"],["top","ui.top"]])E(c,b,Ce(A),()=>Vc(b));for(let b of K){let A=String(b?.id||"").trim();if(!A)continue;let C=Ce(`scene.${A}`);E(d,`scene:${A}`,C,()=>Zo(b))}d.hidden=d.childElementCount===0}function Mp(){for(let c of Ne.keys())Gt.has(c)||hn.has(c)||(lt.set(c,1),tn.set(c,1),un(Ne.get(c)||[],1,{edgeMode:me}));Eo(),Bt(),Qo()}function Yo(c,d,E={}){if(!E.force&&hn.has(c))return;let b=Math.max(0,Math.min(1,Number(d)||0));lt.set(c,b),b>0&&tn.set(c,b),E.detach&&ee.add(c),b>0&&Gt.get(c)?.state==="idle"&&Ic(c),un(Ne.get(c)||[],b,{edgeMode:me}),Eo(),!E.skipClip&&(Bt(),E.skipUi||Qo())}function Tp(c,d,E){let b=Math.max(0,Math.min(1,Number(d)||0));E&&_e.set(E,b);for(let A of c)ee.has(A)||hn.has(A)||(lt.set(A,b),b>0&&tn.set(A,b),un(Ne.get(A)||[],b,{edgeMode:me}));Eo(),Bt(),Qo()}function Sp(c,d,E){if(hn.has(c))return;ee.delete(c);let b=E.filter(C=>!ee.has(C)),A=Ur(d,b);lt.set(c,A),A>0&&tn.set(c,A),un(Ne.get(c)||[],A,{edgeMode:me}),Eo(),Bt(),Qo()}function Ap(c){if(!c.length)return 1;let d=lt.get(c[0])??1;for(let E=1;E<c.length;E++){let b=lt.get(c[E])??1;if(Math.abs(b-d)>1e-4)return NaN}return d}function Ur(c,d){let E=d.filter(A=>!ee.has(A)),b=Ap(E.length?E:d);return Number.isNaN(b)?_e.get(c)??1:b}function Qo(){for(let[c,d]of kr)d.value=(lt.get(c)??1)*100;for(let[c,d]of te){let E=(d.el.dataset.leaves||"").split(",").map(b=>b.trim()).filter(Boolean);d.value=Ur(c,E)*100}for(let[c,d]of Pr){let E=ee.has(c);d.hidden=!E,d.setAttribute("aria-hidden",E?"false":"true")}}function $c(){let c=new Je;return Qe.getDrawingBufferSize(c),{x:c.x,y:c.y}}function eo(){if(Ne.size){if(me===fo){vf(we);return}Sf(Ne,!0,{clippingPlanes:kn(),resolution:$c(),edgeMode:me})}}function Wr(){if(!Ne.size)return;let c=++ts;if($t===ho){let d=lp();d.load().then(()=>{c!==ts||$t!==ho||!we||(d.apply(Ne,we,{clippingPlanes:kn(),opacityByLabel:lt,edgeMode:me}),Kc())});return}dt?.stage.enabled&&dt.leave(Ne),Nf(Ne,$t,{isDark:Wt,clippingPlanes:kn(),opacityByLabel:lt,edgeMode:me}),Kc()}function Kc(){$t===ho?(Qe.toneMapping=ei,Qe.toneMappingExposure=1):$t===xr?(Qe.toneMapping=ei,Qe.toneMappingExposure=1.05):(Qe.toneMapping=kl,Qe.toneMappingExposure=1),ze.sync($t,kn()),eo(),Zi(Ne,kn()),$t===ho&&dt?.afterRefresh(),jp(),Be=!0}function Xc(){let c=document.getElementById("mats");if(c){c.replaceChildren();for(let[d,E]of[[Ii,"ui.solid"],[xr,"ui.shaded"],[ho,"ui.realistic"]]){let b=document.createElement("button");b.type="button",b.dataset.mode=d,b.textContent=Ce(E),d===$t&&b.classList.add("is-active"),b.addEventListener("click",()=>{$t=d,Ff(d),c.querySelectorAll("button").forEach(A=>{A.classList.toggle("is-active",A.dataset.mode===d)}),Wr()}),c.append(b)}}}function Zc(){let c=document.getElementById("edges");if(c){c.replaceChildren();for(let[d,E]of[[fo,"ui.edgesNone"],[po,"ui.edgesTransparent"],[yr,"ui.edgesOpaque"]]){let b=document.createElement("button");b.type="button",b.dataset.edgeMode=d,b.textContent=Ce(E),d===me&&b.classList.add("is-active"),b.addEventListener("click",()=>{me=d,qa(d),c.querySelectorAll("button").forEach(A=>{A.classList.toggle("is-active",A.dataset.edgeMode===d)}),eo(),sl()}),c.append(b)}}}function Yc(c,d,E,b){let A=document.createElement("div");A.className="part-opacity-wrap";let C,F=()=>{if(C.value/100>0)b(0);else{let re=E();b(re>0?re:1)}};return C=vr({min:0,max:100,step:1,value:Math.round(d),ariaLabel:c,formatAriaValue:J=>`${Math.round(J)}%`,thumbScrubOnly:!0,onInput:J=>b(J/100),onChange:J=>b(J/100),onTap:F}),C.el.classList.add("part-opacity"),A.append(C.el),{wrap:A,range:C}}function Qc(){let c=document.getElementById("parts");if(!c)return;c.style.removeProperty("--part-name-col");let d=0;for(let E of c.querySelectorAll(".part-name")){if(E.closest(".part-children")?.hidden)continue;let A=E.style.width;E.style.width="max-content",d=Math.max(d,Math.ceil(E.getBoundingClientRect().width)),E.style.width=A}d>0&&c.style.setProperty("--part-name-col",`${d}px`)}function Jc(c,d,E,b=null){if(c.type==="leaf"){let Le=document.createElement("div");Le.className="part-row part-leaf",Le.style.setProperty("--part-depth",String(E)),Le.dataset.leaf=c.id;let Xr=document.createElement("span");Xr.className="part-disclosure-spacer",Xr.setAttribute("aria-hidden","true");let Zr=document.createElement("span");Zr.className="part-name",Zr.textContent=c.label;let{wrap:vl,range:Ml}=Yc(`${c.label} opacity`,(lt.get(c.id)??1)*100,()=>tn.get(c.id)??1,Yr=>{hn.has(c.id)||Yo(c.id,Yr,{detach:!!b})});Ml.el.dataset.leaf=c.id,kr.set(c.id,Ml);let an=null;if(b){an=document.createElement("button"),an.type="button",an.className="part-sync",an.textContent=Ce("ui.sync"),an.setAttribute("aria-label",`${Ce("ui.sync")} ${c.label}`);let Yr=ee.has(c.id);an.hidden=!Yr,an.setAttribute("aria-hidden",Yr?"false":"true"),an.addEventListener("click",hh=>{hh.stopPropagation(),Sp(c.id,b.groupId,b.leafIds)}),Pr.set(c.id,an)}let Tl=el(c.id,c.label,Le);an?Le.append(Xr,Zr,vl,an,Tl):Le.append(Xr,Zr,vl,Tl),d.append(Le);return}let A=Li(c).filter(Le=>!Ke(Le)),C=document.createElement("div");C.className="part-group",C.dataset.group=c.id;let F=document.createElement("div");F.className="part-row part-group-row",F.style.setProperty("--part-depth",String(E)),F.setAttribute("role","button"),F.tabIndex=0;let J=document.createElement("button");J.type="button",J.className="part-disclosure",J.setAttribute("aria-label",`Expand ${c.label}`),J.setAttribute("aria-expanded","false");let re=document.createElement("span");re.className="part-name",re.textContent=c.label;let Re=Ur(c.id,A)||1;Re<=0&&(Re=1);let{wrap:qe,range:st}=Yc(`${c.label} opacity`,Ur(c.id,A)*100,()=>Re,Le=>{Qi(Nn,Ht||[]).has(c.id)||(Le>0&&(Re=Le),Tp(A,Le,c.id))});st.el.dataset.group=c.id,st.el.dataset.leaves=A.join(","),te.set(c.id,st),qe.addEventListener("click",Le=>Le.stopPropagation()),qe.addEventListener("pointerdown",Le=>Le.stopPropagation());let Ie=document.createElement("div");Ie.className="part-children",Ie.hidden=!0;function Xe(Le){Le?nt.add(c.id):nt.delete(c.id),Ie.hidden=!Le,C.classList.toggle("is-expanded",Le),J.setAttribute("aria-expanded",Le?"true":"false"),J.setAttribute("aria-label",Le?`Collapse ${c.label}`:`Expand ${c.label}`),requestAnimationFrame(()=>Qc())}function Ds(){Xe(!nt.has(c.id))}J.addEventListener("click",Le=>{Le.stopPropagation(),Ds()}),F.addEventListener("click",Le=>{qe.contains(Le.target)||Ds()}),F.addEventListener("keydown",Le=>{(Le.key==="Enter"||Le.key===" ")&&(Le.preventDefault(),Ds())});let dh=el(c.id,c.label,F);F.append(J,re,qe,dh),C.append(F,Ie),d.append(C);let ph={groupId:c.id,leafIds:A};for(let Le of c.children)Jc(Le,Ie,E+1,Ke(Le.id)?null:ph);Xe(nt.has(c.id))}function ws(){let c=document.getElementById("parts");if(!c)return;c.replaceChildren(),kr.clear(),te.clear(),Pr.clear();for(let C of Ne.keys())lt.has(C)||(lt.set(C,1),un(Ne.get(C)||[],1,{edgeMode:me})),tn.has(C)||tn.set(C,1);let d=[...Gt.keys()].filter(C=>!Ne.has(C)),E=It?oc([...Ne.keys(),...d,dn],$d(ss),Ce):oc([...Ne.keys(),...d],ss,Ce);Nn=E,Ht||(Ht=new Set(Yi(E))),Es(),Ir.clear();for(let C of E)Jc(C,c,0,null);let b=document.createElement("div");b.className="parts-footer";let A=document.createElement("button");A.type="button",A.id="parts-reset",A.className="parts-reset",A.textContent=Ce("ui.resetVisibility"),A.addEventListener("click",()=>rl()),b.append(A),c.append(b),tl(),requestAnimationFrame(()=>Qc())}function el(c,d,E){let b=document.createElement("button");return b.type="button",b.className="part-lock",b.dataset.lock=c,b.addEventListener("click",A=>{A.stopPropagation(),!b.disabled&&vs(c)}),b.addEventListener("pointerdown",A=>A.stopPropagation()),Ir.set(c,{row:E,btn:b,label:d}),b}function Es(){let c=Ht||new Set;hn=Qd(Nn,c),ce=new Set([...c].filter(d=>d.startsWith(_r)).map(d=>d.slice(_r.length)))}function tl(){let c=Qi(Nn,Ht||[]);for(let[d,{row:E,btn:b,label:A}]of Ir){let C=c.get(d)||null;E.classList.toggle("is-locked",!!C),E.classList.toggle("is-lock-inherited",C==="inherited"),b.classList.toggle("is-on",C==="self"),b.classList.toggle("is-inherited",C==="inherited"),b.disabled=C==="inherited",b.setAttribute("aria-pressed",C?"true":"false");let F=C==="inherited"?Ce("ui.lockedByGroup"):C?Ce("ui.unlock"):Ce("ui.lock");b.setAttribute("aria-label",`${F} ${A}`),b.title=F,b.innerHTML=C?h:m}}function vs(c){Ht||(Ht=new Set(Yi(Nn))),Ht.has(c)?Ht.delete(c):Ht.add(c),Es(),tl(),Ao(),ye?.refresh(),Eo()}function _p(c){if(!c||!hn.size)return!1;for(let d of An.get(c)||[])if(hn.has(d.userData.bpPart))return!0;return!1}function Gr(c){if(Jd(q,c,ce))return!0;let d=q.elements?.[c];return!!(d?.id&&_p(d.id))}function nl(){let c={};for(let[b,A]of lt)c[b]=Number(Number(A).toFixed(3));let d={};for(let[b,A]of _e)d[b]=Number(Number(A).toFixed(3));return{v:2,opacity:c,groupSlider:d,detached:[...ee],locks:Ht?[...Ht]:null,ifcHidden:Ye?Ye.hiddenIds():[]}}function ol(){rn&&clearTimeout(rn),rn=0,!(!Zt||Rn||!we)&&Zd(Bn,Zt,nl())}function Eo(){!Zt||Rn||(rn&&clearTimeout(rn),rn=setTimeout(ol,300))}function Rp(){if(Kt){Rn=!0;try{for(let c of Ne.keys()){if(Ke(c))continue;let d=Kt.opacity[c];d!=null&&Yo(c,d,{force:!0,skipUi:!0,skipClip:!0})}for(let c of Kt.detached)ee.add(c);for(let[c,d]of Object.entries(Kt.groupSlider))_e.set(c,d)}finally{Rn=!1}}}function kp(){if(Kt){Rn=!0;try{Ye&&Kt.ifcHidden.length&&Ye.restore(Kt.ifcHidden.filter(c=>q.elements?.[c]))}finally{Rn=!1}Ao(),ye?.refresh()}}function rl(){rn&&clearTimeout(rn),rn=0,Yd(Bn,Zt),Rn=!0;try{ee.clear(),_e.clear(),Ht=new Set(Yi(Nn)),Es();let c=new Set([...Ne.keys(),...Gt.keys()]);It&&c.add(dn);for(let d of c)Yo(d,Ke(d)?Vo(d):1,{force:!0,skipUi:!0,skipClip:!0}),tn.set(d,1);Ye?.showAll()}finally{Rn=!1}Bt(),ws(),Ao(),ye?.refresh()}function il(){for(let[c,d]of lt)if(c!==dn&&!(Gt.has(c)&&(d<=1e-4||Gt.get(c)?.state!=="loaded"))&&Pf(d))return!0;return!1}function sl(){for(let[c,d]of Ne){let E=lt.get(c)??1;un(d,E,{edgeMode:me})}}function Pp(c=g){return c.copy(z.target).sub(w.position).normalize()}function al(c){let d=Math.hypot(c.x,c.z),E=(Math.atan2(c.x,c.z)*180/Math.PI+360)%360,b=Math.atan2(c.y,d)*180/Math.PI,A=Math.abs(b).toFixed(0),C=b>=0?"\u2191":"\u2193";return`${E.toFixed(0)}\xB0 / ${A}\xB0${C}`}function Jo(){return he.some(c=>!c.locked)}function er(){return he.filter(c=>c.locked)}function vo(){Jo()||!(er().length===0||I)||he.push({id:rs++,normal:new P(0,0,1),t:0,locked:!1,label:Ce("ui.cut")})}function Cp(c){let d=document.getElementById("cuts");if(!d)return;let E=d.querySelector(`[data-cut-id="${c.id}"]`);if(!E){to();return}let b=E.querySelector(".cut-label");if(b&&(b.textContent=c.locked?c.label:Ce("ui.cut")),c.locked&&!E.querySelector(".cut-remove")){let A=document.createElement("button");A.type="button",A.className="cut-remove",A.setAttribute("aria-label",Ce("ui.removeSection")),A.textContent="\xD7",A.addEventListener("click",()=>Ts(c.id)),E.append(A)}}function cl(c){c.locked||(Pp(c.normal),c.locked=!0,c.label=al(c.normal),I=!1,tr(),Cp(c))}function jr(){er().length!==0&&(Jo()||(I=!0,!le&&(vo(),to())))}function Dp(){I&&(Jo()||er().length!==0&&(vo(),to()))}function Ms(c,d){let E=he.find(b=>b.id===c);if(E){if(E.locked||cl(E),E.t=Math.min(1,Math.max(0,Number(d))),E.anchor=null,le){fl();return}tr()}}function Ts(c){let d=he.findIndex(E=>E.id===c);d<0||(he.splice(d,1),er().length===0?(I=!1,Jo()||vo()):I&&!Jo()&&vo(),tr(),to(),j?.refreshPartialHeight())}function ll(c){if(Bt(),B.isEmpty())return{near:-1,far:1};let d=B.min,E=B.max,b=1/0,A=-1/0;for(let J=0;J<2;J++)for(let re=0;re<2;re++)for(let Re=0;Re<2;Re++){y.set(J?E.x:d.x,re?E.y:d.y,Re?E.z:d.z);let qe=y.dot(c);qe<b&&(b=qe),qe>A&&(A=qe)}let F=Math.max(A-b,1e-6)*.02;return{near:b-F,far:A+F}}function ul(c){if(c.anchor)return new lr().setFromNormalAndCoplanarPoint(c.normal,c.anchor);let{near:d,far:E}=ll(c.normal),b=d+(E-d)*c.t;return v.copy(c.normal).multiplyScalar(b),new lr().setFromNormalAndCoplanarPoint(c.normal,v)}function fl(){let c=kn();return we&&(we.traverse(d=>{if(!d.isMesh||!d.material||Dt(d)||Xi(d))return;let E=Array.isArray(d.material)?d.material:[d.material];for(let b of E){if(!b)continue;let A=b.clippingPlanes?b.clippingPlanes.length:0;b.clippingPlanes=c,b.clipIntersection=!1,A!==c.length&&(b.needsUpdate=!0)}}),$a(we,c)),c}function tr(){let c=fl();we&&(Zi(Ne,c),me!==fo?eo():$a(we,c))}function kn(){return he.filter(c=>c.locked).map(c=>ul(c))}function to(){let c=document.getElementById("cuts");if(c){c.replaceChildren();for(let d of he){let E=document.createElement("div");E.className="cut-row",E.dataset.cutId=String(d.id);let b=document.createElement("span");b.className="cut-label",b.textContent=d.locked?d.label:Ce("ui.cut");let A=()=>{le&&(le=!1,tr(),Dp())},C=vr({min:0,max:1,step:.001,value:d.t,ariaLabel:d.locked?`Section ${d.label}`:"Section cut",onScrubStart:()=>{le=!0,d.locked||cl(d)},onScrubEnd:A,onInput:F=>Ms(d.id,F),onChange:F=>{Ms(d.id,F),A()}});if(E.append(b,C.el),d.locked){let F=document.createElement("button");F.type="button",F.className="cut-remove",F.setAttribute("aria-label",Ce("ui.removeSection")),F.textContent="\xD7",F.addEventListener("click",()=>Ts(d.id)),E.append(F)}c.append(E)}j?.refreshPartialHeight()}}function Ip(){let c=Math.max(1,t.clientWidth),d=Math.max(1,t.clientHeight);if(!j)return{zoom:1,offX:0,offY:0,w:c,h:d};let{bottom:E,right:b}=ie?.active?ie.getSafeInsets():j.getSafeInsets();if(E<=0&&b<=0)return{zoom:1,offX:0,offY:0,w:c,h:d};let A=Math.max(1,c-b),C=Math.max(1,d-E),F=Math.min(A/c,C/d),J=b/2,re=E/2;return{zoom:F,offX:J,offY:re,w:c,h:d}}function dl(c,d){gn(()=>{Xt=!0,Math.abs(N)>.05||Math.abs(G)>.05||Math.abs(ne-1)>.001?(w.zoom=on*ne,w.setViewOffset(c,d,N,G,c,d)):(w.clearViewOffset(),w.zoom=on,ne=1,N=0,G=0),w.updateProjectionMatrix(),Xt=!1})}function Ss(c=!0){let{zoom:d,offX:E,offY:b,w:A,h:C}=Ip();if(fe=d,$=E,de=b,!c){ne=d,N=E,G=b,be=0,dl(A,C);return}pt=ne,Te=N,Ve=G,be=performance.now()}function Lp(c){if(!be)return;let d=Math.min(1,(c-be)/a),E=1-(1-d)**3;ne=pt+(fe-pt)*E,N=Te+($-Te)*E,G=Ve+(de-Ve)*E;let b=Math.max(1,t.clientWidth),A=Math.max(1,t.clientHeight);dl(b,A),d>=1&&(be=0)}function qr(){let c=Math.max(1,t.clientWidth),d=Math.max(1,t.clientHeight);Qe.setSize(c,d,!1),mt==="perspective"?Fr():dp(),Ss(!1);let E=$c();Mf(we,E.x,E.y)}function no(){if(!zn)return;zn.hidden=!we;let c=!!Ue?.active;zn.textContent=Ce("ui.walk"),zn.classList.toggle("is-active",c),zn.setAttribute("aria-pressed",c?"true":"false")}function As(){let c=document.getElementById("locale");if(c){c.replaceChildren();for(let[d,E]of[["cs","CS"],["en","EN"]]){let b=document.createElement("button");b.type="button",b.dataset.locale=d,b.textContent=E,d===hi()&&b.classList.add("is-active"),b.addEventListener("click",()=>{_u(d)}),c.append(b)}}}function Hp(){Ks(document),H&&!O&&(H.textContent=Ce("ui.ar")),vt&&(vt.textContent=u()),no(),Mo(),To(),M.relocalize();try{Xc(),Zc(),qc(),Fc(),ys(),ws(),to(),As(),wl()}catch(c){console.error("relocalizeUi",c);try{As()}catch{}}j?.refreshPartialHeight()}function Op(){H&&(H.hidden=!1,O||(H.textContent=Ce("ui.ar")))}function Np(){vt&&(vt.hidden=!1,vt.textContent=u())}function Mo(){se&&(se.hidden=!1,se.disabled=!T||Ee,se.textContent=Ce("ui.drawing"))}function To(){if(!yt)return;let c=!!T;yt.hidden=!c,yt.disabled=!c,yt.setAttribute("aria-pressed",Lt?"true":"false"),yt.classList.toggle("is-active",c&&Lt),yt.textContent=Ce("ui.labels")}function Bp(){try{let c=new URLSearchParams(window.location.search).get("m");if(c&&c.trim())return c.trim()}catch{}return"model"}function zp(){let d=1,E=1.35;for(let b=0;b<6;b+=1){M.update();let A=M.glyphBoundsNdc();if(!A)return;let C=Math.max(-1+.04-A.minX,A.maxX-(1-.04),-1+.04-A.minY,A.maxY-(1-.04),0);if(C<.012||d>=E-.01)return;let F=Math.min(E/d,Math.max(1.05,1+C*1.6));d*=F,w.isOrthographicCamera?(tt.left*=F,tt.right*=F,tt.top*=F,tt.bottom*=F,tt.updateProjectionMatrix()):(g.copy(w.position).sub(z.target).multiplyScalar(F),w.position.copy(z.target).add(g),sn())}}function pl(){be=0,ne=1,N=0,G=0,fe=1,$=0,de=0,w.clearViewOffset(),w.zoom=on,w.updateProjectionMatrix()}async function hl(){if(Ee||!we||!T)return null;Ee=!0,Mo(),Lr=!0;let c=T,d=me,E=ut.background,b=Qe.getPixelRatio(),A=t.style.width,C=t.style.height,F=j?.getDetent?.()??null,J=kt?.isActive()??!1,re=M.isVisible();try{J&&kt?.setActive(!1),M.setVisible(!0),j?.setDetent("closed"),t.style.width=`${2400}px`,t.style.height=`${1697}px`,Qe.setPixelRatio(1),qr(),pl(),me=yr,eo(),ut.background=new at(16777215),M.setInk("plate"),Zo(c),pl(),zp(),M.update(),ve.render(ut,w,we,il,{quality:"high"});let{png:Re,pdf:qe}=await fd(t),st=`${Bp()}_${String(c.id||"scene")}`;return{png:Re,pdf:qe,stem:st}}finally{t.style.width=A,t.style.height=C,Qe.setPixelRatio(b),me=d,ut.background=E,M.setInk("viewer"),M.setVisible(re),F&&j?.setDetent(F),qr(),eo(),c&&Zo(c),J&&kt?.setActive(!0),Lr=!1,Ee=!1,Mo(),To(),requestAnimationFrame(Kr)}}function ml(){if(!we)return null;we.updateWorldMatrix(!0,!0);let c=er().map(A=>ul(A)),d=new je;if(d.name="ARContent",we.traverse(A=>{if(!A.isMesh||!A.visible||Dt(A))return;let C=Zf(A,c);C&&d.add(C)}),!d.children.length)return null;d.updateMatrixWorld(!0);let E=Ba(d),b=new je;return b.name="ARExport",b.add(d),of(d,E),b.userData.arPlacement=E,b}async function gl(){if(O||!we)return;O=!0;let c=H?.textContent||"AR";H&&(H.disabled=!0,H.textContent="\u2026");try{let d=ml();if(!d)throw new Error("Nothing visible to export. Show at least one part.");let{USDZExporter:E}=await import("./chunks/USDZExporter-6HWXBP27.js"),A=await new E().parseAsync(d,{quickLookCompatible:!0,includeAnchoringProperties:!0,ar:{anchoring:{type:"plane"},planeAnchoring:{alignment:"horizontal"}}}),C=new Blob([A],{type:"model/vnd.usdz+zip"}),F=URL.createObjectURL(C),J=document.createElement("a");J.rel="ar",J.href=F,J.download="view.usdz";let re=document.createElement("img");re.alt="AR",J.appendChild(re),document.body.appendChild(J),J.click(),J.remove(),setTimeout(()=>URL.revokeObjectURL(F),6e4)}catch(d){El(String(d?.message||d))}finally{O=!1,H&&(H.disabled=!1,H.textContent=c)}}function nr(c){let d=c;for(;d;){let E=d.userData?.bpElementKey||Ct(d.name||"").element;if(E){for(let b of Object.values(q.elements))if(b.id===E)return b}d=d.parent}return null}function yl(c){return c?An.get(c)||[]:[]}function Pt(c){if(!c)return[];let d=yl(c.id);if(d.length)return d;let E=[];for(let b of Xn(q,c.globalId)){let A=q.elements[b];A&&A!==c&&E.push(...yl(A.id))}return E}function So(c){let d=new Ze,E=new P;for(let b of c){let A=b.geometry;if(!A)continue;A.boundingBox||A.computeBoundingBox();let C=A.boundingBox;if(C){b.updateWorldMatrix(!0,!1);for(let F of[C.min.x,C.max.x])for(let J of[C.min.y,C.max.y])for(let re of[C.min.z,C.max.z])E.set(F,J,re).applyMatrix4(b.matrixWorld),d.expandByPoint(E)}}return d}function Fp(c){let d=Pt(q.elements[c]);d.length&&_s(d),Be=!0}function Vp(c){let d=q.elements[c],E=Pt(d);if(!E.length)return;let b=So(E);b.isEmpty()||(Wc(xp(b)),_s(E),Be=!0)}function _s(c){mn&&bl(),c=[...c,...ze.displayMeshesForMeshes(c)];let d=[];for(let E of c){if(!E.isMesh||!E.material)continue;let b=Array.isArray(E.material)?E.material:[E.material],A=b.map(C=>{let F=C.clone();return F.emissive?(F.emissive.setHex(16756768),F.emissiveIntensity=0):F.color&&(F.userData.bpPulseBase=F.color.getHex()),d.push(F),F});E.userData.bpPulseMaterial=b,E.material=A.length===1?A[0]:A}mn={meshes:c,clones:d,t0:performance.now()}}function bl(){if(mn){for(let c of mn.meshes){let d=c.userData.bpPulseMaterial;d&&(c.material=d.length===1?d[0]:d),delete c.userData.bpPulseMaterial}for(let c of mn.clones)c.dispose?.();mn=null}}function Up(c){if(!mn)return;let d=(c-mn.t0)/900;if(d>=1){bl(),Be=!0;return}let E=Math.sin(Math.min(d,1)*Math.PI);for(let b of mn.clones)b.emissive?b.emissiveIntensity=.85*E:b.color&&b.userData.bpPulseBase!=null&&b.color.setHex(b.userData.bpPulseBase).offsetHSL(.08,.2,.18*E);Be=!0}function Ao(){let c=new Set;for(let d of Object.values(q.elements))d.id&&Fe.isHidden(d.globalId)&&(Gr(d.globalId)||c.add(d.id));for(let[d,E]of An){let b=c.has(d);for(let A of E){A.userData.bpIfcHidden=b;for(let C of A.children||[])(C?.userData?.isEdgeOverlay||C?.userData?.isSectionCap)&&(C.visible=!b)}}for(let d of Ae.bindings)for(let E of d.hosts||[d.host]){let b=Ct(E?.name||"").element,A=!!(b&&c.has(b));E&&(E.userData.bpIfcHidden=A)}for(let[d,E]of Ne)un(E,lt.get(d)??1,{edgeMode:me});Be=!0,ds+=1,Eo()}function Wp(c){if(Q()||ie?.blocksTaps())return;let d=w;if(!d||!we)return;let E=t.getBoundingClientRect(),b=E.width||t.clientWidth||1,A=E.height||t.clientHeight||1;$e.x=(c.clientX-E.left)/b*2-1,$e.y=-((c.clientY-E.top)/A)*2+1,Oe.setFromCamera($e,d);let C=Oe.intersectObject(we,!0).filter(Ie=>Wn(Ie.object)&&qs(Ie)),F=we;for(;F.parent;)F=F.parent;let J={raycaster:Oe,now:performance.now(),camera:d,root:F,tap:{x:c.clientX-E.left,y:c.clientY-E.top},size:{w:b,h:A}},re=Ae.taps.resolve(C,J,Ie=>Wn(Ie.object));if(re&&(re.kind==="direct"||re.kind==="extended")&&re.hit?.object){let Ie=re.hit.object,Xe=Ie.userData?.bpPart||Ct(Ie.name||"").part;Me.inspect(nr(Ie),{partName:Xe});return}let Re=C[0];if(!Re)return;let qe=nr(Re.object),st=Re.object.userData?.bpPart||Ct(Re.object.name||"").part;Me.inspect(qe,{partName:st})}yo=c=>c&&rt?rt.device(c.globalId):void 0;function Gp(c,d){let b=(Array.isArray(c.material)?c.material:[c.material]).map(A=>{if(!A)return A;if(A.userData.bpOwned)return d(A);let C=A.clone();return C.userData.bpOwned=!0,d(C)});c.material=b.length===1?b[0]:b}function $r(c,d){let E="restore"in d&&d.restore,b=!E&&!!d.on;Uo.set(c.globalId,b),E?Cr.delete(c.globalId):Cr.set(c.globalId,d);let A=E?1:Math.min(Math.max(d.level??1,0),1),C=new at(E?0:d.color);b&&C.lerp(new at($s),.35*(1-A));for(let F of Pt(c))Gp(F,J=>(J.color&&(J.userData.bpLightBase==null&&(J.userData.bpLightBase=J.color.getHex()),E?J.color.setHex(J.userData.bpLightBase):J.color.copy(C)),J.emissive&&(b?(J.emissive.copy(C),J.emissiveIntensity=.3+.35*A):(J.emissive.setHex(0),J.emissiveIntensity=0)),J));ze.setLightLook(c,E?null:{on:b,color:C.clone(),level:A}),Be=!0}function xl(c){let d=!Uo.get(c.globalId);$r(c,d?f:p)}function jp(){for(let[c,d]of[...Cr]){let E=q.elements[c];E&&$r(E,d)}}function Rs(c){c?.ok||(console.warn("Home command failed",c),qt=`${Ce("home.failed")}${c?.status?` (${c.status})`:""}${c?.error?`: ${c.error}`:""}`,or(),window.setTimeout(()=>{qt="",or()},4e3))}function qp(c){if(Zp(c),yo(c)?.deviceType!=="ColorTemperatureLight"){xl(c);return}rt.command(c.globalId,{type:"toggle"}).then(Rs)}function $p(c,d){let E=Pt(c);if(!d?.point||!E.length)return{dy:1,side:-1};let A=So(E).getCenter(new P),C=new P().setFromMatrixColumn(w.matrixWorld,0),F=d.point.clone().sub(A);return{dy:F.y,side:F.dot(C)}}function Kp(c){let d=Se.get(c);return d||(d=Object.values(q.elements).filter(E=>E.type===c),Se.set(c,d)),d}function Xp(c,d){let E=d?.camera||w,b=new P().setFromMatrixColumn(E.matrixWorld,0),A=[];for(let C of Kp(c)){if(Fe.isHidden(C.globalId))continue;let F=Pt(C).filter(Ie=>{if(!Wn(Ie))return!1;for(let Xe=Ie;Xe;Xe=Xe.parent)if(!Xe.visible)return!1;return!0});if(c==="IfcWindow"){let Ie=new Set(Yn.operableMeshes(C.id,Pt(C)));for(let Xe=F.length-1;Xe>=0;Xe--)Ie.has(F[Xe])||F.splice(Xe,1)}if(!F.length)continue;let J=So(F);if(J.isEmpty())continue;let re=new Set(F),Re=Ie=>{for(let Xe=Ie;Xe;Xe=Xe.parent)if(re.has(Xe))return!0;return nr(Ie)===C},qe=F[0],st=c==="IfcSwitchingDevice"?yu(J,pi(C),b).map(Ie=>Ie.center):[J.getCenter(new P)];for(let Ie of st)A.push({element:C,center:Ie,group:C.globalId,hit:{object:qe,point:Ie},owns:Re})}return A}function ks(c,d,E=!0){let b=Pt(c);if(!b.length)return;let A=So(b),C=A.getCenter(new P),F=A.getSize(new P),J=d.position==="down"?-1:1;C.y+=J*F.y/4;let re=pi(c);if(re.length>1){let Re=new P().setFromMatrixColumn(w.matrixWorld,0);if(Re.y=0,Re.lengthSq()>1e-9){Re.normalize();let qe=d.rocker===re[0]?-1:1;C.addScaledVector(Re,qe*Math.max(F.x,F.z)/4)}}ze.press(c,d)&&(Be=!0),De.showFeedback({worldPos:C,kind:"switch",direction:d.position,haptic:E})}function Zp(c){let d=Pt(c);d.length&&De.showFeedback({worldPos:So(d).getCenter(new P),kind:"light"})}function Yp(c,d){if(!c?.host||d.from===d.to)return;let E=new Ze().setFromObject(c.host);if(E.isEmpty())return;let b=E.getCenter(new P),A=d.to>d.from;if(c.sections||c.joints){De.showFeedback({worldPos:b,kind:"lift",direction:A?"up":"down"});return}if(c.panels){let re=c.pivot.parent;if(!re)return;re.updateWorldMatrix(!0,!1),c.panels.forEach((Re,qe)=>{let st=new Ze().setFromObject(Re.pivot);if(st.isEmpty())return;let Ie=Re.slideLocal.clone().transformDirection(re.matrixWorld);A||Ie.negate();let Xe=st.getCenter(new P);De.showFeedback({worldPos:Xe,kind:"slide",worldDir:Ie,haptic:qe===0})});return}if(c.slideLocal){let re=c.pivot.parent;if(!re)return;re.updateWorldMatrix(!0,!1);let Re=c.slideLocal.clone().transformDirection(re.matrixWorld);A||Re.negate(),De.showFeedback({worldPos:b,kind:"slide",worldDir:Re});return}let C=c.pivot.getWorldPosition(new P),F=zi(d.to,c.sign)-zi(d.from,c.sign),J=hd(b.toArray(),C.toArray(),F);De.showFeedback({worldPos:b,kind:"hinge",hinge:C,to:J})}function Qp(c,d){let E=Pt(c),b=Yn.operableMeshes(c.id,E),A=b[0];if(!A?.parent)return;let C=Yn.slideOf(c.id),F;C?(F=new P(C[0],C[1],C[2]).normalize(),d||F.negate()):(A.parent.updateWorldMatrix(!0,!1),F=new P(d?1:-1,0,0).transformDirection(A.parent.matrixWorld)),De.showFeedback({worldPos:So(b).getCenter(new P),kind:"slide",worldDir:F})}function Jp(c,d){return c?Yn.acceptsHit(c.id,Pt(c),d):!1}function Ps(c,d){if(ks(c,d),Cs(c),Dr.set(c.globalId,performance.now()),sp&&Nr){Nr.tap(c.globalId,d.rocker,d.position);return}cs||(cs=[]),cs.push({element:c,target:{...d,kind:"short"}})}function $0(c,d){Ps(c,d)}function eh(c,d){let E=Tu(c,$p(c,d));if(ht){Ps(c,E);return}ks(c,E),Cs(c)}function th(c){if(!ht||Nr)return null;let d=pi(c),E=[];return d.forEach((b,A)=>{for(let C of["up","down"]){let F=Ce(C==="up"?"home.up":"home.down");E.push({id:`switch-${b}-${C}`,labelKey:C==="up"?"home.up":"home.down",label:d.length>1?`${A+1} ${F}`:F,run:()=>Ps(c,{rocker:b,position:C,kind:"short"})})}}),E}function nh(c){let d=yo(c);if(d?.deviceType!=="WindowCovering")return;let E=d.state?.windowCovering?.targetPositionLiftPercent100ths,b=E!=null&&E<5e3;rt.command(c.globalId,{type:b?"coverClose":"coverOpen"}).then(Rs)}function oh(c){return yo(c)?.deviceType!=="WindowCovering"?null:[["coverOpen","ui.open"],["coverClose","ui.close"],["coverStop","home.stop"]].map(([E,b])=>({id:E,labelKey:b,run:()=>rt.command(c.globalId,{type:E}).then(Rs)}))}function Cs(c){if(!ze.placedFor(c)?.holder.visible){for(let d of Pt(c)){if(d.userData.bpPressing)continue;d.userData.bpPressing=!0;let E=d.position.y;d.position.y=E-.004,window.setTimeout(()=>{d.position.y=E,d.userData.bpPressing=!1,Be=!0},160)}Be=!0}}function rh(c){let d=!Br.get(c.globalId);Yn.slide(c.id,Pt(c),d,performance.now())&&(Qp(c,d),Br.set(c.globalId,d),Be=!0)}function ih(c){if(!c)return[];let d={now:performance.now()},E=b=>Wn(b.object);for(let b of Pt(c)){let C=Ae.taps.resolve([{object:b}],d,E)?.claim?.actions;if(Array.isArray(C)&&C.length)return C.slice()}return[]}function sh(c){let d=q.elements[c.globalId];if(!d||c.deviceType!=="ColorTemperatureLight")return;let E=Nr?.deliveryBook;E&&!E.canApplyRemote(c.globalId)||$r(d,Mu(c))}function ah(){for(let c of[...Uo.keys()]){let d=q.elements[c];d&&$r(d,{restore:!0})}}function or(){if(!Y)return;let c=rt?rt.status():"off",d=c==="live"?rt.simulation()?"home.statusLive":"home.statusLiveNoSim":c==="connecting"?"home.statusConnecting":c==="unreachable"?"home.statusUnreachable":"home.statusOff";Y.textContent=qt||Ce(d),Y.dataset.status=c,Y.title=c==="off"?"":it.baseUrl,c==="live"&&jo?.kick?.()}function wl(){if(!ht)return;let c=document.getElementById("section-home");if(!c){let b=document.getElementById("section-locale");if(!b?.parentNode)return;c=document.createElement("section"),c.className="sheet-section",c.id="section-home",b.parentNode.insertBefore(c,b)}c.replaceChildren();let d=document.createElement("h2");d.className="sheet-title",d.textContent=Ce("home.title");let E=document.createElement("div");E.className="seg",E.id="home-mode",E.setAttribute("role","group"),E.setAttribute("aria-label",Ce("home.title"));for(let[b,A]of[["live","home.live"],["off","home.off"]]){let C=document.createElement("button");C.type="button",C.dataset.homeMode=b,C.textContent=Ce(A),b===R&&C.classList.add("is-active"),C.addEventListener("click",()=>ch(b)),E.append(C)}Y=document.createElement("p"),Y.className="home-status",Y.setAttribute("aria-live","polite"),Y.style.cssText="margin:0.5rem 0 0;font-size:0.76rem;line-height:1.35;color:var(--fg-secondary)",c.append(d,E,Y),or()}function ch(c){R=c,Eu(typeof localStorage<"u"?localStorage:null,c),document.querySelectorAll("#home-mode button").forEach(d=>{d.classList.toggle("is-active",d.dataset.homeMode===c)}),rt&&(c==="live"?(jo?.resume?jo.resume():jo?.kick?.(),rt.start()):(jo?.stop?.(),rt.stop(),ah()),or())}is=()=>{bo=!1};function lh(){let c=w.view;return[w.position.x,w.position.y,w.position.z,w.quaternion.x,w.quaternion.y,w.quaternion.z,w.quaternion.w,w.zoom,w.near,w.far,w.fov||0,w.left,w.right,w.top,w.bottom,z.target.x,z.target.y,z.target.z,t.width,t.height,c&&c.enabled?1:0,c?c.offsetX:0,c?c.offsetY:0,c?c.fullWidth:0,c?c.fullHeight:0,mt==="ortho"?1:0]}function uh(){let c=lh(),d=k,E=!d||d.length!==c.length;if(!E&&d){for(let b=0;b<c.length;b++)if(c[b]!==d[b]){E=!0;break}}return E&&(k=c),E}function fh(){let c=[$t,me,hi(),Lt?"1":"0",String(Go),`edit${ie?ie.revision():0}`,`lazy${es}`],d=ut?.background;d&&d.isColor&&c.push(d.getHexString());for(let[b,A]of lt)c.push(b,Number(A).toFixed(3));for(let b of he)c.push(String(b.id),b.locked?"1":"0",Number(b.t).toFixed(4));let E=Fe.hiddenIds();return c.push(E.length?E.slice().sort().join(","):"-"),c.push(`x${ds}`),c.join("|")}function Kr(){if(Lr)return;let c=performance.now();if(Ae.step(c)&&(Be=!0,dt?.stage.markDirty()),Yn.step(c)&&(Be=!0,dt?.stage.markDirty()),Up(c),ze.step(c)&&(Be=!0,dt?.stage.markDirty()),wp(c),Lp(c),Ue?.active){let qe=performance.now();Ue.update(c)&&(Be=!0),ps=performance.now()-qe}z.update(),we&&sn(),as||(Hr.copy(w.position),Or.copy(z.target),as=!0);let d=w.position.distanceToSquared(Hr)>1e-8||z.target.distanceToSquared(Or)>1e-8;Hr.copy(w.position),Or.copy(z.target);let E=fh(),b=E!==pe;b&&Ue?.markColliderStale(),b&&dt?.stage.markDirty();let A=uh();if(b&&(Et=!0),On=!bo&&!d&&!b&&!le&&!be&&!Et?"high":"fast",!Be&&!b&&!A&&!(On!==fs)&&!Et){requestAnimationFrame(Kr);return}Be=!1,pe=E,fs=On,b||(Et=!1),kt?.update(),M.update();let J=performance.now(),re=ve.render(ut,w,we,il,{quality:On,batchKey:E,deferPrime:b||le});us&&!re&&sl(),us=re,ie?.renderOverlay(Qe,w);let Re=performance.now();ae.frames+=1,ae.renderMs+=Re-J,ae.walkMs+=Ue?.active?ps:0,ae.totalMs+=Re-c,requestAnimationFrame(Kr)}j=uf(c=>{Wt=c,Go=c?1842206:15263981,ut&&(ut.background=new at(Go)),document.documentElement.style.colorScheme=c?"dark":"light",Ne.size&&Wr()}),Qe=new fu({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:!0,logarithmicDepthBuffer:!0}),Qe.setPixelRatio(cp()),Qe.outputColorSpace=zt,Qe.toneMapping=ei,Qe.toneMappingExposure=1.05,Qe.localClippingEnabled=!0,ve=Df(Qe),ut=new Yt,ut.background=new at(Go),qo=1,Qn=new je,Qn.name="VerticalExaggeration",ut.add(Qn),s=30,i=120,r=75,l=125,mt="perspective",Pe=r,Sn=r,on=1,Xt=!1,_n=new ui(45,1,.01,1e6),tt=new Co(-1,1,1,-1,.01,1e6),w=_n,z=new bi(w,t),z.enableDamping=!1,z.screenSpacePanning=!0,Q=()=>!1,ie=null,oe=null,Ae=ld({canvas:t,getCamera:()=>w,getRoot:()=>we,records:ge,isBlocked:()=>Q()||!!ie?.blocksTaps(),onLongPress:c=>xe(c),onToggle:(c,d)=>Yp(c,d),onHoldStart:c=>oe?.onHoldStart?.(c)||!1,onHoldEnd:c=>oe?.onHoldEnd?.(c)}),De=md({canvas:t,getCamera:()=>w}),window.blueprintsFeedback=De,ze=gd({baseUrl:n.fixtureModelsUrl||"",elements:()=>Object.values(q.elements||{}),meshesForElement:c=>Pt(c),onChange:()=>{we&&(ze.sync($t,kn()),eo(),Zi(Ne,kn()),Be=!0,dt?.stage.markDirty())}}),Uo=new Map,Br=new Map,Yn=op(zr),f={on:!0,level:1,color:vu(3e3)},p={on:!1,level:1,color:$s},Cr=new Map,rt=null,dd(Ae.taps,{elementOf:c=>nr(c),isOn:c=>!!Uo.get(c.globalId),isOpen:c=>{let d=yo(c);if(d?.deviceType==="WindowCovering"){let E=d.state?.windowCovering?.targetPositionLiftPercent100ths;return E!=null&&E<5e3}return!!Br.get(c.globalId)},isLive:c=>!!yo(c),onLight:c=>qp(c),onSwitch:(c,d)=>eh(c,d),switchActions:c=>th(c),onCover:c=>nh(c),coverActions:c=>oh(c),onWindow:c=>rh(c),windowAccepts:(c,d)=>Jp(c,d?.object),targetsFor:(c,d)=>Xp(c,d)}),M=tf({scene:ut,getCamera:()=>w,getCanvas:()=>t,getLocale:hi,getVisibleWidthM:()=>{if(!w.isOrthographicCamera)return null;let c=Math.max(w.zoom,1e-6);return(w.right-w.left)/c},getTarget:()=>z.target,getExaggeration:()=>qo}),ot=null,U=null,S=new ru(16777215,.45),ut.add(S),pn=new ao(16777215,1.15),pn.position.set(.6,1,.4),ut.add(pn),et=new ao(16777215,.4),et.position.set(-.5,.2,-.6),ut.add(et),ls=new uu(Qe),ut.environment=ls.fromScene(new xi,.04).texture,ls.dispose(),dt=null,window.blueprintsRealistic={report:()=>dt?dt.report(Ne):null,renderer:Qe,lights:()=>Object.values(q.elements).filter(c=>{let d=c?Pt(c):[];return d.length>0&&d.every(E=>E.userData.bpPart==="light")}).map(c=>({globalId:c.globalId,name:c.name})),toggleLight:c=>{let d=q.elements[c];d&&xl(d)},get controller(){return dt}},we=null,Ue=null,Wo=null,Hd({canvas:t,controls:z,getCamera:()=>w,getRoot:()=>we,isBlocked:()=>Q()||z.enabled===!1}),B=new Ze,nn=new P,D=new P,g=new P,v=new P,y=new P,he=[],rs=1,I=!1,Zn=!1,le=!1,os={before:0,after:0},_c=new In,_c.parse(e,"",c=>{we=c.scene,os=Fa(we,{isPrimitive:Va(c),keepSeparate:fp}),Qn.add(we),Ae.bind(we),we.traverse(Dc),bs(),Xc(),Zc(),Rp(),ws(),As();let d=Ep(V);d&&(x=`scene:${String(d.id).trim()}`),qc(),Fc(),ys(),vo(),to(),Wr(),ze.install();for(let E of Ji)Ic(E);kp(),L=!0,d?Zo(d):yp(),xs(),j?.refreshPartialHeight(),Op(),Np(),no(),Mo(),To(),ie?.showButton(ie.hasFixtures())},c=>{El(String(c?.message||c))});function El(c){let d=document.getElementById("err");d&&(d.style.display="block",d.textContent=c)}return Fn=null,Fr(),ts=0,h='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1zm2 0h6V7a3 3 0 0 0-6 0v3z"/></svg>',m='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M8 11V7a4 4 0 0 1 7.75-1.4"/><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',ye=null,Ye=null,ds=0,rn=0,Rn=!1,W=0,ue=!1,L=!1,typeof window<"u"&&window.addEventListener("pagehide",()=>{rn&&ol(),Xo()}),x="iso",T=null,Lr=!1,bo=!1,Hr=new P,Or=new P,as=!1,t.addEventListener("pointerdown",()=>{bo=!0},{capture:!0}),window.addEventListener("pointerup",is,{capture:!0}),window.addEventListener("pointercancel",is,{capture:!0}),z.addEventListener("start",()=>{jc(),bo=!0}),z.addEventListener("change",()=>{hp()}),z.addEventListener("end",()=>{bo=!1,!Zn&&(jr(),Xo())}),ne=1,N=0,G=0,fe=1,$=0,de=0,pt=1,Te=0,Ve=0,be=0,a=280,qr(),window.addEventListener("resize",qr),j?.onDetentChange(()=>{Ss(!0)}),H=document.getElementById("ar"),vt=document.getElementById("measure"),zn=document.getElementById("walk"),O=!1,u=()=>Ce("ui.measure"),mi(()=>Hp()),se=document.getElementById("drawing"),yt=document.getElementById("labels"),Lt=!0,Ee=!1,window.blueprintCaptureDrawing=async()=>{let c=await hl();return c?{png:c.png,pdf:c.pdf,stem:c.stem}:null},window.blueprintSetView=(c={})=>{if(!we||!c)return!1;let d=c.projection==="ortho"?"ortho":"perspective",E=Number.isFinite(Number(c.hFovDeg))?Number(c.hFovDeg):Pe;return d==="perspective"&&mt==="ortho"&&Ko(E),d==="perspective"&&Vr(E,{reframe:!1}),gn(()=>{Xt=!0;let b=new P(0,1,0);if(Array.isArray(c.up)&&c.up.length>=3&&(b.set(Number(c.up[0])||0,Number(c.up[1])||0,Number(c.up[2])||0),b.lengthSq()>1e-12?b.normalize():b.set(0,1,0)),_n.up.copy(b),tt.up.copy(b),w.up.copy(b),Array.isArray(c.target)&&z.target.set(Number(c.target[0])||0,Number(c.target[1])||0,Number(c.target[2])||0),Array.isArray(c.position)&&w.position.set(Number(c.position[0])||0,Number(c.position[1])||0,Number(c.position[2])||0),w.lookAt(z.target),d==="ortho"){let A=w.position.distanceTo(z.target),C=xo(E,Vn());Lc(A,C),on=1,mt!=="ortho"&&(hs(tt),mt="ortho"),$o(),Jn()}Bt(),sn(),z.update(),Xt=!1}),Be=!0,!0},yt&&yt.addEventListener("click",()=>{Lt=!Lt,M.setVisible(Lt),To()}),se&&se.addEventListener("click",()=>{(async()=>{let c=await hl();c&&(ac(c.png,`${c.stem}.png`),ac(c.pdf,`${c.stem}.pdf`))})()}),kt=null,ns=Promise.resolve(),ut&&(ns=Ar("measure",()=>import("./chunks/measure-AP4S4VSV.js"),({createMeasureTool:c})=>{kt=c({scene:ut,canvas:t,getCamera:()=>w,controls:z,getRoot:()=>we,getClipPlanes:()=>kn(),onLiveLength:d=>{vt&&(d?(vt.textContent=d,vt.classList.add("is-live")):(vt.textContent=u(),vt.classList.remove("is-live")))},onActiveChange:d=>{Be=!0,vt&&(vt.classList.toggle("is-active",d),vt.setAttribute("aria-pressed",d?"true":"false"),d||(vt.textContent=u(),vt.classList.remove("is-live")))}}),Be=!0})),vt&&vt.addEventListener("click",()=>{kt&&(ie?.active&&ie.setActive(!1),kt.setActive(!kt.isActive()))}),Rc=new Set(zr.map(c=>String(c?.id??""))),Pc=Ar("walk",()=>import("./chunks/walkMode-M4I22U3U.js"),({createWalkMode:c})=>{if(Ue=c({canvas:t,scene:ut,getRoot:()=>we,getCamera:()=>w,isDynamic:d=>!!d.userData.bpDoor||Rc.has(String(d.userData.bpElementKey??"")),pickAt:(d,E)=>Ae.pickAt(d,E),onBeforeEnter:()=>{kt?.isActive()&&kt.setActive(!1),mt==="ortho"&&Ko(Sn),Z=null,jc()},onEnter:()=>{z.enabled=!1,no(),dt?.stage.markDirty(),wo()},onExit:d=>{z.enabled=!0,d&&gn(()=>{w.position.copy(d.position),z.target.copy(d.target),sn(),z.update()}),no(),dt?.stage.markDirty(),Xo()},onCamera:d=>z.target.copy(d),onChange:()=>{Be=!0,wo()},t:Ce}),we&&ys(),no(),Wo&&we){let d=Wo;Wo=null,ue=!0;try{d.heightCm!=null&&Ue.setHeight(d.heightCm);let E=Ys(Ue.heightCm),b=[d.position[0],d.position[1]-E,d.position[2]],A=Qs(w);Ue.enter({pose:{feet:b,yaw:A.yaw,pitch:A.pitch},lock:!1})}finally{ue=!1}}Be=!0}),Q=()=>!!kt?.isActive()||!!Ue?.blocksPointerTaps(),zn&&zn.addEventListener("click",()=>{ie?.active&&ie.setActive(!1),Ue?.toggle({lock:!0}),no()}),H&&H.addEventListener("click",()=>{gl()}),_={scene:ut,fixtureModels:ze,get camera(){return w},controls:z,parts:Ne,partOpacity:lt,get mergeStats(){return{...os}},get rendererInfo(){return{render:{...Qe.info.render},memory:{...Qe.info.memory},programs:Qe.info.programs?.length||0,pixelRatio:Qe.getPixelRatio()}},cuts:he,scenes:K,setPartOpacity:Yo,setCameraPreset:Vc,applyScene:Zo,setHFov:Vr,toggleFovIso:Nc,get projection(){return mt},get hFovDeg(){return Pe},setCutT:Ms,removeCut:Ts,frameIso:bs,openArQuickLook:gl,buildArExportScene:ml,getPeelQuality:()=>On,get walk(){return Ue},cameraState:{state:()=>Uc(),flush:()=>Xo()},visibility:{state:()=>nl(),reset:()=>rl(),toggleLock:c=>vs(c),lockedLeaves:()=>[...hn],elementLocked:c=>Gr(c),hideOthers:c=>{Fe.hideOthers(c),Ao(),Me.refresh()},hiddenMeshCount:()=>{let c=0;for(let d of An.values())for(let E of d)E.userData.bpIfcHidden&&c++;return c}}},window.BlueprintsViewer=_,us=!1,Be=!0,mn=null,Fe=kd(q,{isLocked:c=>Gr(c)}),Ye=Fe,Oe=new Io,$e=new Je,Me=Pd({index:q,visibility:Fe,t:Ce,openSheet(){let c=window.matchMedia("(min-width: 768px)").matches;j?.setDetent(c?"open":"partial")},onFrame:(c,d)=>{d?.move?Vp(c):Fp(c)},onVisibility:()=>Ao(),locks:{isLocked:c=>Gr(c),isLockedSelf:c=>!!Ht?.has(_r+c),toggle:c=>vs(_r+c)},actionsFor:c=>ih(c),liveLines:c=>{let d=rt?.lastKnown(c.globalId);return d?Su(d,Ce):[]},onInspectElement:c=>kc?.onInspectElement?.(c),onLeaveInfo:()=>kc?.onLeaveInfo?.(),switchPanel:(c,d)=>ip?.render?.(c,d)}),ye=Me,o=480,Z=null,Se=new Map,Dr=new Map,xe=Wp,it=wu({search:typeof location<"u"?location.search:"",storage:typeof localStorage<"u"?localStorage:null}),ht=xu(q),R=it.mode,qt="",Y=null,ht&&(rt=Au({baseUrl:it.baseUrl,onStatus:()=>{or(),Be=!0},onDevice:c=>sh(c),onSwitch:c=>{if(c.event!=="initialPress")return;let d=q.elements[c.globalId],E=performance.now()-(Dr.get(c.globalId)??-1/0)<3e3;Dr.delete(c.globalId),d&&!E&&((c.position==="up"||c.position==="down")&&ks(d,{rocker:c.rocker,position:c.position},!1),Cs(d))}}),wl(),R==="live"&&rt.start(),window.blueprintsHome=rt,ap=Ar("switchMachine",()=>import("./chunks/switchMachine-IAXFNE4C.js"),c=>c.mountSwitchMachine(ctx))),mi(()=>Me.refresh()),k=null,pe=null,On="fast",fs=null,Et=!1,t.addEventListener("pointermove",()=>{kt?.isActive()&&(Be=!0)}),t.addEventListener("pointerup",()=>{kt?.isActive()&&(Be=!0)}),ps=0,ae={frames:0,totalMs:0,renderMs:0,walkMs:0,reset(){this.frames=0,this.totalMs=0,this.renderMs=0,this.walkMs=0}},_.frameStats=ae,He=Ar("edit",()=>import("./chunks/editMode-ZPHFUNKM.js"),({createEditMode:c})=>{ie=c({canvas:t,renderer:Qe,controls:z,getCamera:()=>w,getRoot:()=>we,index:q,modelId:String(n.modelId||""),meshesForElement:Pt,elementFromMesh:nr,isSceneSolid:Wn,isRenderedHit:qs,isOpaque:d=>hu(d),centerOccluded:gu,projectTarget:mu,flyTo:d=>Wc(d),pulse:d=>_s(d),markDirty:()=>{Be=!0,dt?.stage.markDirty()},beforeEnter:()=>{Ue?.active&&Ue.exit(),kt?.isActive()&&kt.setActive(!1),no()},onLayout:()=>Ss(!0),t:Ce,cablesLayer:()=>It&&(lt.get(dn)??0)>.001,cables:n.cables&&typeof n.cables=="object"?n.cables:null}),we&&ie.showButton(ie.hasFixtures()),Be=!0}),mi(()=>ie?.refreshLocale()),Object.defineProperty(_,"edit",{get:()=>ie,enumerable:!0,configurable:!0}),_.featuresReady=Promise.all([He,ns,Pc]).then(()=>{}),Kr(),_}export{nx as mountViewer};
