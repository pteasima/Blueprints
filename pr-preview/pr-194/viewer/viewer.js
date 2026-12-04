import{a as Au,b as _u,d as Ru,e as ku,f as Pu}from"./chunks/chunk-H2HPEB4N.js";import{a as mi,b as js,d as Cu,e as qs,f as $s,g as Ks}from"./chunks/chunk-GZYIGRRK.js";import{a as Ct,b as lu,c as uu,d as fu,g as Us,h as du,i as pu,j as hu,k as fi,l as Gn,m as mu}from"./chunks/chunk-GCH6QGO3.js";import{a as gu,b as yu,c as bu,d as Ws,e as xu,f as wu,g as di,h as Eu,i as vu,j as Mu,k as pi,l as Tu,m as hi,n as Su,o as Ce,p as Gs}from"./chunks/chunk-DQH5HD66.js";import{$ as Ze,$a as tu,A as Dl,B as ei,C as ir,Ca as $l,D as Il,E as Is,Ea as Dn,F as Ll,G as ti,H as sr,Ha as Kl,I as Hl,Ia as Ns,J as zt,Ja as Wn,K as Ft,Ka as Ot,L as Cn,La as bt,M as et,Ma as Xl,N as mt,Na as Zl,O as k,Oa as Bs,P as ni,Pa as zs,Q as Ls,Qa as Fs,R as Hs,Ra as Yl,S as ko,Sa as Ql,T as so,Ta as Vs,U as Tt,Ua as ci,Va as Jl,W as ar,Wa as li,X as je,Xa as eu,Y as at,Ya as ui,Z as Yt,Za as Co,_ as Ol,_a as co,a as ro,aa as yt,ab as Do,b as io,ba as ao,bb as nu,c as vl,ca as Po,cb as ou,d as or,da as Vt,db as ru,e as Ml,ea as Os,eb as lr,f as Mt,fa as cn,fb as Io,g as rr,ga as cr,gb as ur,h as Yr,ha as oi,hb as iu,i as Tl,j as Qr,jb as su,k as ks,ka as Nl,kb as fr,l as _o,la as St,lb as dr,m as Sl,ma as We,mb as au,n as Ps,na as Bl,nb as cu,o as Cs,oa as zl,p as Al,pa as Fl,q as Jr,qa as ri,r as yn,ra as ii,s as _l,sa as Vl,t as Rl,ta as Ul,u as Ro,ua as Wl,v as kl,va as Gl,w as Pl,wa as jl,x as Pn,xa as ql,y as Cl,ya as si,z as Ds,za as ai}from"./chunks/chunk-ISXNNX5Q.js";var Du={type:"change"},Zs={type:"start"},Lu={type:"end"},gi=new Nl,Iu=new cr,fh=Math.cos(70*Cn.DEG2RAD),xt=new k,Ut=2*Math.PI,Ge={NONE:-1,ROTATE:0,DOLLY:1,PAN:2,TOUCH_ROTATE:3,TOUCH_PAN:4,TOUCH_DOLLY_PAN:5,TOUCH_DOLLY_ROTATE:6},Xs=1e-6,yi=class extends su{constructor(e,n=null){super(e,n),this.state=Ge.NONE,this.target=new k,this.cursor=new k,this.minDistance=0,this.maxDistance=1/0,this.minZoom=0,this.maxZoom=1/0,this.minTargetRadius=0,this.maxTargetRadius=1/0,this.minPolarAngle=0,this.maxPolarAngle=Math.PI,this.minAzimuthAngle=-1/0,this.maxAzimuthAngle=1/0,this.enableDamping=!1,this.dampingFactor=.05,this.enableZoom=!0,this.zoomSpeed=1,this.enableRotate=!0,this.rotateSpeed=1,this.keyRotateSpeed=1,this.enablePan=!0,this.panSpeed=1,this.screenSpacePanning=!0,this.keyPanSpeed=7,this.zoomToCursor=!1,this.autoRotate=!1,this.autoRotateSpeed=2,this.keys={LEFT:"ArrowLeft",UP:"ArrowUp",RIGHT:"ArrowRight",BOTTOM:"ArrowDown"},this.mouseButtons={LEFT:ro.ROTATE,MIDDLE:ro.DOLLY,RIGHT:ro.PAN},this.touches={ONE:io.ROTATE,TWO:io.DOLLY_PAN},this.target0=this.target.clone(),this.position0=this.object.position.clone(),this.zoom0=this.object.zoom,this._cursorStyle="auto",this._domElementKeyEvents=null,this._lastPosition=new k,this._lastQuaternion=new mt,this._lastTargetPosition=new k,this._quat=new mt().setFromUnitVectors(e.up,new k(0,1,0)),this._quatInverse=this._quat.clone().invert(),this._spherical=new ur,this._sphericalDelta=new ur,this._scale=1,this._panOffset=new k,this._rotateStart=new et,this._rotateEnd=new et,this._rotateDelta=new et,this._panStart=new et,this._panEnd=new et,this._panDelta=new et,this._dollyStart=new et,this._dollyEnd=new et,this._dollyDelta=new et,this._dollyDirection=new k,this._mouse=new et,this._performCursorZoom=!1,this._pointers=[],this._pointerPositions={},this._controlActive=!1,this._onPointerMove=ph.bind(this),this._onPointerDown=dh.bind(this),this._onPointerUp=hh.bind(this),this._onContextMenu=Eh.bind(this),this._onMouseWheel=yh.bind(this),this._onKeyDown=bh.bind(this),this._onTouchStart=xh.bind(this),this._onTouchMove=wh.bind(this),this._onMouseDown=mh.bind(this),this._onMouseMove=gh.bind(this),this._interceptControlDown=vh.bind(this),this._interceptControlUp=Mh.bind(this),this.domElement!==null&&this.connect(this.domElement),this.update()}set cursorStyle(e){this._cursorStyle=e,e==="grab"?this.domElement.style.cursor="grab":this.domElement.style.cursor="auto"}get cursorStyle(){return this._cursorStyle}connect(e){super.connect(e),this.domElement.addEventListener("pointerdown",this._onPointerDown),this.domElement.addEventListener("pointercancel",this._onPointerUp),this.domElement.addEventListener("contextmenu",this._onContextMenu),this.domElement.addEventListener("wheel",this._onMouseWheel,{passive:!1}),this.domElement.ownerDocument.addEventListener("keydown",this._interceptControlDown,{passive:!0,capture:!0}),this.domElement.style.touchAction="none"}disconnect(){this.state=Ge.NONE,this.domElement.removeEventListener("pointerdown",this._onPointerDown),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.domElement.removeEventListener("pointercancel",this._onPointerUp),this.domElement.removeEventListener("wheel",this._onMouseWheel),this.domElement.removeEventListener("contextmenu",this._onContextMenu),this.stopListenToKeyEvents(),this.domElement.ownerDocument.removeEventListener("keydown",this._interceptControlDown,{capture:!0}),this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{capture:!0}),this._controlActive=!1,this._pointers.length=0,this._pointerPositions={},this.domElement.style.touchAction="",this.domElement.style.cursor="auto"}dispose(){this.disconnect()}getPolarAngle(){return this._spherical.phi}getAzimuthalAngle(){return this._spherical.theta}getDistance(){return this.object.position.distanceTo(this.target)}listenToKeyEvents(e){e.addEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=e}stopListenToKeyEvents(){this._domElementKeyEvents!==null&&(this._domElementKeyEvents.removeEventListener("keydown",this._onKeyDown),this._domElementKeyEvents=null)}saveState(){this.target0.copy(this.target),this.position0.copy(this.object.position),this.zoom0=this.object.zoom}reset(){this.target.copy(this.target0),this.object.position.copy(this.position0),this.object.zoom=this.zoom0,this.object.updateProjectionMatrix(),this.dispatchEvent(Du),this.update(),this.state=Ge.NONE}pan(e,n){this._pan(e,n),this.update()}dollyIn(e){this._dollyIn(e),this.update()}dollyOut(e){this._dollyOut(e),this.update()}rotateLeft(e){this._rotateLeft(e),this.update()}rotateUp(e){this._rotateUp(e),this.update()}update(e=null){let n=this.object.position;xt.copy(n).sub(this.target),xt.applyQuaternion(this._quat),this._spherical.setFromVector3(xt),this.autoRotate&&this.state===Ge.NONE&&this._rotateLeft(this._getAutoRotationAngle(e)),this.enableDamping?(this._spherical.theta+=this._sphericalDelta.theta*this.dampingFactor,this._spherical.phi+=this._sphericalDelta.phi*this.dampingFactor):(this._spherical.theta+=this._sphericalDelta.theta,this._spherical.phi+=this._sphericalDelta.phi);let o=this.minAzimuthAngle,r=this.maxAzimuthAngle;isFinite(o)&&isFinite(r)&&(o<-Math.PI?o+=Ut:o>Math.PI&&(o-=Ut),r<-Math.PI?r+=Ut:r>Math.PI&&(r-=Ut),o<=r?this._spherical.theta=Math.max(o,Math.min(r,this._spherical.theta)):this._spherical.theta=this._spherical.theta>(o+r)/2?Math.max(o,this._spherical.theta):Math.min(r,this._spherical.theta)),this._spherical.phi=Math.max(this.minPolarAngle,Math.min(this.maxPolarAngle,this._spherical.phi)),this._spherical.makeSafe(),this.enableDamping===!0?this.target.addScaledVector(this._panOffset,this.dampingFactor):this.target.add(this._panOffset),this.target.sub(this.cursor),this.target.clampLength(this.minTargetRadius,this.maxTargetRadius),this.target.add(this.cursor);let i=!1;if(this.zoomToCursor&&this._performCursorZoom||this.object.isOrthographicCamera)this._spherical.radius=this._clampDistance(this._spherical.radius);else{let s=this._spherical.radius;this._spherical.radius=this._clampDistance(this._spherical.radius*this._scale),i=s!=this._spherical.radius}if(xt.setFromSpherical(this._spherical),xt.applyQuaternion(this._quatInverse),n.copy(this.target).add(xt),this.object.lookAt(this.target),this.enableDamping===!0?(this._sphericalDelta.theta*=1-this.dampingFactor,this._sphericalDelta.phi*=1-this.dampingFactor,this._panOffset.multiplyScalar(1-this.dampingFactor)):(this._sphericalDelta.set(0,0,0),this._panOffset.set(0,0,0)),this.zoomToCursor&&this._performCursorZoom){let s=null;if(this.object.isPerspectiveCamera){let c=xt.length();s=this._clampDistance(c*this._scale);let l=c-s;this.object.position.addScaledVector(this._dollyDirection,l),this.object.updateMatrixWorld(),i=!!l}else if(this.object.isOrthographicCamera){let c=new k(this._mouse.x,this._mouse.y,0);c.unproject(this.object);let l=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),this.object.updateProjectionMatrix(),i=l!==this.object.zoom;let u=new k(this._mouse.x,this._mouse.y,0);u.unproject(this.object),this.object.position.sub(u).add(c),this.object.updateMatrixWorld(),s=xt.length()}else console.warn("WARNING: OrbitControls.js encountered an unknown camera type - zoom to cursor disabled."),this.zoomToCursor=!1;s!==null&&(this.screenSpacePanning?this.target.set(0,0,-1).transformDirection(this.object.matrix).multiplyScalar(s).add(this.object.position):(gi.origin.copy(this.object.position),gi.direction.set(0,0,-1).transformDirection(this.object.matrix),Math.abs(this.object.up.dot(gi.direction))<fh?this.object.lookAt(this.target):(Iu.setFromNormalAndCoplanarPoint(this.object.up,this.target),gi.intersectPlane(Iu,this.target))))}else if(this.object.isOrthographicCamera){let s=this.object.zoom;this.object.zoom=Math.max(this.minZoom,Math.min(this.maxZoom,this.object.zoom/this._scale)),s!==this.object.zoom&&(this.object.updateProjectionMatrix(),i=!0)}return this._scale=1,this._performCursorZoom=!1,i||this._lastPosition.distanceToSquared(this.object.position)>Xs||8*(1-this._lastQuaternion.dot(this.object.quaternion))>Xs||this._lastTargetPosition.distanceToSquared(this.target)>Xs?(this.dispatchEvent(Du),this._lastPosition.copy(this.object.position),this._lastQuaternion.copy(this.object.quaternion),this._lastTargetPosition.copy(this.target),!0):!1}_getAutoRotationAngle(e){return e!==null?Ut/60*this.autoRotateSpeed*e:Ut/60/60*this.autoRotateSpeed}_getZoomScale(e){let n=Math.abs(e*.01);return Math.pow(.95,this.zoomSpeed*n)}_rotateLeft(e){this._sphericalDelta.theta-=e}_rotateUp(e){this._sphericalDelta.phi-=e}_panLeft(e,n){xt.setFromMatrixColumn(n,0),xt.multiplyScalar(-e),this._panOffset.add(xt)}_panUp(e,n){this.screenSpacePanning===!0?xt.setFromMatrixColumn(n,1):(xt.setFromMatrixColumn(n,0),xt.crossVectors(this.object.up,xt)),xt.multiplyScalar(e),this._panOffset.add(xt)}_pan(e,n){let o=this.domElement;if(this.object.isPerspectiveCamera){let r=this.object.position;xt.copy(r).sub(this.target);let i=xt.length();i*=Math.tan(this.object.fov/2*Math.PI/180),this._panLeft(2*e*i/o.clientHeight,this.object.matrix),this._panUp(2*n*i/o.clientHeight,this.object.matrix)}else this.object.isOrthographicCamera?(this._panLeft(e*(this.object.right-this.object.left)/this.object.zoom/o.clientWidth,this.object.matrix),this._panUp(n*(this.object.top-this.object.bottom)/this.object.zoom/o.clientHeight,this.object.matrix)):(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - pan disabled."),this.enablePan=!1)}_dollyOut(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale/=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_dollyIn(e){this.object.isPerspectiveCamera||this.object.isOrthographicCamera?this._scale*=e:(console.warn("WARNING: OrbitControls.js encountered an unknown camera type - dolly/zoom disabled."),this.enableZoom=!1)}_updateZoomParameters(e,n){if(!this.zoomToCursor)return;this._performCursorZoom=!0;let o=this.domElement.getBoundingClientRect(),r=e-o.left,i=n-o.top,s=o.width,c=o.height;this._mouse.x=r/s*2-1,this._mouse.y=-(i/c)*2+1,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()}_clampDistance(e){return Math.max(this.minDistance,Math.min(this.maxDistance,e))}_handleMouseDownRotate(e){this._rotateStart.set(e.clientX,e.clientY)}_handleMouseDownDolly(e){this._updateZoomParameters(e.clientX,e.clientY),this._dollyStart.set(e.clientX,e.clientY)}_handleMouseDownPan(e){this._panStart.set(e.clientX,e.clientY)}_handleMouseMoveRotate(e){this._rotateEnd.set(e.clientX,e.clientY),this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let n=this.domElement;this._rotateLeft(Ut*this._rotateDelta.x/n.clientHeight),this._rotateUp(Ut*this._rotateDelta.y/n.clientHeight),this._rotateStart.copy(this._rotateEnd),this.update()}_handleMouseMoveDolly(e){this._dollyEnd.set(e.clientX,e.clientY),this._dollyDelta.subVectors(this._dollyEnd,this._dollyStart),this._dollyDelta.y>0?this._dollyOut(this._getZoomScale(this._dollyDelta.y)):this._dollyDelta.y<0&&this._dollyIn(this._getZoomScale(this._dollyDelta.y)),this._dollyStart.copy(this._dollyEnd),this.zoomToCursor&&(this._performCursorZoom=!0,this._dollyDirection.set(this._mouse.x,this._mouse.y,1).unproject(this.object).sub(this.object.position).normalize()),this.update()}_handleMouseMovePan(e){this._panEnd.set(e.clientX,e.clientY),this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd),this.update()}_handleMouseWheel(e){this._updateZoomParameters(e.clientX,e.clientY),e.deltaY<0?this._dollyIn(this._getZoomScale(e.deltaY)):e.deltaY>0&&this._dollyOut(this._getZoomScale(e.deltaY)),this.update()}_handleKeyDown(e){let n=!1;switch(e.code){case this.keys.UP:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(Ut*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,this.keyPanSpeed),n=!0;break;case this.keys.BOTTOM:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateUp(-Ut*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(0,-this.keyPanSpeed),n=!0;break;case this.keys.LEFT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(Ut*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(this.keyPanSpeed,0),n=!0;break;case this.keys.RIGHT:e.ctrlKey||e.metaKey||e.shiftKey?this.enableRotate&&this._rotateLeft(-Ut*this.keyRotateSpeed/this.domElement.clientHeight):this.enablePan&&this._pan(-this.keyPanSpeed,0),n=!0;break}n&&(e.preventDefault(),this.update())}_handleTouchStartRotate(e){if(this._pointers.length===1)this._rotateStart.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),o=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._rotateStart.set(o,r)}}_handleTouchStartPan(e){if(this._pointers.length===1)this._panStart.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),o=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._panStart.set(o,r)}}_handleTouchStartDolly(e){let n=this._getSecondPointerPosition(e),o=e.pageX-n.x,r=e.pageY-n.y,i=Math.sqrt(o*o+r*r);this._dollyStart.set(0,i)}_handleTouchStartDollyPan(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enablePan&&this._handleTouchStartPan(e)}_handleTouchStartDollyRotate(e){this.enableZoom&&this._handleTouchStartDolly(e),this.enableRotate&&this._handleTouchStartRotate(e)}_handleTouchMoveRotate(e){if(this._pointers.length==1)this._rotateEnd.set(e.pageX,e.pageY);else{let o=this._getSecondPointerPosition(e),r=.5*(e.pageX+o.x),i=.5*(e.pageY+o.y);this._rotateEnd.set(r,i)}this._rotateDelta.subVectors(this._rotateEnd,this._rotateStart).multiplyScalar(this.rotateSpeed);let n=this.domElement;this._rotateLeft(Ut*this._rotateDelta.x/n.clientHeight),this._rotateUp(Ut*this._rotateDelta.y/n.clientHeight),this._rotateStart.copy(this._rotateEnd)}_handleTouchMovePan(e){if(this._pointers.length===1)this._panEnd.set(e.pageX,e.pageY);else{let n=this._getSecondPointerPosition(e),o=.5*(e.pageX+n.x),r=.5*(e.pageY+n.y);this._panEnd.set(o,r)}this._panDelta.subVectors(this._panEnd,this._panStart).multiplyScalar(this.panSpeed),this._pan(this._panDelta.x,this._panDelta.y),this._panStart.copy(this._panEnd)}_handleTouchMoveDolly(e){let n=this._getSecondPointerPosition(e),o=e.pageX-n.x,r=e.pageY-n.y,i=Math.sqrt(o*o+r*r);this._dollyEnd.set(0,i),this._dollyDelta.set(0,Math.pow(this._dollyEnd.y/this._dollyStart.y,this.zoomSpeed)),this._dollyOut(this._dollyDelta.y),this._dollyStart.copy(this._dollyEnd);let s=(e.pageX+n.x)*.5,c=(e.pageY+n.y)*.5;this._updateZoomParameters(s,c)}_handleTouchMoveDollyPan(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enablePan&&this._handleTouchMovePan(e)}_handleTouchMoveDollyRotate(e){this.enableZoom&&this._handleTouchMoveDolly(e),this.enableRotate&&this._handleTouchMoveRotate(e)}_addPointer(e){this._pointers.push(e.pointerId)}_removePointer(e){delete this._pointerPositions[e.pointerId];for(let n=0;n<this._pointers.length;n++)if(this._pointers[n]==e.pointerId){this._pointers.splice(n,1);return}}_isTrackingPointer(e){for(let n=0;n<this._pointers.length;n++)if(this._pointers[n]==e.pointerId)return!0;return!1}_trackPointer(e){let n=this._pointerPositions[e.pointerId];n===void 0&&(n=new et,this._pointerPositions[e.pointerId]=n),n.set(e.pageX,e.pageY)}_getSecondPointerPosition(e){let n=e.pointerId===this._pointers[0]?this._pointers[1]:this._pointers[0];return this._pointerPositions[n]}_customWheelEvent(e){let n=e.deltaMode,o={clientX:e.clientX,clientY:e.clientY,deltaY:e.deltaY};switch(n){case 1:o.deltaY*=16;break;case 2:o.deltaY*=100;break}return e.ctrlKey&&!this._controlActive&&(o.deltaY*=10),o}};function dh(t){this.enabled!==!1&&(this._pointers.length===0&&(this.domElement.setPointerCapture(t.pointerId),this.domElement.ownerDocument.addEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.addEventListener("pointerup",this._onPointerUp)),!this._isTrackingPointer(t)&&(this._addPointer(t),t.pointerType==="touch"?this._onTouchStart(t):this._onMouseDown(t),this._cursorStyle==="grab"&&(this.domElement.style.cursor="grabbing")))}function ph(t){this.enabled!==!1&&(t.pointerType==="touch"?this._onTouchMove(t):this._onMouseMove(t))}function hh(t){switch(this._removePointer(t),this._pointers.length){case 0:this.domElement.releasePointerCapture(t.pointerId),this.domElement.ownerDocument.removeEventListener("pointermove",this._onPointerMove),this.domElement.ownerDocument.removeEventListener("pointerup",this._onPointerUp),this.dispatchEvent(Lu),this.state=Ge.NONE,this._cursorStyle==="grab"&&(this.domElement.style.cursor="grab");break;case 1:let e=this._pointers[0],n=this._pointerPositions[e];this._onTouchStart({pointerId:e,pageX:n.x,pageY:n.y});break}}function mh(t){let e;switch(t.button){case 0:e=this.mouseButtons.LEFT;break;case 1:e=this.mouseButtons.MIDDLE;break;case 2:e=this.mouseButtons.RIGHT;break;default:e=-1}switch(e){case ro.DOLLY:if(this.enableZoom===!1)return;this._handleMouseDownDolly(t),this.state=Ge.DOLLY;break;case ro.ROTATE:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=Ge.PAN}else{if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=Ge.ROTATE}break;case ro.PAN:if(t.ctrlKey||t.metaKey||t.shiftKey){if(this.enableRotate===!1)return;this._handleMouseDownRotate(t),this.state=Ge.ROTATE}else{if(this.enablePan===!1)return;this._handleMouseDownPan(t),this.state=Ge.PAN}break;default:this.state=Ge.NONE}this.state!==Ge.NONE&&this.dispatchEvent(Zs)}function gh(t){switch(this.state){case Ge.ROTATE:if(this.enableRotate===!1)return;this._handleMouseMoveRotate(t);break;case Ge.DOLLY:if(this.enableZoom===!1)return;this._handleMouseMoveDolly(t);break;case Ge.PAN:if(this.enablePan===!1)return;this._handleMouseMovePan(t);break}}function yh(t){this.enabled===!1||this.enableZoom===!1||this.state!==Ge.NONE||(t.preventDefault(),this.dispatchEvent(Zs),this._handleMouseWheel(this._customWheelEvent(t)),this.dispatchEvent(Lu))}function bh(t){this.enabled!==!1&&this._handleKeyDown(t)}function xh(t){switch(this._trackPointer(t),this._pointers.length){case 1:switch(this.touches.ONE){case io.ROTATE:if(this.enableRotate===!1){this.state=Ge.NONE;break}this._handleTouchStartRotate(t),this.state=Ge.TOUCH_ROTATE;break;case io.PAN:if(this.enablePan===!1){this.state=Ge.NONE;break}this._handleTouchStartPan(t),this.state=Ge.TOUCH_PAN;break;default:this.state=Ge.NONE}break;case 2:switch(this.touches.TWO){case io.DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchStartDollyPan(t),this.state=Ge.TOUCH_DOLLY_PAN;break;case io.DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchStartDollyRotate(t),this.state=Ge.TOUCH_DOLLY_ROTATE;break;default:this.state=Ge.NONE}break;default:this.state=Ge.NONE}this.state!==Ge.NONE&&this.dispatchEvent(Zs)}function wh(t){switch(this._trackPointer(t),this.state){case Ge.TOUCH_ROTATE:if(this.enableRotate===!1)return;this._handleTouchMoveRotate(t),this.update();break;case Ge.TOUCH_PAN:if(this.enablePan===!1)return;this._handleTouchMovePan(t),this.update();break;case Ge.TOUCH_DOLLY_PAN:if(this.enableZoom===!1&&this.enablePan===!1)return;this._handleTouchMoveDollyPan(t),this.update();break;case Ge.TOUCH_DOLLY_ROTATE:if(this.enableZoom===!1&&this.enableRotate===!1)return;this._handleTouchMoveDollyRotate(t),this.update();break;default:this.state=Ge.NONE}}function Eh(t){this.enabled!==!1&&t.preventDefault()}function vh(t){t.key==="Control"&&(this._controlActive=!0,this.domElement.ownerDocument.addEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}function Mh(t){t.key==="Control"&&(this._controlActive=!1,this.domElement.ownerDocument.removeEventListener("keyup",this._interceptControlUp,{passive:!0,capture:!0}))}var bi=class extends Yt{constructor(){super(),this.name="RoomEnvironment",this.position.y=-3.5;let e=new ai;e.deleteAttribute("uv");let n=new Ot({side:Ml}),o=new Ot,r=new ui(16777215,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new We(e,n);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let s=new ii(e,o,6),c=new ar;c.position.set(-10.906,2.009,1.846),c.rotation.set(0,-.195,0),c.scale.set(2.328,7.905,4.651),c.updateMatrix(),s.setMatrixAt(0,c.matrix),c.position.set(-5.607,-.754,-.758),c.rotation.set(0,.994,0),c.scale.set(1.97,1.534,3.955),c.updateMatrix(),s.setMatrixAt(1,c.matrix),c.position.set(6.167,.857,7.803),c.rotation.set(0,.561,0),c.scale.set(3.927,6.285,3.687),c.updateMatrix(),s.setMatrixAt(2,c.matrix),c.position.set(-2.017,.018,6.124),c.rotation.set(0,.333,0),c.scale.set(2.002,4.566,2.064),c.updateMatrix(),s.setMatrixAt(3,c.matrix),c.position.set(2.291,-.756,-2.621),c.rotation.set(0,-.286,0),c.scale.set(1.546,1.552,1.496),c.updateMatrix(),s.setMatrixAt(4,c.matrix),c.position.set(-2.193,-.369,-5.547),c.rotation.set(0,.516,0),c.scale.set(3.875,3.487,2.986),c.updateMatrix(),s.setMatrixAt(5,c.matrix),this.add(s);let l=new We(e,Lo(50));l.position.set(-16.116,14.37,8.208),l.scale.set(.1,2.428,2.739),this.add(l);let u=new We(e,Lo(50));u.position.set(-16.109,18.021,-8.207),u.scale.set(.1,2.425,2.751),this.add(u);let f=new We(e,Lo(17));f.position.set(14.904,12.198,-1.832),f.scale.set(.15,4.265,6.331),this.add(f);let p=new We(e,Lo(43));p.position.set(-.462,8.89,14.52),p.scale.set(4.38,5.441,.088),this.add(p);let h=new We(e,Lo(20));h.position.set(3.235,11.486,-12.541),h.scale.set(2.5,2,.1),this.add(h);let m=new We(e,Lo(100));m.position.set(0,20,0),m.scale.set(1,.1,1),this.add(m)}dispose(){let e=new Set;this.traverse(n=>{n.isMesh&&(e.add(n.geometry),e.add(n.material))});for(let n of e)n.dispose()}};function Lo(t){return new Xl({color:0,emissive:16777215,emissiveIntensity:t})}function Ou(t,e=!1){let n=t[0].index!==null,o=new Set(Object.keys(t[0].attributes)),r=new Set(Object.keys(t[0].morphAttributes)),i={},s={},c=t[0].morphTargetsRelative,l=new Vt;l.morphTargetsRelative=c;let u=0;for(let f=0;f<t.length;++f){let p=t[f],h=0,m=0;if(n!==(p.index!==null))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". All geometries must have compatible attributes; make sure index attribute exists among all geometries, or in none of them."),null;for(let y in p.attributes){if(!o.has(y))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have compatible attributes; make sure "'+y+'" attribute exists among all geometries, or in none of them.'),null;i[y]===void 0&&(i[y]=[]),i[y].push(p.attributes[y]),h++}if(h!==o.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of attributes."),null;if(c!==p.morphTargetsRelative)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". .morphTargetsRelative must be consistent throughout all geometries."),null;for(let y in p.morphAttributes){if(!r.has(y))return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+".  .morphAttributes must be consistent throughout all geometries."),null;if(p.morphAttributes[y].length!==t[0].morphAttributes[y].length)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+'. All geometries must have the same number of morph targets for the "'+y+'" morph attribute.'),null;s[y]===void 0&&(s[y]=[]),s[y].push(p.morphAttributes[y]),m++}if(m!==r.size)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". Make sure all geometries have the same number of morph attributes."),null;if(e){let y;if(n)y=p.index.count;else if(p.attributes.position!==void 0)y=p.attributes.position.count;else return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed with geometry at index "+f+". The geometry must have either an index or a position attribute"),null;l.addGroup(u,y,f),u+=y}}if(n){let f=0,p=[];for(let h=0;h<t.length;++h){let m=t[h].index;for(let y=0;y<m.count;++y)p.push(m.getX(y)+f);f+=t[h].attributes.position.count}l.setIndex(p)}for(let f in i){let p=Hu(i[f]);if(!p)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" attribute."),null;l.setAttribute(f,p)}for(let f in s){let p=s[f][0].length;if(p!==0){l.morphAttributes=l.morphAttributes||{},l.morphAttributes[f]=[];for(let h=0;h<p;++h){let m=[];for(let g=0;g<s[f].length;++g)m.push(s[f][g][h]);let y=Hu(m);if(!y)return console.error("THREE.BufferGeometryUtils: .mergeGeometries() failed while trying to merge the "+f+" morphAttribute."),null;l.morphAttributes[f].push(y)}}}return l}function Hu(t){let e,n,o,r=-1,i=0;for(let u=0;u<t.length;++u){let f=t[u];if(e===void 0&&(e=f.array.constructor),e!==f.array.constructor)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.array must be of consistent array types across matching attributes."),null;if(n===void 0&&(n=f.itemSize),n!==f.itemSize)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.itemSize must be consistent across matching attributes."),null;if(o===void 0&&(o=f.normalized),o!==f.normalized)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.normalized must be consistent across matching attributes."),null;if(r===-1&&(r=f.gpuType),r!==f.gpuType)return console.error("THREE.BufferGeometryUtils: .mergeAttributes() failed. BufferAttribute.gpuType must be consistent across matching attributes."),null;i+=f.count*n}let s=new e(i),c=new yt(s,n,o),l=0;for(let u=0;u<t.length;++u){let f=t[u];if(f.isInterleavedBufferAttribute){let p=l/n;for(let h=0,m=f.count;h<m;h++)for(let y=0;y<n;y++){let g=f.getComponent(h,y);c.setComponent(h+p,y,g)}}else s.set(f.array,l);l+=f.count*n}return r!==void 0&&(c.gpuType=r),c}function Ys(t,e){if(e===Ll)return console.warn("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Geometry already defined as triangles."),t;if(e===sr||e===ti){let n=t.getIndex();if(n===null){let i=[],s=t.getAttribute("position");if(s!==void 0){for(let c=0;c<s.count;c++)i.push(c);t.setIndex(i),n=t.getIndex()}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Undefined position attribute. Processing not possible."),t}let o=n.count-2,r=[];if(e===sr)for(let i=1;i<=o;i++)r.push(n.getX(0)),r.push(n.getX(i)),r.push(n.getX(i+1));else for(let i=0;i<o;i++)i%2===0?(r.push(n.getX(i)),r.push(n.getX(i+1)),r.push(n.getX(i+2))):(r.push(n.getX(i+2)),r.push(n.getX(i+1)),r.push(n.getX(i)));return r.length/3!==o&&console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unable to generate correct amount of triangles."),t.setIndex(r),t.clearGroups(),t}else return console.error("THREE.BufferGeometryUtils.toTrianglesDrawMode(): Unknown draw mode:",e),t}function Nu(t){let e=new Map,n=new Map,o=t.clone();return Bu(t,o,function(r,i){e.set(i,r),n.set(r,i)}),o.traverse(function(r){if(!r.isSkinnedMesh)return;let i=r,s=e.get(r),c=s.skeleton.bones;i.skeleton=s.skeleton.clone(),i.bindMatrix.copy(s.bindMatrix),i.skeleton.bones=c.map(function(l){return n.get(l)}),i.bind(i.skeleton,i.bindMatrix)}),o}function Bu(t,e,n){n(t,e);for(let o=0;o<t.children.length;o++)Bu(t.children[o],e.children[o],n)}var In=class extends Ql{constructor(e){super(e),this.dracoLoader=null,this.ktx2Loader=null,this.meshoptDecoder=null,this.pluginCallbacks=[],this.register(function(n){return new ra(n)}),this.register(function(n){return new ia(n)}),this.register(function(n){return new sa(n)}),this.register(function(n){return new ma(n)}),this.register(function(n){return new ga(n)}),this.register(function(n){return new ya(n)}),this.register(function(n){return new ca(n)}),this.register(function(n){return new la(n)}),this.register(function(n){return new ua(n)}),this.register(function(n){return new fa(n)}),this.register(function(n){return new oa(n)}),this.register(function(n){return new da(n)}),this.register(function(n){return new aa(n)}),this.register(function(n){return new ha(n)}),this.register(function(n){return new pa(n)}),this.register(function(n){return new ta(n)}),this.register(function(n){return new xi(n,ke.EXT_MESHOPT_COMPRESSION)}),this.register(function(n){return new xi(n,ke.KHR_MESHOPT_COMPRESSION)}),this.register(function(n){return new ba(n)})}load(e,n,o,r){let i=this,s;if(this.resourcePath!=="")s=this.resourcePath;else if(this.path!==""){let u=Do.extractUrlBase(e);s=Do.resolveURL(u,this.path)}else s=Do.extractUrlBase(e);this.manager.itemStart(e);let c=function(u){r?r(u):console.error(u),i.manager.itemError(e),i.manager.itemEnd(e)},l=new Vs(this.manager);l.setPriority(this.priority),l.setCache(this.cache),l.setPath(this.path),l.setResponseType("arraybuffer"),l.setRequestHeader(this.requestHeader),l.setWithCredentials(this.withCredentials),l.load(e,function(u){try{i.parse(u,s,function(f){n(f),i.manager.itemEnd(e)},c)}catch(f){c(f)}},o,c)}setDRACOLoader(e){return this.dracoLoader=e,this}setKTX2Loader(e){return this.ktx2Loader=e,this}setMeshoptDecoder(e){return this.meshoptDecoder=e,this}register(e){return this.pluginCallbacks.indexOf(e)===-1&&this.pluginCallbacks.push(e),this}unregister(e){return this.pluginCallbacks.indexOf(e)!==-1&&this.pluginCallbacks.splice(this.pluginCallbacks.indexOf(e),1),this}parse(e,n,o,r){let i,s={},c={},l=new TextDecoder;if(typeof e=="string")i=JSON.parse(e);else if(e instanceof ArrayBuffer)if(l.decode(new Uint8Array(e,0,4))===Wu){try{s[ke.KHR_BINARY_GLTF]=new xa(e)}catch(p){r&&r(p);return}i=JSON.parse(s[ke.KHR_BINARY_GLTF].content)}else i=JSON.parse(l.decode(e));else i=e;if(i.asset===void 0||i.asset.version[0]<2){r&&r(new Error("THREE.GLTFLoader: Unsupported asset. glTF versions >=2.0 are supported."));return}let u=new Aa(i,{path:n||this.resourcePath||"",crossOrigin:this.crossOrigin,priority:this.priority,cache:this.cache,withCredentials:this.withCredentials,requestHeader:this.requestHeader,manager:this.manager,ktx2Loader:this.ktx2Loader,meshoptDecoder:this.meshoptDecoder});u.fileLoader.setRequestHeader(this.requestHeader);for(let f=0;f<this.pluginCallbacks.length;f++){let p=this.pluginCallbacks[f](u);p.name||console.error("THREE.GLTFLoader: Invalid plugin found: missing name"),c[p.name]=p,s[p.name]=!0}if(i.extensionsUsed)for(let f=0;f<i.extensionsUsed.length;++f){let p=i.extensionsUsed[f],h=i.extensionsRequired||[];switch(p){case ke.KHR_MATERIALS_UNLIT:s[p]=new na;break;case ke.KHR_DRACO_MESH_COMPRESSION:s[p]=new wa(i,this.dracoLoader);break;case ke.KHR_TEXTURE_TRANSFORM:s[p]=new Ea;break;case ke.KHR_MESH_QUANTIZATION:s[p]=new va;break;default:h.indexOf(p)>=0&&c[p]===void 0&&console.warn('THREE.GLTFLoader: Unknown extension "'+p+'".')}}u.setExtensions(s),u.setPlugins(c),u.parse(o,r)}parseAsync(e,n){let o=this;return new Promise(function(r,i){o.parse(e,n,r,i)})}};function Th(){let t={};return{get:function(e){return t[e]},add:function(e,n){t[e]=n},remove:function(e){delete t[e]},removeAll:function(){t={}}}}function ct(t,e,n){let o=t.json.materials[e];return o.extensions&&o.extensions[n]?o.extensions[n]:null}var ke={KHR_BINARY_GLTF:"KHR_binary_glTF",KHR_DRACO_MESH_COMPRESSION:"KHR_draco_mesh_compression",KHR_LIGHTS_PUNCTUAL:"KHR_lights_punctual",KHR_MATERIALS_CLEARCOAT:"KHR_materials_clearcoat",KHR_MATERIALS_DIFFUSE_ROUGHNESS:"KHR_materials_diffuse_roughness",KHR_MATERIALS_DISPERSION:"KHR_materials_dispersion",KHR_MATERIALS_IOR:"KHR_materials_ior",KHR_MATERIALS_SHEEN:"KHR_materials_sheen",KHR_MATERIALS_SPECULAR:"KHR_materials_specular",KHR_MATERIALS_TRANSMISSION:"KHR_materials_transmission",KHR_MATERIALS_IRIDESCENCE:"KHR_materials_iridescence",KHR_MATERIALS_ANISOTROPY:"KHR_materials_anisotropy",KHR_MATERIALS_UNLIT:"KHR_materials_unlit",KHR_MATERIALS_VOLUME:"KHR_materials_volume",KHR_TEXTURE_BASISU:"KHR_texture_basisu",KHR_TEXTURE_TRANSFORM:"KHR_texture_transform",KHR_MESH_QUANTIZATION:"KHR_mesh_quantization",KHR_MATERIALS_EMISSIVE_STRENGTH:"KHR_materials_emissive_strength",EXT_MATERIALS_BUMP:"EXT_materials_bump",EXT_TEXTURE_WEBP:"EXT_texture_webp",EXT_TEXTURE_AVIF:"EXT_texture_avif",EXT_MESHOPT_COMPRESSION:"EXT_meshopt_compression",KHR_MESHOPT_COMPRESSION:"KHR_meshopt_compression",EXT_MESH_GPU_INSTANCING:"EXT_mesh_gpu_instancing"},ta=class{constructor(e){this.parser=e,this.name=ke.KHR_LIGHTS_PUNCTUAL,this.cache={refs:{},uses:{}}}_markDefs(){let e=this.parser,n=this.parser.json.nodes||[];for(let o=0,r=n.length;o<r;o++){let i=n[o];i.extensions&&i.extensions[this.name]&&i.extensions[this.name].light!==void 0&&e._addNodeRef(this.cache,i.extensions[this.name].light)}}_loadLight(e){let n=this.parser,o="light:"+e,r=n.cache.get(o);if(r)return r;let i=n.json,l=((i.extensions&&i.extensions[this.name]||{}).lights||[])[e],u,f=new at(16777215);l.color!==void 0&&f.setRGB(l.color[0],l.color[1],l.color[2],Ft);let p=l.range!==void 0?l.range:0;switch(l.type){case"directional":u=new co(f),u.target.position.set(0,0,-1),u.add(u.target);break;case"point":u=new ui(f),u.distance=p;break;case"spot":u=new eu(f),u.distance=p,l.spot=l.spot||{},l.spot.innerConeAngle=l.spot.innerConeAngle!==void 0?l.spot.innerConeAngle:0,l.spot.outerConeAngle=l.spot.outerConeAngle!==void 0?l.spot.outerConeAngle:Math.PI/4,u.angle=l.spot.outerConeAngle,u.penumbra=1-l.spot.innerConeAngle/l.spot.outerConeAngle,u.target.position.set(0,0,-1),u.add(u.target);break;default:throw new Error("THREE.GLTFLoader: Unexpected light type: "+l.type)}return u.position.set(0,0,0),bn(u,l),l.intensity!==void 0&&(u.intensity=l.intensity),u.name=n.createUniqueName(l.name||"light_"+e),r=Promise.resolve(u),n.cache.add(o,r),r}getDependency(e,n){if(e==="light")return this._loadLight(n)}createNodeAttachment(e){let n=this,o=this.parser,i=o.json.nodes[e],c=(i.extensions&&i.extensions[this.name]||{}).light;return c===void 0?null:this._loadLight(c).then(function(l){return o._getNodeRef(n.cache,c,l)})}},na=class{constructor(){this.name=ke.KHR_MATERIALS_UNLIT}getMaterialType(){return St}extendParams(e,n,o){let r=[];e.color=new at(1,1,1),e.opacity=1;let i=n.pbrMetallicRoughness;if(i){if(Array.isArray(i.baseColorFactor)){let s=i.baseColorFactor;e.color.setRGB(s[0],s[1],s[2],Ft),e.opacity=s[3]}i.baseColorTexture!==void 0&&r.push(o.assignTexture(e,"map",i.baseColorTexture,zt))}return Promise.all(r)}},oa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_EMISSIVE_STRENGTH}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);return o===null||o.emissiveStrength!==void 0&&(n.emissiveIntensity=o.emissiveStrength),Promise.resolve()}},ra=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_CLEARCOAT}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];if(o.clearcoatFactor!==void 0&&(n.clearcoat=o.clearcoatFactor),o.clearcoatTexture!==void 0&&r.push(this.parser.assignTexture(n,"clearcoatMap",o.clearcoatTexture)),o.clearcoatRoughnessFactor!==void 0&&(n.clearcoatRoughness=o.clearcoatRoughnessFactor),o.clearcoatRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(n,"clearcoatRoughnessMap",o.clearcoatRoughnessTexture)),o.clearcoatNormalTexture!==void 0&&(r.push(this.parser.assignTexture(n,"clearcoatNormalMap",o.clearcoatNormalTexture)),o.clearcoatNormalTexture.scale!==void 0)){let i=o.clearcoatNormalTexture.scale;n.clearcoatNormalScale=new et(i,i)}return Promise.all(r)}},ia=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_DIFFUSE_ROUGHNESS}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return n.diffuseRoughness=o.diffuseRoughnessFactor!==void 0?o.diffuseRoughnessFactor:0,o.diffuseRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(n,"diffuseRoughnessMap",o.diffuseRoughnessTexture)),Promise.all(r)}},sa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_DISPERSION}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);return o===null||(n.dispersion=o.dispersion!==void 0?o.dispersion:0),Promise.resolve()}},aa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_IRIDESCENCE}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return o.iridescenceFactor!==void 0&&(n.iridescence=o.iridescenceFactor),o.iridescenceTexture!==void 0&&r.push(this.parser.assignTexture(n,"iridescenceMap",o.iridescenceTexture)),o.iridescenceIor!==void 0&&(n.iridescenceIOR=o.iridescenceIor),o.iridescenceThicknessMinimum!==void 0&&(n.iridescenceThicknessMinimum=o.iridescenceThicknessMinimum),o.iridescenceThicknessMaximum!==void 0&&(n.iridescenceThicknessMaximum=o.iridescenceThicknessMaximum),o.iridescenceThicknessTexture!==void 0&&r.push(this.parser.assignTexture(n,"iridescenceThicknessMap",o.iridescenceThicknessTexture)),Promise.all(r)}},ca=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_SHEEN}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];if(n.sheenColor=new at(0,0,0),n.sheenRoughness=0,n.sheen=1,o.sheenColorFactor!==void 0){let i=o.sheenColorFactor;n.sheenColor.setRGB(i[0],i[1],i[2],Ft)}return o.sheenRoughnessFactor!==void 0&&(n.sheenRoughness=o.sheenRoughnessFactor),o.sheenColorTexture!==void 0&&r.push(this.parser.assignTexture(n,"sheenColorMap",o.sheenColorTexture,zt)),o.sheenRoughnessTexture!==void 0&&r.push(this.parser.assignTexture(n,"sheenRoughnessMap",o.sheenRoughnessTexture)),Promise.all(r)}},la=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_TRANSMISSION}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return o.transmissionFactor!==void 0&&(n.transmission=o.transmissionFactor),o.transmissionTexture!==void 0&&r.push(this.parser.assignTexture(n,"transmissionMap",o.transmissionTexture)),Promise.all(r)}},ua=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_VOLUME}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];n.thickness=o.thicknessFactor!==void 0?o.thicknessFactor:0,o.thicknessTexture!==void 0&&r.push(this.parser.assignTexture(n,"thicknessMap",o.thicknessTexture)),n.attenuationDistance=o.attenuationDistance||1/0;let i=o.attenuationColor||[1,1,1];return n.attenuationColor=new at().setRGB(i[0],i[1],i[2],Ft),Promise.all(r)}},fa=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_IOR}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);return o===null||(n.ior=o.ior!==void 0?o.ior:1.5,n.ior===0&&(n.ior=1e3)),Promise.resolve()}},da=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_SPECULAR}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];n.specularIntensity=o.specularFactor!==void 0?o.specularFactor:1,o.specularTexture!==void 0&&r.push(this.parser.assignTexture(n,"specularIntensityMap",o.specularTexture));let i=o.specularColorFactor||[1,1,1];return n.specularColor=new at().setRGB(i[0],i[1],i[2],Ft),o.specularColorTexture!==void 0&&r.push(this.parser.assignTexture(n,"specularColorMap",o.specularColorTexture,zt)),Promise.all(r)}},pa=class{constructor(e){this.parser=e,this.name=ke.EXT_MATERIALS_BUMP}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return n.bumpScale=o.bumpFactor!==void 0?o.bumpFactor:1,o.bumpTexture!==void 0&&r.push(this.parser.assignTexture(n,"bumpMap",o.bumpTexture)),Promise.all(r)}},ha=class{constructor(e){this.parser=e,this.name=ke.KHR_MATERIALS_ANISOTROPY}getMaterialType(e){return ct(this.parser,e,this.name)!==null?bt:null}extendMaterialParams(e,n){let o=ct(this.parser,e,this.name);if(o===null)return Promise.resolve();let r=[];return o.anisotropyStrength!==void 0&&(n.anisotropy=o.anisotropyStrength),o.anisotropyRotation!==void 0&&(n.anisotropyRotation=o.anisotropyRotation),o.anisotropyTexture!==void 0&&r.push(this.parser.assignTexture(n,"anisotropyMap",o.anisotropyTexture)),Promise.all(r)}},ma=class{constructor(e){this.parser=e,this.name=ke.KHR_TEXTURE_BASISU}loadTexture(e){let n=this.parser,o=n.json,r=o.textures[e];if(!r.extensions||!r.extensions[this.name])return null;let i=r.extensions[this.name],s=n.options.ktx2Loader;if(!s){if(o.extensionsRequired&&o.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setKTX2Loader must be called before loading KTX2 textures");return null}return n.loadTextureImage(e,i.source,s)}},ga=class{constructor(e){this.parser=e,this.name=ke.EXT_TEXTURE_WEBP}loadTexture(e){let n=this.name,o=this.parser,r=o.json,i=r.textures[e];if(!i.extensions||!i.extensions[n])return null;let s=i.extensions[n],c=r.images[s.source],l=o.textureLoader;if(c.uri){let u=o.options.manager.getHandler(c.uri);u!==null&&(l=u)}return o.loadTextureImage(e,s.source,l)}},ya=class{constructor(e){this.parser=e,this.name=ke.EXT_TEXTURE_AVIF}loadTexture(e){let n=this.name,o=this.parser,r=o.json,i=r.textures[e];if(!i.extensions||!i.extensions[n])return null;let s=i.extensions[n],c=r.images[s.source],l=o.textureLoader;if(c.uri){let u=o.options.manager.getHandler(c.uri);u!==null&&(l=u)}return o.loadTextureImage(e,s.source,l)}},xi=class{constructor(e,n){this.name=n,this.parser=e}loadBufferView(e){let n=this.parser.json,o=n.bufferViews[e];if(o.extensions&&o.extensions[this.name]){let r=o.extensions[this.name],i=this.parser.getDependency("buffer",r.buffer),s=this.parser.options.meshoptDecoder;if(!s||!s.supported){if(n.extensionsRequired&&n.extensionsRequired.indexOf(this.name)>=0)throw new Error("THREE.GLTFLoader: setMeshoptDecoder must be called before loading compressed files");return null}return i.then(function(c){let l=r.byteOffset||0,u=r.byteLength||0,f=r.count,p=r.byteStride,h=new Uint8Array(c,l,u);return s.decodeGltfBufferAsync?s.decodeGltfBufferAsync(f,p,h,r.mode,r.filter).then(function(m){return m.buffer}):s.ready.then(function(){let m=new ArrayBuffer(f*p);return s.decodeGltfBuffer(new Uint8Array(m),f,p,h,r.mode,r.filter),m})})}else return null}},ba=class{constructor(e){this.name=ke.EXT_MESH_GPU_INSTANCING,this.parser=e}createNodeMesh(e){let n=this.parser.json,o=n.nodes[e];if(!o.extensions||!o.extensions[this.name]||o.mesh===void 0)return null;let r=n.meshes[o.mesh];for(let u of r.primitives)if(u.mode!==Qt.TRIANGLES&&u.mode!==Qt.TRIANGLE_STRIP&&u.mode!==Qt.TRIANGLE_FAN&&u.mode!==void 0)return null;let s=o.extensions[this.name].attributes,c=[],l={};for(let u in s)c.push(this.parser.getDependency("accessor",s[u]).then(f=>(l[u]=f,l[u])));return c.length<1?null:(c.push(this.parser.createNodeMesh(e)),Promise.all(c).then(u=>{let f=u.pop(),p=f.isGroup?f.children:[f],h=u[0].count,m=[];for(let y of p){let g=new Tt,E=new k,x=new mt,T=new k(1,1,1),S=new ii(y.geometry,y.material,h);for(let _=0;_<h;_++)l.TRANSLATION&&E.fromBufferAttribute(l.TRANSLATION,_),l.ROTATION&&x.fromBufferAttribute(l.ROTATION,_),l.SCALE&&T.fromBufferAttribute(l.SCALE,_),S.setMatrixAt(_,g.compose(E,x,T));let M=null;for(let _ in l)if(_==="_COLOR_0"){let I=l[_];S.instanceColor=new ri(I.array,I.itemSize,I.normalized)}else if(_!=="TRANSLATION"&&_!=="ROTATION"&&_!=="SCALE"){if(M===null){let L=S.geometry;M=new Vt,M.name=L.name;for(let z in L.attributes)M.setAttribute(z,L.attributes[z]);for(let z in L.morphAttributes)M.morphAttributes[z]=L.morphAttributes[z];L.index!==null&&M.setIndex(L.index),M.morphTargetsRelative=L.morphTargetsRelative;for(let z of L.groups)M.addGroup(z.start,z.count,z.materialIndex);L.boundingBox!==null&&(M.boundingBox=L.boundingBox.clone()),L.boundingSphere!==null&&(M.boundingSphere=L.boundingSphere.clone()),M.drawRange.start=L.drawRange.start,M.drawRange.count=L.drawRange.count,M.userData=Object.assign({},L.userData),S.geometry=M}let I=l[_];M.setAttribute(_,new ri(I.array,I.itemSize,I.normalized))}ar.prototype.copy.call(S,y),this.parser.assignFinalMaterial(S),m.push(S)}return f.isGroup?(f.clear(),f.add(...m),f):m[0]}))}},Wu="glTF",pr=12,zu={JSON:1313821514,BIN:5130562},xa=class{constructor(e){this.name=ke.KHR_BINARY_GLTF,this.content=null,this.body=null;let n=new DataView(e,0,pr),o=new TextDecoder;if(this.header={magic:o.decode(new Uint8Array(e.slice(0,4))),version:n.getUint32(4,!0),length:n.getUint32(8,!0)},this.header.magic!==Wu)throw new Error("THREE.GLTFLoader: Unsupported glTF-Binary header.");if(this.header.version<2)throw new Error("THREE.GLTFLoader: Legacy binary file detected.");let r=this.header.length-pr,i=new DataView(e,pr),s=0;for(;s<r;){let c=i.getUint32(s,!0);s+=4;let l=i.getUint32(s,!0);if(s+=4,l===zu.JSON){let u=new Uint8Array(e,pr+s,c);this.content=o.decode(u)}else if(l===zu.BIN){let u=pr+s;this.body=e.slice(u,u+c)}s+=c}if(this.content===null)throw new Error("THREE.GLTFLoader: JSON content not found.")}},wa=class{constructor(e,n){if(!n)throw new Error("THREE.GLTFLoader: No DRACOLoader instance provided.");this.name=ke.KHR_DRACO_MESH_COMPRESSION,this.json=e,this.dracoLoader=n,this.dracoLoader.preload()}decodePrimitive(e,n){let o=this.json,r=this.dracoLoader,i=e.extensions[this.name].bufferView,s=e.extensions[this.name].attributes,c={},l={},u={};for(let f in s){let p=Ta[f]||f.toLowerCase();c[p]=s[f]}for(let f in e.attributes){let p=Ta[f]||f.toLowerCase();if(s[f]!==void 0){let h=o.accessors[e.attributes[f]],m=Ho[h.componentType];u[p]=m.name,l[p]=h.normalized===!0}}return n.getDependency("bufferView",i).then(function(f){return new Promise(function(p,h){r.decodeDracoFile(f,function(m){for(let y in m.attributes){let g=m.attributes[y],E=l[y];E!==void 0&&(g.normalized=E)}p(m)},c,u,Ft,h)})})}},Ea=class{constructor(){this.name=ke.KHR_TEXTURE_TRANSFORM}extendTexture(e,n){if((n.texCoord===void 0||n.texCoord===e.channel)&&n.offset===void 0&&n.rotation===void 0&&n.scale===void 0)return e;if(e=e.clone(),n.texCoord!==void 0&&(e.channel=n.texCoord),n.offset!==void 0&&e.offset.fromArray(n.offset),n.rotation!==void 0&&(e.rotation=n.rotation),n.scale!==void 0&&e.repeat.fromArray(n.scale),n.rotation!==void 0){let o=Math.cos(e.rotation),r=Math.sin(e.rotation);e.matrix.set(e.repeat.x*o,e.repeat.y*r,e.offset.x,-e.repeat.x*r,e.repeat.y*o,e.offset.y,0,0,1),e.matrixAutoUpdate=!1}return e.needsUpdate=!0,e}},va=class{constructor(){this.name=ke.KHR_MESH_QUANTIZATION}},wi=class extends Zl{constructor(e,n,o,r){super(e,n,o,r)}copySampleValue_(e){let n=this.resultBuffer,o=this.sampleValues,r=this.valueSize,i=e*r*3+r;for(let s=0;s!==r;s++)n[s]=o[i+s];return n}interpolate_(e,n,o,r){let i=this.resultBuffer,s=this.sampleValues,c=this.valueSize,l=c*2,u=c*3,f=r-n,p=(o-n)/f,h=p*p,m=h*p,y=e*u,g=y-u,E=-2*m+3*h,x=m-h,T=1-E,S=x-h+p;for(let M=0;M!==c;M++){let _=s[g+M+c],I=s[g+M+l]*f,L=s[y+M+c],z=s[y+M]*f;i[M]=T*_+S*I+E*L+x*z}return i}},Sh=new mt,Ma=class extends wi{interpolate_(e,n,o,r){let i=super.interpolate_(e,n,o,r);return Sh.fromArray(i).normalize().toArray(i),i}},Qt={FLOAT:5126,FLOAT_MAT3:35675,FLOAT_MAT4:35676,FLOAT_VEC2:35664,FLOAT_VEC3:35665,FLOAT_VEC4:35666,LINEAR:9729,REPEAT:10497,SAMPLER_2D:35678,POINTS:0,LINES:1,LINE_LOOP:2,LINE_STRIP:3,TRIANGLES:4,TRIANGLE_STRIP:5,TRIANGLE_FAN:6,UNSIGNED_BYTE:5121,UNSIGNED_SHORT:5123},Ho={5120:Int8Array,5121:Uint8Array,5122:Int16Array,5123:Uint16Array,5125:Uint32Array,5126:Float32Array},Fu={9728:Ro,9729:Pn,9984:kl,9985:Cl,9986:Pl,9987:Ds},Vu={33071:_l,33648:Rl,10497:yn},Qs={SCALAR:1,VEC2:2,VEC3:3,VEC4:4,MAT2:4,MAT3:9,MAT4:16},Ta={POSITION:"position",NORMAL:"normal",TANGENT:"tangent",TEXCOORD_0:"uv",TEXCOORD_1:"uv1",TEXCOORD_2:"uv2",TEXCOORD_3:"uv3",COLOR_0:"color",WEIGHTS_0:"skinWeight",JOINTS_0:"skinIndex"},jn={scale:"scale",translation:"position",rotation:"quaternion",weights:"morphTargetInfluences"},Ah={CUBICSPLINE:void 0,LINEAR:Is,STEP:Il},Js={OPAQUE:"OPAQUE",MASK:"MASK",BLEND:"BLEND"};function _h(t){return t.DefaultMaterial===void 0&&(t.DefaultMaterial=new Ot({color:16777215,emissive:0,metalness:1,roughness:1,transparent:!1,depthTest:!0,side:or})),t.DefaultMaterial}function lo(t,e,n){for(let o in n.extensions)t[o]===void 0&&(e.userData.gltfExtensions=e.userData.gltfExtensions||{},e.userData.gltfExtensions[o]=n.extensions[o])}function bn(t,e){e.extras!==void 0&&(typeof e.extras=="object"?Object.assign(t.userData,e.extras):console.warn("THREE.GLTFLoader: Ignoring primitive type .extras, "+e.extras))}function Rh(t,e,n){let o=!1,r=!1,i=!1;for(let u=0,f=e.length;u<f;u++){let p=e[u];if(p.POSITION!==void 0&&(o=!0),p.NORMAL!==void 0&&(r=!0),p.COLOR_0!==void 0&&(i=!0),o&&r&&i)break}if(!o&&!r&&!i)return Promise.resolve(t);let s=[],c=[],l=[];for(let u=0,f=e.length;u<f;u++){let p=e[u];if(o){let h=p.POSITION!==void 0?n.getDependency("accessor",p.POSITION):t.attributes.position;s.push(h)}if(r){let h=p.NORMAL!==void 0?n.getDependency("accessor",p.NORMAL):t.attributes.normal;c.push(h)}if(i){let h=p.COLOR_0!==void 0?n.getDependency("accessor",p.COLOR_0):t.attributes.color;l.push(h)}}return Promise.all([Promise.all(s),Promise.all(c),Promise.all(l)]).then(function(u){let f=u[0],p=u[1],h=u[2];return o&&(t.morphAttributes.position=f),r&&(t.morphAttributes.normal=p),i&&(t.morphAttributes.color=h),t.morphTargetsRelative=!0,t})}function kh(t,e){if(t.updateMorphTargets(),e.weights!==void 0)for(let n=0,o=e.weights.length;n<o;n++)t.morphTargetInfluences[n]=e.weights[n];if(e.extras&&Array.isArray(e.extras.targetNames)){let n=e.extras.targetNames;if(t.morphTargetInfluences.length===n.length){t.morphTargetDictionary={};for(let o=0,r=n.length;o<r;o++)t.morphTargetDictionary[n[o]]=o}else console.warn("THREE.GLTFLoader: Invalid extras.targetNames length. Ignoring names.")}}function Ph(t){let e,n=t.extensions&&t.extensions[ke.KHR_DRACO_MESH_COMPRESSION];if(n?e="draco:"+n.bufferView+":"+n.indices+":"+ea(n.attributes):e=t.indices+":"+ea(t.attributes)+":"+t.mode,t.targets!==void 0)for(let o=0,r=t.targets.length;o<r;o++)e+=":"+ea(t.targets[o]);return e}function ea(t){let e="",n=Object.keys(t).sort();for(let o=0,r=n.length;o<r;o++)e+=n[o]+":"+t[n[o]]+";";return e}function Sa(t){switch(t){case Int8Array:return 1/127;case Uint8Array:return 1/255;case Int16Array:return 1/32767;case Uint16Array:return 1/65535;default:throw new Error("THREE.GLTFLoader: Unsupported normalized accessor component type.")}}function Ch(t){return t.search(/\.jpe?g($|\?)/i)>0||t.search(/^data\:image\/jpeg/)===0?"image/jpeg":t.search(/\.webp($|\?)/i)>0||t.search(/^data\:image\/webp/)===0?"image/webp":t.search(/\.ktx2($|\?)/i)>0||t.search(/^data\:image\/ktx2/)===0?"image/ktx2":"image/png"}var Dh=new Tt,Aa=class{constructor(e={},n={}){this.json=e,this.extensions={},this.plugins={},this.options=n,this.cache=new Th,this.associations=new Map,this.primitiveCache={},this.nodeCache={},this.meshCache={refs:{},uses:{}},this.cameraCache={refs:{},uses:{}},this.lightCache={refs:{},uses:{}},this.sourceCache={},this.textureCache={},this.nodeNamesUsed={};let o=!1,r=-1,i=!1,s=-1;if(typeof navigator<"u"&&typeof navigator.userAgent<"u"){let c=navigator.userAgent;o=/^((?!chrome|android).)*safari/i.test(c)===!0;let l=c.match(/Version\/(\d+)/);r=o&&l?parseInt(l[1],10):-1,i=c.indexOf("Firefox")>-1,s=i?c.match(/Firefox\/([0-9]+)\./)[1]:-1}typeof createImageBitmap>"u"||o&&r<17||i&&s<98?(this.textureLoader=new ci(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)):(this.textureLoader=new ou(this.options.manager),this.textureLoader.setPriority(this.options.priority),this.textureLoader.setCache(this.options.cache)),this.textureLoader.setCrossOrigin(this.options.crossOrigin),this.textureLoader.setWithCredentials(this.options.withCredentials),this.textureLoader.setRequestHeader(this.options.requestHeader),this.fileLoader=new Vs(this.options.manager),this.fileLoader.setPriority(this.options.priority),this.fileLoader.setCache(this.options.cache),this.fileLoader.setResponseType("arraybuffer"),(this.options.withCredentials||this.options.crossOrigin==="use-credentials")&&this.fileLoader.setWithCredentials(!0)}setExtensions(e){this.extensions=e}setPlugins(e){this.plugins=e}parse(e,n){let o=this,r=this.json,i=this.extensions;this.cache.removeAll(),this.nodeCache={},this._invokeAll(function(s){return s._markDefs&&s._markDefs()}),Promise.all(this._invokeAll(function(s){return s.beforeRoot&&s.beforeRoot()})).then(function(){return Promise.all([o.getDependencies("scene"),o.getDependencies("animation"),o.getDependencies("camera")])}).then(function(s){let c={scene:s[0][r.scene||0],scenes:s[0],animations:s[1],cameras:s[2],asset:r.asset,parser:o,userData:{}};return lo(i,c,r),bn(c,r),Promise.all(o._invokeAll(function(l){return l.afterRoot&&l.afterRoot(c)})).then(function(){for(let l of c.scenes)l.updateMatrixWorld();e(c)})}).catch(n)}_markDefs(){let e=this.json.nodes||[],n=this.json.skins||[],o=this.json.meshes||[];for(let r=0,i=n.length;r<i;r++){let s=n[r].joints;for(let c=0,l=s.length;c<l;c++)e[s[c]].isBone=!0}for(let r=0,i=e.length;r<i;r++){let s=e[r];s.mesh!==void 0&&(this._addNodeRef(this.meshCache,s.mesh),s.skin!==void 0&&(o[s.mesh].isSkinnedMesh=!0)),s.camera!==void 0&&this._addNodeRef(this.cameraCache,s.camera)}}_addNodeRef(e,n){n!==void 0&&(e.refs[n]===void 0&&(e.refs[n]=e.uses[n]=0),e.refs[n]++)}_getNodeRef(e,n,o){if(e.refs[n]<=1)return o;let r=o.clone(),i=(s,c)=>{let l=this.associations.get(s);l!=null&&this.associations.set(c,l);for(let[u,f]of s.children.entries())i(f,c.children[u])};return i(o,r),r.name+="_instance_"+e.uses[n]++,r}_invokeOne(e){let n=Object.values(this.plugins);n.push(this);for(let o=0;o<n.length;o++){let r=e(n[o]);if(r)return r}return null}_invokeAll(e){let n=Object.values(this.plugins);n.unshift(this);let o=[];for(let r=0;r<n.length;r++){let i=e(n[r]);i&&o.push(i)}return o}getDependency(e,n){let o=e+":"+n,r=this.cache.get(o);if(!r){switch(e){case"scene":r=this.loadScene(n);break;case"node":r=this._invokeOne(function(i){return i.loadNode&&i.loadNode(n)});break;case"mesh":r=this._invokeOne(function(i){return i.loadMesh&&i.loadMesh(n)});break;case"accessor":r=this.loadAccessor(n);break;case"bufferView":r=this._invokeOne(function(i){return i.loadBufferView&&i.loadBufferView(n)});break;case"buffer":r=this.loadBuffer(n);break;case"material":r=this._invokeOne(function(i){return i.loadMaterial&&i.loadMaterial(n)});break;case"texture":r=this._invokeOne(function(i){return i.loadTexture&&i.loadTexture(n)});break;case"skin":r=this.loadSkin(n);break;case"animation":r=this._invokeOne(function(i){return i.loadAnimation&&i.loadAnimation(n)});break;case"camera":r=this.loadCamera(n);break;default:if(r=this._invokeOne(function(i){return i!=this&&i.getDependency&&i.getDependency(e,n)}),!r)throw new Error("Unknown type: "+e);break}this.cache.add(o,r)}return r}getDependencies(e){let n=this.cache.get(e);if(!n){let o=this,r=this.json[e+(e==="mesh"?"es":"s")]||[];n=Promise.all(r.map(function(i,s){return o.getDependency(e,s)})),this.cache.add(e,n)}return n}loadBuffer(e){let n=this.json.buffers[e],o=this.fileLoader;if(n.type&&n.type!=="arraybuffer")throw new Error("THREE.GLTFLoader: "+n.type+" buffer type is not supported.");if(n.uri===void 0&&e===0)return Promise.resolve(this.extensions[ke.KHR_BINARY_GLTF].body);let r=this.options;return new Promise(function(i,s){o.load(Do.resolveURL(n.uri,r.path),i,void 0,function(){s(new Error('THREE.GLTFLoader: Failed to load buffer "'+n.uri+'".'))})})}loadBufferView(e){let n=this.json.bufferViews[e];return this.getDependency("buffer",n.buffer).then(function(o){let r=n.byteLength||0,i=n.byteOffset||0;return o.slice(i,i+r)})}loadAccessor(e){let n=this,o=this.json,r=this.json.accessors[e];if(r.bufferView===void 0&&r.sparse===void 0){let s=Qs[r.type],c=Ho[r.componentType],l=r.normalized===!0,u=new c(r.count*s);return Promise.resolve(new yt(u,s,l))}let i=[];return r.bufferView!==void 0?i.push(this.getDependency("bufferView",r.bufferView)):i.push(null),r.sparse!==void 0&&(i.push(this.getDependency("bufferView",r.sparse.indices.bufferView)),i.push(this.getDependency("bufferView",r.sparse.values.bufferView))),Promise.all(i).then(function(s){let c=s[0],l=Qs[r.type],u=Ho[r.componentType],f=u.BYTES_PER_ELEMENT,p=f*l,h=r.byteOffset||0,m=r.bufferView!==void 0?o.bufferViews[r.bufferView].byteStride:void 0,y=r.normalized===!0,g,E;if(m&&m!==p){let x=Math.floor(h/m),T="InterleavedBuffer:"+r.bufferView+":"+r.componentType+":"+x+":"+r.count,S=n.cache.get(T);S||(g=new u(c,x*m,r.count*m/f),S=new Os(g,m/f),n.cache.add(T,S)),E=new cn(S,l,h%m/f,y)}else c===null?g=new u(r.count*l):g=new u(c,h,r.count*l),E=new yt(g,l,y);if(r.sparse!==void 0){let x=Qs.SCALAR,T=Ho[r.sparse.indices.componentType],S=r.sparse.indices.byteOffset||0,M=r.sparse.values.byteOffset||0,_=new T(s[1],S,r.sparse.count*x),I=new u(s[2],M,r.sparse.count*l);c!==null&&(E=new yt(E.array.slice(),E.itemSize,E.normalized)),E.normalized=!1;for(let L=0,z=_.length;L<z;L++){let P=_[L];if(E.setX(P,I[L*l]),l>=2&&E.setY(P,I[L*l+1]),l>=3&&E.setZ(P,I[L*l+2]),l>=4&&E.setW(P,I[L*l+3]),l>=5)throw new Error("THREE.GLTFLoader: Unsupported itemSize in sparse BufferAttribute.")}E.normalized=y}return E})}loadTexture(e){let n=this.json,o=this.options,i=n.textures[e].source,s=n.images[i],c=this.textureLoader;if(s.uri){let l=o.manager.getHandler(s.uri);l!==null&&(c=l)}return this.loadTextureImage(e,i,c)}loadTextureImage(e,n,o){let r=this,i=this.json,s=i.textures[e],c=i.images[n],l=(c.uri||c.bufferView)+":"+s.sampler;if(this.textureCache[l])return this.textureCache[l];let u=this.loadImageSource(n,o).then(function(f){f.flipY=!1,f.name=s.name||c.name||"",f.name===""&&typeof c.uri=="string"&&c.uri.startsWith("data:image/")===!1&&(f.name=c.uri);let h=(i.samplers||{})[s.sampler]||{};return f.magFilter=Fu[h.magFilter]||Pn,f.minFilter=Fu[h.minFilter]||Ds,f.wrapS=Vu[h.wrapS]||yn,f.wrapT=Vu[h.wrapT]||yn,f.generateMipmaps=!f.isCompressedTexture&&f.minFilter!==Ro&&f.minFilter!==Pn,r.associations.set(f,{textures:e}),f}).catch(function(){return null});return this.textureCache[l]=u,u}loadImageSource(e,n){let o=this,r=this.json,i=this.options;if(this.sourceCache[e]!==void 0)return this.sourceCache[e].then(h=>h.clone());let s=r.images[e],c=self.URL||self.webkitURL,l=s.uri||"",u=!1,f;if(n.isKTX2Loader===!0&&s.bufferView!==void 0)f=o.getDependency("bufferView",s.bufferView).then(function(h){return new Promise(function(m,y){n.parse(h,m,y)})});else{if(s.bufferView!==void 0)l=o.getDependency("bufferView",s.bufferView).then(function(h){u=!0;let m=new Blob([h],{type:s.mimeType});return l=c.createObjectURL(m),l});else if(s.uri===void 0)throw new Error("THREE.GLTFLoader: Image "+e+" is missing URI and bufferView");f=Promise.resolve(l).then(function(h){return new Promise(function(m,y){let g=m;n.isImageBitmapLoader===!0&&(g=function(E){let x=new Hs(E);x.needsUpdate=!0,m(x)}),n.load(Do.resolveURL(h,i.path),g,void 0,y)})})}let p=f.then(function(h){return u===!0&&c.revokeObjectURL(l),bn(h,s),h.userData.mimeType=s.mimeType||Ch(s.uri),h}).catch(function(h){throw console.error("THREE.GLTFLoader: Couldn't load texture",l),h});return this.sourceCache[e]=p,p}assignTexture(e,n,o,r){let i=this;return this.getDependency("texture",o.index).then(function(s){if(!s)return null;if(o.texCoord!==void 0&&o.texCoord>0&&(s=s.clone(),s.channel=o.texCoord),i.extensions[ke.KHR_TEXTURE_TRANSFORM]){let c=o.extensions!==void 0?o.extensions[ke.KHR_TEXTURE_TRANSFORM]:void 0;if(c){let l=i.associations.get(s);s=i.extensions[ke.KHR_TEXTURE_TRANSFORM].extendTexture(s,c),i.associations.set(s,l)}}return r!==void 0&&(s.colorSpace=r),e[n]=s,s})}assignFinalMaterial(e){let n=e.geometry,o=e.material,r=n.attributes.tangent===void 0,i=n.attributes.color!==void 0,s=n.attributes.normal===void 0;if(e.isPoints){let c="PointsMaterial:"+o.uuid,l=this.cache.get(c);l||(l=new jl,oi.prototype.copy.call(l,o),l.color.copy(o.color),l.map=o.map,l.sizeAttenuation=!1,this.cache.add(c,l)),o=l}else if(e.isLine){let c="LineBasicMaterial:"+o.uuid,l=this.cache.get(c);l||(l=new Vl,oi.prototype.copy.call(l,o),l.color.copy(o.color),l.map=o.map,this.cache.add(c,l)),o=l}if(r||i||s){let c="ClonedMaterial:"+o.uuid+":";r&&(c+="derivative-tangents:"),i&&(c+="vertex-colors:"),s&&(c+="flat-shading:");let l=this.cache.get(c);l||(l=o.clone(),i&&(l.vertexColors=!0),s&&(l.flatShading=!0),r&&(l.normalScale&&(l.normalScale.y*=-1),l.clearcoatNormalScale&&(l.clearcoatNormalScale.y*=-1)),this.cache.add(c,l),this.associations.set(l,this.associations.get(o))),o=l}e.material=o}getMaterialType(){return Ot}loadMaterial(e){let n=this,o=this.json,r=this.extensions,i=o.materials[e],s,c={},l=i.extensions||{},u=[];if(l[ke.KHR_MATERIALS_UNLIT]){let p=r[ke.KHR_MATERIALS_UNLIT];s=p.getMaterialType(),u.push(p.extendParams(c,i,n))}else{let p=i.pbrMetallicRoughness||{};if(c.color=new at(1,1,1),c.opacity=1,Array.isArray(p.baseColorFactor)){let h=p.baseColorFactor;c.color.setRGB(h[0],h[1],h[2],Ft),c.opacity=h[3]}p.baseColorTexture!==void 0&&u.push(n.assignTexture(c,"map",p.baseColorTexture,zt)),c.metalness=p.metallicFactor!==void 0?p.metallicFactor:1,c.roughness=p.roughnessFactor!==void 0?p.roughnessFactor:1,p.metallicRoughnessTexture!==void 0&&(u.push(n.assignTexture(c,"metalnessMap",p.metallicRoughnessTexture)),u.push(n.assignTexture(c,"roughnessMap",p.metallicRoughnessTexture))),s=this._invokeOne(function(h){return h.getMaterialType&&h.getMaterialType(e)}),u.push(Promise.all(this._invokeAll(function(h){return h.extendMaterialParams&&h.extendMaterialParams(e,c)})))}i.doubleSided===!0&&(c.side=Mt);let f=i.alphaMode||Js.OPAQUE;if(f===Js.BLEND?(c.transparent=!0,c.depthWrite=!1):(c.transparent=!1,f===Js.MASK&&(c.alphaTest=i.alphaCutoff!==void 0?i.alphaCutoff:.5)),i.normalTexture!==void 0&&s!==St&&(u.push(n.assignTexture(c,"normalMap",i.normalTexture)),c.normalScale=new et(1,1),i.normalTexture.scale!==void 0)){let p=i.normalTexture.scale;c.normalScale.set(p,p)}if(i.occlusionTexture!==void 0&&s!==St&&(u.push(n.assignTexture(c,"aoMap",i.occlusionTexture)),i.occlusionTexture.strength!==void 0&&(c.aoMapIntensity=i.occlusionTexture.strength)),i.emissiveFactor!==void 0&&s!==St){let p=i.emissiveFactor;c.emissive=new at().setRGB(p[0],p[1],p[2],Ft)}return i.emissiveTexture!==void 0&&s!==St&&u.push(n.assignTexture(c,"emissiveMap",i.emissiveTexture,zt)),Promise.all(u).then(function(){let p=new s(c);return i.name&&(p.name=i.name),bn(p,i),n.associations.set(p,{materials:e}),i.extensions&&lo(r,p,i),p})}createUniqueName(e){let n=ru.sanitizeNodeName(e||"");return n in this.nodeNamesUsed?n+"_"+ ++this.nodeNamesUsed[n]:(this.nodeNamesUsed[n]=0,n)}loadGeometries(e){let n=this,o=this.extensions,r=this.primitiveCache;function i(c){return o[ke.KHR_DRACO_MESH_COMPRESSION].decodePrimitive(c,n).then(function(l){return Uu(l,c,n)})}let s=[];for(let c=0,l=e.length;c<l;c++){let u=e[c],f=Ph(u),p=r[f];if(p)s.push(p.promise);else{let h;u.extensions&&u.extensions[ke.KHR_DRACO_MESH_COMPRESSION]?h=i(u):h=Uu(new Vt,u,n),u.mode===Qt.TRIANGLE_STRIP?h=h.then(m=>Ys(m,ti)):u.mode===Qt.TRIANGLE_FAN&&(h=h.then(m=>Ys(m,sr))),r[f]={primitive:u,promise:h},s.push(h)}}return Promise.all(s)}loadMesh(e){let n=this,o=this.json,r=this.extensions,i=o.meshes[e],s=i.primitives,c=[];for(let l=0,u=s.length;l<u;l++){let f=s[l].material===void 0?_h(this.cache):this.getDependency("material",s[l].material);c.push(f)}return c.push(n.loadGeometries(s)),Promise.all(c).then(async function(l){let u=l.slice(0,l.length-1),f=l[l.length-1],p=[];for(let m=0,y=f.length;m<y;m++){let g=f[m],E=s[m],x,T=u[m];if(E.mode===Qt.TRIANGLES||E.mode===Qt.TRIANGLE_STRIP||E.mode===Qt.TRIANGLE_FAN||E.mode===void 0){let S=i.isSkinnedMesh===!0,M=g.hasAttribute("skinIndex")&&g.hasAttribute("skinWeight");S&&M===!1&&console.warn("THREE.GLTFLoader: Missing skinIndex or skinWeight attributes. Skinning disabled."),x=S&&M?new Bl(g,T):new We(g,T),x.isSkinnedMesh===!0&&x.normalizeSkinWeights()}else if(E.mode===Qt.LINES)x=new Wl(g,T);else if(E.mode===Qt.LINE_STRIP)x=new Ul(g,T);else if(E.mode===Qt.LINE_LOOP)x=new Gl(g,T);else if(E.mode===Qt.POINTS)x=new ql(g,T);else throw new Error("THREE.GLTFLoader: Primitive mode unsupported: "+E.mode);Object.keys(x.geometry.morphAttributes).length>0&&kh(x,i),x.name=n.createUniqueName(i.name||"mesh_"+e),bn(x,i),E.extensions&&lo(r,x,E),n.assignFinalMaterial(x),p.push(x)}for(let m=0,y=p.length;m<y;m++)n.associations.set(p[m],{meshes:e,primitives:m});if(p.length===1)return i.extensions&&lo(r,p[0],i),p[0];let h=new je;i.extensions&&lo(r,h,i),n.associations.set(h,{meshes:e});for(let m=0,y=p.length;m<y;m++)h.add(p[m]);return h})}loadCamera(e){let n,o=this.json.cameras[e],r=o[o.type];if(!r){console.warn("THREE.GLTFLoader: Missing camera parameters.");return}return o.type==="perspective"?n=new li(Cn.radToDeg(r.yfov),r.aspectRatio||1,r.znear||1,r.zfar||2e6):o.type==="orthographic"&&(n=new Co(-r.xmag,r.xmag,r.ymag,-r.ymag,r.znear,r.zfar)),o.name&&(n.name=this.createUniqueName(o.name)),bn(n,o),Promise.resolve(n)}loadSkin(e){let n=this.json.skins[e],o=[];for(let r=0,i=n.joints.length;r<i;r++)o.push(this._loadNodeShallow(n.joints[r]));return n.inverseBindMatrices!==void 0?o.push(this.getDependency("accessor",n.inverseBindMatrices)):o.push(null),Promise.all(o).then(function(r){let i=r.pop(),s=r,c=[],l=[];for(let u=0,f=s.length;u<f;u++){let p=s[u];if(p){c.push(p);let h=new Tt;i!==null&&h.fromArray(i.array,u*16),l.push(h)}else console.warn('THREE.GLTFLoader: Joint "%s" could not be found.',n.joints[u])}return new Fl(c,l)})}loadAnimation(e){let n=this.json,o=this,r=n.animations[e],i=r.name?r.name:"animation_"+e,s=[],c=[],l=[],u=[],f=[];for(let p=0,h=r.channels.length;p<h;p++){let m=r.channels[p],y=r.samplers[m.sampler],g=m.target,E=g.node,x=r.parameters!==void 0?r.parameters[y.input]:y.input,T=r.parameters!==void 0?r.parameters[y.output]:y.output;g.node!==void 0&&(s.push(this.getDependency("node",E)),c.push(this.getDependency("accessor",x)),l.push(this.getDependency("accessor",T)),u.push(y),f.push(g))}return Promise.all([Promise.all(s),Promise.all(c),Promise.all(l),Promise.all(u),Promise.all(f)]).then(function(p){let h=p[0],m=p[1],y=p[2],g=p[3],E=p[4],x=[];for(let S=0,M=h.length;S<M;S++){let _=h[S],I=m[S],L=y[S],z=g[S],P=E[S];if(_===void 0)continue;_.updateMatrix&&_.updateMatrix();let V=o._createAnimationTracks(_,I,L,z,P);if(V)for(let C=0;C<V.length;C++)x.push(V[C])}let T=new Yl(i,void 0,x);return bn(T,r),T})}createNodeMesh(e){let n=this.json,o=this,r=n.nodes[e];return r.mesh===void 0?null:o.getDependency("mesh",r.mesh).then(function(i){let s=o._getNodeRef(o.meshCache,r.mesh,i);return r.weights!==void 0&&s.traverse(function(c){if(c.isMesh)for(let l=0,u=r.weights.length;l<u;l++)c.morphTargetInfluences[l]=r.weights[l]}),s})}loadNode(e){let n=this.json,o=this,r=n.nodes[e],i=o._loadNodeShallow(e),s=[],c=r.children||[];for(let u=0,f=c.length;u<f;u++)s.push(o.getDependency("node",c[u]));let l=r.skin===void 0?Promise.resolve(null):o.getDependency("skin",r.skin);return Promise.all([i,Promise.all(s),l]).then(function(u){let f=u[0],p=u[1],h=u[2];h!==null&&f.traverse(function(m){m.isSkinnedMesh&&m.bind(h,Dh)});for(let m=0,y=p.length;m<y;m++)f.add(p[m]);if(f.userData.pivot!==void 0&&p.length>0){let m=f.userData.pivot,y=p[0];f.pivot=new k().fromArray(m),f.position.x-=m[0],f.position.y-=m[1],f.position.z-=m[2],y.position.set(0,0,0),delete f.userData.pivot}return f})}_loadNodeShallow(e){let n=this.json,o=this.extensions,r=this;if(this.nodeCache[e]!==void 0)return this.nodeCache[e];let i=n.nodes[e],s=i.name?r.createUniqueName(i.name):"",c=[],l=r._invokeOne(function(u){return u.createNodeMesh&&u.createNodeMesh(e)});return l&&c.push(l),i.camera!==void 0&&c.push(r.getDependency("camera",i.camera).then(function(u){return r._getNodeRef(r.cameraCache,i.camera,u)})),r._invokeAll(function(u){return u.createNodeAttachment&&u.createNodeAttachment(e)}).forEach(function(u){c.push(u)}),this.nodeCache[e]=Promise.all(c).then(function(u){let f;if(i.isBone===!0?f=new zl:u.length>1?f=new je:u.length===1?f=u[0]:f=new ar,f!==u[0])for(let p=0,h=u.length;p<h;p++)f.add(u[p]);if(i.name&&(f.userData.name=i.name,f.name=s),bn(f,i),i.extensions&&lo(o,f,i),i.matrix!==void 0){let p=new Tt;p.fromArray(i.matrix),f.applyMatrix4(p)}else i.translation!==void 0&&f.position.fromArray(i.translation),i.rotation!==void 0&&f.quaternion.fromArray(i.rotation),i.scale!==void 0&&f.scale.fromArray(i.scale);if(!r.associations.has(f))r.associations.set(f,{});else if(i.mesh!==void 0&&r.meshCache.refs[i.mesh]>1){let p=r.associations.get(f);r.associations.set(f,{...p})}return r.associations.get(f).nodes=e,f}),this.nodeCache[e]}loadScene(e){let n=this.extensions,o=this.json.scenes[e],r=this,i=new je;o.name&&(i.name=r.createUniqueName(o.name)),bn(i,o),o.extensions&&lo(n,i,o);let s=o.nodes||[],c=[];for(let l=0,u=s.length;l<u;l++)c.push(r.getDependency("node",s[l]));return Promise.all(c).then(function(l){for(let f=0,p=l.length;f<p;f++){let h=l[f];h.parent!==null?i.add(Nu(h)):i.add(h)}let u=f=>{let p=new Map;for(let[h,m]of r.associations)(h instanceof oi||h instanceof Hs)&&p.set(h,m);return f.traverse(h=>{let m=r.associations.get(h);m!=null&&p.set(h,m)}),p};return r.associations=u(i),i})}_createAnimationTracks(e,n,o,r,i){let s=[],c=e.name?e.name:e.uuid,l=[];function u(m){m.morphTargetInfluences&&l.push(m.name?m.name:m.uuid)}jn[i.path]===jn.weights?(u(e),e.isGroup&&e.children.forEach(u)):l.push(c);let f;switch(jn[i.path]){case jn.weights:f=Bs;break;case jn.rotation:f=zs;break;case jn.translation:case jn.scale:f=Fs;break;default:o.itemSize===1?f=Bs:f=Fs;break}let p=r.interpolation!==void 0?Ah[r.interpolation]:Is,h=this._getArrayFromAccessor(o);for(let m=0,y=l.length;m<y;m++){let g=new f(l[m]+"."+jn[i.path],n.array,h,p);r.interpolation==="CUBICSPLINE"&&this._createCubicSplineTrackInterpolant(g),s.push(g)}return s}_getArrayFromAccessor(e){let n=e.array;if(e.normalized){let o=Sa(n.constructor),r=new Float32Array(n.length);for(let i=0,s=n.length;i<s;i++)r[i]=n[i]*o;n=r}return n}_createCubicSplineTrackInterpolant(e){e.createInterpolant=function(o){let r=this instanceof zs?Ma:wi;return new r(this.times,this.values,this.getValueSize()/3,o)},e.createInterpolant.isInterpolantFactoryMethodGLTFCubicSpline=!0}};function Ih(t,e,n){let o=e.attributes,r=new Ze;if(o.POSITION!==void 0){let c=n.json.accessors[o.POSITION],l=c.min,u=c.max;if(l!==void 0&&u!==void 0){if(r.set(new k(l[0],l[1],l[2]),new k(u[0],u[1],u[2])),c.normalized){let f=Sa(Ho[c.componentType]);r.min.multiplyScalar(f),r.max.multiplyScalar(f)}}else{console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.");return}}else return;let i=e.targets;if(i!==void 0){let c=new k,l=new k;for(let u=0,f=i.length;u<f;u++){let p=i[u];if(p.POSITION!==void 0){let h=n.json.accessors[p.POSITION],m=h.min,y=h.max;if(m!==void 0&&y!==void 0){if(l.setX(Math.max(Math.abs(m[0]),Math.abs(y[0]))),l.setY(Math.max(Math.abs(m[1]),Math.abs(y[1]))),l.setZ(Math.max(Math.abs(m[2]),Math.abs(y[2]))),h.normalized){let g=Sa(Ho[h.componentType]);l.multiplyScalar(g)}c.max(l)}else console.warn("THREE.GLTFLoader: Missing min/max properties for accessor POSITION.")}}r.expandByVector(c)}t.boundingBox=r;let s=new Po;r.getCenter(s.center),s.radius=r.min.distanceTo(r.max)/2,t.boundingSphere=s}function Uu(t,e,n){let o=e.attributes,r=[];function i(s,c){return n.getDependency("accessor",s).then(function(l){t.setAttribute(c,l)})}for(let s in o){let c=Ta[s]||s.toLowerCase();c in t.attributes||r.push(i(o[s],c))}if(e.indices!==void 0&&!t.index){let s=n.getDependency("accessor",e.indices).then(function(c){t.setIndex(c)});r.push(s)}return Ls.workingColorSpace!==Ft&&"COLOR_0"in o&&console.warn(`THREE.GLTFLoader: Converting vertex colors from "srgb-linear" to "${Ls.workingColorSpace}" not supported.`),bn(t,e),Ih(t,e,n),Promise.all(r).then(function(){return e.targets!==void 0?Rh(t,e.targets,n):t})}var Gu=new Ze,Ei=new k,Jt=class extends nu{constructor(){super(),this.isLineSegmentsGeometry=!0,this.type="LineSegmentsGeometry";let e=[-1,2,0,1,2,0,-1,1,0,1,1,0,-1,0,0,1,0,0,-1,-1,0,1,-1,0],n=[-1,2,1,2,-1,1,1,1,-1,-1,1,-1,-1,-2,1,-2],o=[0,2,1,2,3,1,2,4,3,4,5,3,4,6,5,6,7,5];this.setIndex(o),this.setAttribute("position",new ao(e,3)),this.setAttribute("uv",new ao(n,2))}applyMatrix4(e){let n=this.attributes.instanceStart,o=this.attributes.instanceEnd;return n!==void 0&&(n.applyMatrix4(e),o.applyMatrix4(e),n.needsUpdate=!0),this.boundingBox!==null&&this.computeBoundingBox(),this.boundingSphere!==null&&this.computeBoundingSphere(),this}setPositions(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let o=new lr(n,6,1);return this.setAttribute("instanceStart",new cn(o,3,0)),this.setAttribute("instanceEnd",new cn(o,3,3)),this.instanceCount=this.attributes.instanceStart.count,this.computeBoundingBox(),this.computeBoundingSphere(),this}setColors(e){let n;e instanceof Float32Array?n=e:Array.isArray(e)&&(n=new Float32Array(e));let o=new lr(n,6,1);return this.setAttribute("instanceColorStart",new cn(o,3,0)),this.setAttribute("instanceColorEnd",new cn(o,3,3)),this}fromWireframeGeometry(e){return this.setPositions(e.attributes.position.array),this}fromEdgesGeometry(e){return this.setPositions(e.attributes.position.array),this}fromMesh(e){return this.fromWireframeGeometry(new Kl(e.geometry)),this}fromLineSegments(e){let n=e.geometry;return this.setPositions(n.attributes.position.array),this}computeBoundingBox(){this.boundingBox===null&&(this.boundingBox=new Ze);let e=this.attributes.instanceStart,n=this.attributes.instanceEnd;e!==void 0&&n!==void 0&&(this.boundingBox.setFromBufferAttribute(e),Gu.setFromBufferAttribute(n),this.boundingBox.union(Gu))}computeBoundingSphere(){this.boundingSphere===null&&(this.boundingSphere=new Po),this.boundingBox===null&&this.computeBoundingBox();let e=this.attributes.instanceStart,n=this.attributes.instanceEnd;if(e!==void 0&&n!==void 0){let o=this.boundingSphere.center;this.boundingBox.getCenter(o);let r=0;for(let i=0,s=e.count;i<s;i++)Ei.fromBufferAttribute(e,i),r=Math.max(r,o.distanceToSquared(Ei)),Ei.fromBufferAttribute(n,i),r=Math.max(r,o.distanceToSquared(Ei));this.boundingSphere.radius=Math.sqrt(r),isNaN(this.boundingSphere.radius)&&console.error("THREE.LineSegmentsGeometry.computeBoundingSphere(): Computed radius is NaN. The instanced position data is likely to have NaN values.",this)}}toJSON(){}};fr.line={worldUnits:{value:1},linewidth:{value:1},resolution:{value:new et},dashOffset:{value:0},dashScale:{value:1},dashSize:{value:1},gapSize:{value:1}};dr.line={uniforms:Ns.merge([fr.common,fr.fog,fr.line]),vertexShader:`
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
		`};var xn=class extends Wn{constructor(e){super({type:"LineMaterial",uniforms:Ns.clone(dr.line.uniforms),vertexShader:dr.line.vertexShader,fragmentShader:dr.line.fragmentShader,clipping:!0}),this.isLineMaterial=!0,this.setValues(e)}get color(){return this.uniforms.diffuse.value}set color(e){this.uniforms.diffuse.value=e}get worldUnits(){return"WORLD_UNITS"in this.defines}set worldUnits(e){e===!0!==this.worldUnits&&(this.needsUpdate=!0),e===!0?this.defines.WORLD_UNITS="":delete this.defines.WORLD_UNITS}get linewidth(){return this.uniforms.linewidth.value}set linewidth(e){this.uniforms.linewidth&&(this.uniforms.linewidth.value=e)}get dashed(){return"USE_DASH"in this.defines}set dashed(e){e===!0!==this.dashed&&(this.needsUpdate=!0),e===!0?this.defines.USE_DASH="":delete this.defines.USE_DASH}get dashScale(){return this.uniforms.dashScale.value}set dashScale(e){this.uniforms.dashScale.value=e}get dashSize(){return this.uniforms.dashSize.value}set dashSize(e){this.uniforms.dashSize.value=e}get dashOffset(){return this.uniforms.dashOffset.value}set dashOffset(e){this.uniforms.dashOffset.value=e}get gapSize(){return this.uniforms.gapSize.value}set gapSize(e){this.uniforms.gapSize.value=e}get opacity(){return this.uniforms.opacity.value}set opacity(e){this.uniforms&&(this.uniforms.opacity.value=e)}get resolution(){return this.uniforms.resolution.value}set resolution(e){this.uniforms.resolution.value.copy(e)}get alphaToCoverage(){return"USE_ALPHA_TO_COVERAGE"in this.defines}set alphaToCoverage(e){this.defines&&(e===!0!==this.alphaToCoverage&&(this.needsUpdate=!0),e===!0?this.defines.USE_ALPHA_TO_COVERAGE="":delete this.defines.USE_ALPHA_TO_COVERAGE)}};var _a=new ko,ju=new k,qu=new k,At=new ko,_t=new ko,wn=new ko,Ra=new k,ka=new Tt,Rt=new iu,$u=new k,vi=new Ze,Mi=new Po,En=new ko,vn,uo;function Ku(t,e,n){return En.set(0,0,-e,1).applyMatrix4(t.projectionMatrix),En.multiplyScalar(1/En.w),En.x=uo/n.width,En.y=uo/n.height,En.applyMatrix4(t.projectionMatrixInverse),En.multiplyScalar(1/En.w),Math.abs(Math.max(En.x,En.y))}function Lh(t,e){let n=t.matrixWorld,o=t.geometry,r=o.attributes.instanceStart,i=o.attributes.instanceEnd,s=Math.min(o.instanceCount,r.count);for(let c=0,l=s;c<l;c++){Rt.start.fromBufferAttribute(r,c),Rt.end.fromBufferAttribute(i,c),Rt.applyMatrix4(n);let u=new k,f=new k;vn.distanceSqToSegment(Rt.start,Rt.end,f,u),f.distanceTo(u)<uo*.5&&e.push({point:f,pointOnLine:u,distance:vn.origin.distanceTo(f),object:t,face:null,faceIndex:c,uv:null,uv1:null})}}function Hh(t,e,n){let o=e.projectionMatrix,i=t.material.resolution,s=t.matrixWorld,c=t.geometry,l=c.attributes.instanceStart,u=c.attributes.instanceEnd,f=Math.min(c.instanceCount,l.count),p=-e.near;vn.at(1,wn),wn.w=1,wn.applyMatrix4(e.matrixWorldInverse),wn.applyMatrix4(o),wn.multiplyScalar(1/wn.w),wn.x*=i.x/2,wn.y*=i.y/2,wn.z=0,Ra.copy(wn),ka.multiplyMatrices(e.matrixWorldInverse,s);for(let h=0,m=f;h<m;h++){if(At.fromBufferAttribute(l,h),_t.fromBufferAttribute(u,h),At.w=1,_t.w=1,At.applyMatrix4(ka),_t.applyMatrix4(ka),At.z>p&&_t.z>p)continue;if(At.z>p){let S=At.z-_t.z,M=(At.z-p)/S;At.lerp(_t,M)}else if(_t.z>p){let S=_t.z-At.z,M=(_t.z-p)/S;_t.lerp(At,M)}At.applyMatrix4(o),_t.applyMatrix4(o),At.multiplyScalar(1/At.w),_t.multiplyScalar(1/_t.w),At.x*=i.x/2,At.y*=i.y/2,_t.x*=i.x/2,_t.y*=i.y/2,Rt.start.copy(At),Rt.start.z=0,Rt.end.copy(_t),Rt.end.z=0;let g=Rt.closestPointToPointParameter(Ra,!0);Rt.at(g,$u);let E=Cn.lerp(At.z,_t.z,g),x=E>=-1&&E<=1,T=Ra.distanceTo($u)<uo*.5;if(x&&T){Rt.start.fromBufferAttribute(l,h),Rt.end.fromBufferAttribute(u,h),Rt.start.applyMatrix4(s),Rt.end.applyMatrix4(s);let S=new k,M=new k;vn.distanceSqToSegment(Rt.start,Rt.end,M,S),n.push({point:M,pointOnLine:S,distance:vn.origin.distanceTo(M),object:t,face:null,faceIndex:h,uv:null,uv1:null})}}}var qn=class extends We{constructor(e=new Jt,n=new xn({color:Math.random()*16777215})){super(e,n),this.isLineSegments2=!0,this.type="LineSegments2"}computeLineDistances(){let e=this.geometry,n=e.attributes.instanceStart,o=e.attributes.instanceEnd,r=new Float32Array(2*n.count);for(let s=0,c=0,l=n.count;s<l;s++,c+=2)ju.fromBufferAttribute(n,s),qu.fromBufferAttribute(o,s),r[c]=c===0?0:r[c-1],r[c+1]=r[c]+ju.distanceTo(qu);let i=new lr(r,2,1);return e.setAttribute("instanceDistanceStart",new cn(i,1,0)),e.setAttribute("instanceDistanceEnd",new cn(i,1,1)),this}raycast(e,n){let o=this.material.worldUnits,r=e.camera;if(r===null&&!o&&console.error('LineSegments2: "Raycaster.camera" needs to be set in order to raycast against LineSegments2 while worldUnits is set to false.'),o===!1&&(this.material.resolution.x===0||this.material.resolution.y===0))return;let i=e.params.Line2!==void 0&&e.params.Line2.threshold||0;vn=e.ray;let s=this.matrixWorld,c=this.geometry,l=this.material;uo=l.linewidth+i,c.boundingSphere===null&&c.computeBoundingSphere(),Mi.copy(c.boundingSphere).applyMatrix4(s);let u;if(o)u=uo*.5;else{let p=Math.max(r.near,Mi.distanceToPoint(vn.origin));u=Ku(r,p,l.resolution)}if(Mi.radius+=u,vn.intersectsSphere(Mi)===!1)return;c.boundingBox===null&&c.computeBoundingBox(),vi.copy(c.boundingBox).applyMatrix4(s);let f;if(o)f=uo*.5;else{let p=Math.max(r.near,vi.distanceToPoint(vn.origin));f=Ku(r,p,l.resolution)}vi.expandByScalar(f),vn.intersectsBox(vi)!==!1&&(o?Lh(this,n):Hh(this,r,n))}onBeforeRender(e){let n=this.material.uniforms;n&&n.resolution&&(e.getViewport(_a),this.material.uniforms.resolution.value.set(_a.z,_a.w))}};var Oo=class extends Jt{constructor(){super(),this.isLineGeometry=!0,this.type="LineGeometry"}setPositions(e){let n=e.length-3,o=new Float32Array(2*n);for(let r=0;r<n;r+=3)o[2*r]=e[r],o[2*r+1]=e[r+1],o[2*r+2]=e[r+2],o[2*r+3]=e[r+3],o[2*r+4]=e[r+4],o[2*r+5]=e[r+5];return super.setPositions(o),this}setColors(e){let n=e.length-3,o=new Float32Array(2*n);for(let r=0;r<n;r+=3)o[2*r]=e[r],o[2*r+1]=e[r+1],o[2*r+2]=e[r+2],o[2*r+3]=e[r+3],o[2*r+4]=e[r+4],o[2*r+5]=e[r+5];return super.setColors(o),this}setFromPoints(e){let n=e.length-1,o=new Float32Array(6*n);for(let r=0;r<n;r++)o[6*r]=e[r].x,o[6*r+1]=e[r].y,o[6*r+2]=e[r].z||0,o[6*r+3]=e[r+1].x,o[6*r+4]=e[r+1].y,o[6*r+5]=e[r+1].z||0;return super.setPositions(o),this}fromLine(e){let n=e.geometry;return this.setPositions(n.attributes.position.array),this}};var Ti=class extends qn{constructor(e=new Oo,n=new xn({color:Math.random()*16777215})){super(e,n),this.isLine2=!0,this.type="Line2"}};var Oh='-apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',Nh=420,Bh=36,zh=new k,Xu=new k,Zu=new k,Pa=new k,fo=new k,$n=new k;function Ia(t){return new k(t[0]*.001,t[2]*.001,-t[1]*.001)}function Ca(t,e){if(typeof t=="number"&&Number.isFinite(t))return t;if(typeof t!="string")return e;let n=t.trim().replace("#","");return/^[0-9a-fA-F]{6}$/.test(n)?Number.parseInt(n,16):e}function Yu(t){let e=[];if(Array.isArray(t.anchor)&&t.anchor.length>=3&&e.push(t.anchor),Array.isArray(t.tips))for(let n of t.tips)Array.isArray(n)&&n.length>=3&&e.push(n);return e.length?e:[t.anchor]}function Fh(t){let e=Math.abs(t)*1e3;return Number.isFinite(e)?Math.abs(e-Math.round(e))<.05?`${Math.round(e)} mm`:e>=100?`${e.toFixed(1)} mm`:`${e.toFixed(2)} mm`:""}function Si(t,e){return t==null?"":typeof t=="string"?t:String(t[e==="cs"?"cs":"en"]||t.en||t.cs||"")}function Vh(t){if(!Number.isFinite(t)||t<=0)return"";let e=t*1e3/Nh,n=Math.max(1,Math.round(e));return Number.isFinite(n)?`1:${n}`:""}function Uh(t,e){if(e==="plate")return Bh;let n=Math.min(Math.max(1,t.clientWidth),Math.max(1,t.clientHeight));return Math.round(Math.min(14,Math.max(12,n*.034)))}function No(t,e,n,o="center",r=null,i=1){let s=Number.isFinite(i)&&i>0?i:1,c=Math.max(8,Math.round(n*s)),l=t.map(L=>String(L)).filter(L=>L.length),u=document.createElement("canvas"),f=u.getContext("2d"),p=`600 ${c}px ${Oh}`,h=Math.ceil(c*.35),m=Math.ceil(c*.2),y=Math.ceil(c*1.25);f&&(f.font=p);let g=c;if(f)for(let L of l)g=Math.max(g,f.measureText(L).width);let E=Math.ceil(g+h*2),x=Math.ceil(Math.max(l.length,1)*y+m*2),T=2;u.width=E*T,u.height=x*T;let S=u.getContext("2d");if(S){S.scale(T,T),S.clearRect(0,0,E,x);let L=e==="plate";S.font=p,S.textAlign="left",S.textBaseline="middle",S.lineJoin="round",S.miterLimit=2,S.lineWidth=Math.max(2,c*.28),S.strokeStyle=L?"#ffffff":"rgba(0,0,0,0.92)",S.fillStyle=r||(L?"#141414":"#f7f7f8"),l.forEach((z,P)=>{let V=h,C=m+y*P+y*.5;S.strokeText(z,V,C),S.fillText(z,V,C)})}let M=new si(u);M.colorSpace=zt,M.flipY=!0,M.needsUpdate=!0;let _=new St({map:M,depthTest:!1,depthWrite:!1,transparent:!0,toneMapped:!1,side:Mt}),I=new We(new Dn(1,1),_);return I.renderOrder=30,I.frustumCulled=!1,I.userData.cssWidth=E,I.userData.cssHeight=x,I.userData.anchor=o,I.userData.fill=r,I.userData.fontScale=s,I}function Da(t){return`#${(t>>>0).toString(16).padStart(6,"0")}`}function Mn(t,e=!1){let n=new Oo;n.setPositions([0,0,0,0,0,0]);let o=new xn({color:t,linewidth:e?2.4:1.75,depthTest:!1,depthWrite:!1,transparent:!0,toneMapped:!1,worldUnits:!1,dashed:!!e,dashSize:.08,gapSize:.06,dashScale:1});e&&(o.dashed=!0);let r=new Ti(n,o);return r.renderOrder=25,r.frustumCulled=!1,r.computeLineDistances(),r}function Ln(t,e,n){t.geometry.setPositions([e.x,e.y,e.z,n.x,n.y,n.z]),t.computeLineDistances()}function Qu(t){let{scene:e,getCamera:n,getCanvas:o,getLocale:r,getVisibleWidthM:i,getTarget:s}=t,c=t.getExaggeration||(()=>1),l=new je;l.name="Annotations",l.userData.blueprintAnnotations=!0,e.add(l);let u=null,f="viewer",p=!0,h=0,m=[],y=null,g=null,E=null;function x(){return f==="plate"?1315860:15921908}function T(X){return X&&X.color!=null?Ca(X.color,x()):u&&u.annotationColor!=null?Ca(u.annotationColor,x()):x()}function S(X){return Da(T(X))}function M(X){let fe=Number(X&&X.size);return Number.isFinite(fe)&&fe>0?fe:1}function _(X){X.traverse(fe=>{fe.geometry&&fe.geometry.dispose();let pe=fe.material;pe&&(pe.map&&pe.map.dispose(),pe.dispose())})}function I(){for(let X of[...l.children])l.remove(X),_(X);m=[],y=null,g=null,E=null}function L(){return Uh(o(),f)}function z(){l.visible=!!u&&p}function P(){if(I(),h=L(),!u){z();return}let X=r(),fe=x(),pe=h,ve=Array.isArray(u.annotations)?u.annotations:[];for(let ee of ve)if(!(!ee||typeof ee!="object")){if(ee.kind==="callout"&&Array.isArray(ee.anchor)){let ge=Si(ee.text,X);if(!ge)continue;let ae=No(ge.split(`
`),f,pe,"center",S(ee),M(ee)),Ee=(ee.leader===!1?[]:Yu(ee)).map(()=>Mn(T(ee)));l.add(...Ee,ae),m.push({kind:"callout",sprite:ae,lines:Ee,data:ee})}else if(ee.kind==="dim"&&Array.isArray(ee.a)&&Array.isArray(ee.b)){let ge=T(ee),ae=No(["0"],f,pe,"center",Da(ge),M(ee)),Ee=Mn(ge),he=Mn(ge),se=Mn(ge),He=Mn(ge),Se=Mn(ge);l.add(Ee,he,se,He,Se,ae),m.push({kind:"dim",sprite:ae,lines:[Ee,he,se,He,Se],data:ee})}else if(ee.kind==="line"&&Array.isArray(ee.points)&&ee.points.length>=2){let ge=Ca(ee.color,x()),Ee=[Mn(ge,!!ee.dashed)];ee.arrow&&Ee.push(Mn(ge,!1),Mn(ge,!1));let he=null,se=Si(ee.text,X);se&&(he=No(se.split(`
`),f,pe,"center",Da(ge),M(ee))),l.add(...Ee),he&&l.add(he),m.push({kind:"line",sprite:he,lines:Ee,data:ee})}}let te=Si(u.title,X),Ae=u.project?String(u.project):"",re=[...te.split(`
`),Ae].filter(Boolean);re.length&&(y=No(re,f,pe,"topleft"),l.add(y)),g=No(["1:1"],f,pe,"bottomleft"),E=Mn(fe),l.add(E,g),z()}function V(X){let fe=Ia(X),pe=c();return pe!==1&&(fe.y*=pe),fe}function C(X,fe=zh){return fe.copy(X).project(n())}function U(X,fe,pe,ve=new k){return ve.set(X,fe,pe).unproject(n())}function v(X){let fe=n(),pe=o(),ve=Math.max(1,pe.clientHeight);if(fe.isOrthographicCamera){let re=Math.max(fe.zoom,1e-6);return(fe.top-fe.bottom)/re/ve}let te=Math.max(fe.position.distanceTo(X),1e-4),Ae=(fe.fov||45)*Math.PI/180;return 2*Math.tan(Ae/2)*te/ve}let B=new k,H=new k;function O(X,fe){let pe=n(),ve=v(fe),te=ve*X.userData.cssWidth,Ae=ve*X.userData.cssHeight;B.set(1,0,0).applyQuaternion(pe.quaternion),H.set(0,1,0).applyQuaternion(pe.quaternion);let re=X.userData.anchor||"center";X.position.copy(fe),re==="topleft"?(X.position.addScaledVector(B,te*.5),X.position.addScaledVector(H,-Ae*.5)):re==="bottomleft"&&(X.position.addScaledVector(B,te*.5),X.position.addScaledVector(H,Ae*.5)),X.quaternion.copy(pe.quaternion),X.scale.set(te,Ae,1)}function Y(){let X=o(),fe=Math.max(1,X.width),pe=Math.max(1,X.height);l.traverse(ve=>{let te=ve.material;te&&te.resolution&&te.resolution.set(fe,pe)})}function me(X,fe){let pe=No(fe,f,h||L(),X.userData.anchor,X.userData.fill,X.userData.fontScale||1);X.material.map?.dispose(),X.material.dispose(),X.material=pe.material,X.userData.cssWidth=pe.userData.cssWidth,X.userData.cssHeight=pe.userData.cssHeight,pe.geometry.dispose()}function F(){if(!u||!p||(L()!==h&&P(),!l.visible))return;Y();let fe=r();n().updateMatrixWorld();for(let re of m)if(re.kind==="callout"){let ee=V(re.data.anchor),ge=C(ee,Xu),ae=Array.isArray(re.data.offset)?re.data.offset:[.08,.06],Ee=ge.x+Number(ae[0]||0)*2,he=ge.y+Number(ae[1]||0)*2,se=U(Ee,he,ge.z,Zu);O(re.sprite,se);let He=v(se),Se=He*re.sprite.userData.cssWidth*.5,ot=Yu(re.data);for(let De=0;De<re.lines.length;De+=1){let tt=V(ot[De]||re.data.anchor);fo.copy(se).sub(tt);let ze=fo.length();ze>Se+He?(fo.setLength(ze-Se),fo.add(tt)):fo.copy(se),Ln(re.lines[De],tt,fo)}}else if(re.kind==="dim"){let ee=V(re.data.a),ge=V(re.data.b),ae=C(ee,Xu),Ee=C(ge,Zu),he=Ee.x-ae.x,se=Ee.y-ae.y,He=Math.hypot(he,se)||1e-6;he/=He,se/=He;let Se=Number(re.data.offset)||.04,ot=-se*Se*2,De=he*Se*2,tt=(ae.z+Ee.z)*.5,ze=U(ae.x+ot,ae.y+De,tt,new k),rt=U(Ee.x+ot,Ee.y+De,tt,new k),j=v(ze),be=j*6,Te=j*8;$n.copy(ze).sub(ee);let Ve=$n.length()||1;$n.multiplyScalar((Ve+Te)/Ve);let pt=ee.clone().add($n);$n.copy(rt).sub(ge);let N=$n.length()||1;$n.multiplyScalar((N+Te)/N);let K=ge.clone().add($n),q=ee.clone().lerp(ze,Math.min(.85,be/Ve)),de=ge.clone().lerp(rt,Math.min(.85,be/N));Ln(re.lines[0],q,pt),Ln(re.lines[1],de,K),Ln(re.lines[2],ze,rt);let ce=j*10,ue=U(ae.x+ot-se*.012,ae.y+De+he*.012,tt,new k).sub(ze);ue.lengthSq()<1e-16?ue.set(0,ce,0):ue.setLength(ce),Ln(re.lines[3],ze.clone().sub(ue),ze.clone().add(ue)),Ln(re.lines[4],rt.clone().sub(ue),rt.clone().add(ue)),Pa.copy(ze).lerp(rt,.5);let ne=U(ae.x+ot-se*.03,ae.y+De+he*.03,tt,new k).sub(U(ae.x+ot,ae.y+De,tt,new k));ne.lengthSq()>1e-12&&Pa.add(ne);let Pe=Si(re.data.text,fe)||Fh(ee.distanceTo(ge));re.sprite.userData.labelText!==Pe&&(me(re.sprite,[Pe]),re.sprite.userData.labelText=Pe),O(re.sprite,Pa)}else if(re.kind==="line"){let ee=re.data.points.map(ae=>V(ae)),ge=[];for(let ae of ee)ge.push(ae.x,ae.y,ae.z);if(re.lines[0].geometry.setPositions(ge),re.lines[0].computeLineDistances(),re.data.arrow&&ee.length>=2&&re.lines.length>=3){let ae=ee[ee.length-2],Ee=ee[ee.length-1],he=Ee.clone().sub(ae);if(he.lengthSq()>1e-12){he.normalize();let se=v(Ee),He=he.clone().multiplyScalar(-se*16),Se=new k().crossVectors(he,n().up).normalize().multiplyScalar(se*7);Se.lengthSq()<1e-16&&Se.set(se*7,0,0),Ln(re.lines[1],Ee,Ee.clone().add(He).add(Se)),Ln(re.lines[2],Ee,Ee.clone().add(He).sub(Se))}}if(re.sprite){let ae=ee[0].clone().lerp(ee[ee.length-1],.5);O(re.sprite,ae)}}let ve=C(s(),fo).z;if(y){let re=U(-.94,.9,ve,new k);O(y,re)}let te=i(),Ae=Vh(te??NaN);if(g&&E){let re=te!=null&&te>8?2:1,ee=U(-.9,-.86,ve,new k),ge=U(-.9+.08,-.86,ve,new k).sub(ee),ae=v(ee),Ee=te&&te>0?re/te*Math.max(1,o().clientWidth):80;ge.lengthSq()>1e-12?ge.setLength(Math.max(Ee*ae,ae*40)):ge.set(ae*80,0,0),Ln(E,ee,ee.clone().add(ge));let he=g.userData.labelText,se=Ae?`${Ae}  \xB7  ${Math.round(re*1e3)} mm`:"";he!==se&&(me(g,se?[se]:["\u2014"]),g.userData.labelText=se);let He=U(-.9,-.8,ve,new k).sub(ee);O(g,ee.clone().add(He))}}return{group:l,setSpec(X){u=X&&typeof X=="object"?X:null,P(),F()},setInk(X){f=X==="plate"?"plate":"viewer",P(),F()},setVisible(X){p=!!X,z(),l.visible&&F()},isVisible(){return p},relocalize(){P(),F()},glyphBoundsNdc(){let X=o(),fe=Math.max(1,X.clientWidth),pe=Math.max(1,X.clientHeight),ve=1/0,te=-1/0,Ae=1/0,re=-1/0,ee=!1;for(let ge of m){let ae=ge.sprite;if(!ae||ae===y||ae===g||ge.kind!=="callout"&&ge.kind!=="dim"&&ge.kind!=="line")continue;let Ee=C(ae.position),he=(ae.userData.cssWidth||0)/fe,se=(ae.userData.cssHeight||0)/pe;ve=Math.min(ve,Ee.x-he),te=Math.max(te,Ee.x+he),Ae=Math.min(Ae,Ee.y-se),re=Math.max(re,Ee.y+se),ee=!0}return ee?{minX:ve,maxX:te,minY:Ae,maxY:re}:null},update:F,clear(){u=null,I(),l.visible=!1}}}var Wh=2,Gh=.45,Ju=.015;function La(t){let e=new Ze().setFromObject(t);if(e.isEmpty())return{cx:0,cz:0,minY:0,spanM:0,scale:1,liftM:Ju};let n=new k;e.getSize(n);let o=Math.max(n.x,n.y,n.z,1e-9),r=o>Wh?Gh/o:1;return{cx:(e.min.x+e.max.x)/2,cz:(e.min.z+e.max.z)/2,minY:e.min.y,spanM:o,scale:r,liftM:Ju}}function ef(t,e=La(t)){let{cx:n,cz:o,minY:r,scale:i,liftM:s}=e;return t.position.set(-n*i,-r*i+s,-o*i),t.scale.setScalar(i),t.updateMatrixWorld(!0),e}var jh="blueprints.camera.";var qh=new Set([1]),$h=50;function tf(t){return`${jh}${String(t||"").trim()}`}function hr(t){if(!Array.isArray(t)||t.length<3)return null;let e=Number(t[0]),n=Number(t[1]),o=Number(t[2]);return!Number.isFinite(e)||!Number.isFinite(n)||!Number.isFinite(o)?null:[e,n,o]}function Ha(t,e){let n=t[0]-e[0],o=t[1]-e[1],r=t[2]-e[2];return n*n+o*o+r*r}function Kh(t){if(!t||typeof t!="object")return null;let e=hr(t.min),n=hr(t.max);if(e&&n)return{center:[(e[0]+n[0])/2,(e[1]+n[1])/2,(e[2]+n[2])/2],span:Math.max(n[0]-e[0],n[1]-e[1],n[2]-e[2],0)};let o=hr(t.center),r=Number(t.span);return o&&Number.isFinite(r)&&r>=0?{center:o,span:r}:null}function Xh(t,e,n){let o=Kh(n);if(!o)return!0;let r=Math.max(o.span,1)*$h,i=r*r;return Ha(t,o.center)<=i&&Ha(e,o.center)<=i}function nf(t,e){let n=t&&typeof t=="object"?t:null;if(!n)return null;let o=hr(n.position),r=hr(n.target);if(!o||!r)return null;let i=n.mode==="walk"?"walk":n.mode==="orbit"?"orbit":null;if(!i||i==="orbit"&&Ha(o,r)<1e-12||!Xh(o,r,e))return null;let s={v:1,mode:i,position:o,target:r},c=Number(n.heightCm);return Number.isFinite(c)&&c>=50&&c<=250&&(s.heightCm=c),s}function of(t,e,n){if(!t||!e)return null;try{let o=t.getItem(tf(e));if(!o)return null;let r=JSON.parse(o);return!r||typeof r!="object"||!qh.has(r.v)?null:nf(r,n)}catch{return null}}function rf(t,e,n){if(!t||!e)return!1;let o=nf(n);if(!o)return!1;try{return t.setItem(tf(e),JSON.stringify(o)),!0}catch{return!1}}var Zh=`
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
`,sf=!1;function Yh(){if(sf)return;sf=!0;let t=document.createElement("style");t.id="bp-viewer-chrome",t.textContent=Zh,document.head.appendChild(t)}function af(t){Yh();let e=document.getElementById("sheet"),n=document.getElementById("sheet-handle"),o=document.getElementById("sheet-scroll"),r=window.matchMedia("(min-width: 768px)"),i=window.matchMedia("(prefers-color-scheme: dark)"),s=[],c="peek";function l(){return r.matches}function u(){return c}function f(){for(let j of s)j(c)}function p(j){s.push(j),j(c)}function h(){if(!e||!o)return;let j=document.getElementById("sheet-inspector"),be=document.getElementById("sheet-main");if(j&&!j.hidden&&be?.hidden){let ne=parseFloat(e.style.getPropertyValue("--sheet-partial-h"));if(Number.isFinite(ne)&&ne>0)return ne}let Te=document.getElementById("section-view"),Ve=document.getElementById("section-cuts"),pt=n?.offsetHeight||22,N=16,K=0;if(Te&&(K+=Te.offsetHeight),Ve){let ne=Ve.querySelector(".sheet-title"),_e=Ve.querySelector(".cut-row");K+=32,ne&&(K+=ne.offsetHeight+8),_e?K+=_e.offsetHeight:K+=Ve.offsetHeight}let q=pt+K+N,de=window.innerHeight||640,ce=Math.round(de*.28),oe=Math.round(de*.45),ue=Math.max(ce,Math.min(oe,Math.round(q)));return e.style.setProperty("--sheet-partial-h",`${ue}px`),ue}function m(){h(),!l()&&c==="partial"&&f()}function y(j){let be=getComputedStyle(document.documentElement).getPropertyValue(`--safe-${j}`).trim(),Te=parseFloat(be);return Number.isFinite(Te)?Te:0}function g(){let j={top:0,right:0,bottom:0,left:0};if(!e)return j;if(l()){if(c!=="open")return j;let Te=e.offsetWidth||0;return{top:0,right:Math.max(0,Math.round(Te)),bottom:0,left:0}}if(c!=="partial")return j;let be=Math.round(te()+y("b"));return{top:0,right:0,bottom:Math.max(0,Math.min(window.innerHeight-80,be)),left:0}}function E(j,be={}){if(!e)return;(l()?["closed","open"]:["peek","partial","full"]).includes(j)||(j=l()?"open":"peek"),c=j,e.dataset.detent=j,e.classList.toggle("sheet-open",j!=="peek"&&j!=="closed"),document.body.classList.toggle("sheet-open",j!=="peek"&&j!=="closed"),M(),be.silent||f()}function x(){l()?E("open"):E("peek"),h()}let T=document.getElementById("top-chrome"),S=document.getElementById("sheet-toggle");if(!S&&T){let j=T.querySelector(".top-chrome-end");j||(j=document.createElement("div"),j.className="top-chrome-end",T.append(j)),S=document.createElement("button"),S.type="button",S.id="sheet-toggle",S.className="chrome-btn sheet-toggle",j.append(S)}function M(){if(!S)return;let j=c==="open";S.setAttribute("aria-expanded",j?"true":"false"),S.setAttribute("aria-label",j?"Hide controls":"Show controls"),S.title=j?"Hide controls":"Show controls",S.textContent=j?"\u203A":"\u2039"}S?.addEventListener("click",()=>{l()&&E(c==="open"?"closed":"open")});let _=!1,I=null,L=!1,z=!1,P=0,V=0,C=0,U=0,v="peek",B=0,H=0,O=0,Y=0,me=0,F=null,X=12,fe=28,pe='input, button, a, textarea, select, label, .seg, [role="slider"], [data-no-sheet-drag]';function ve(){return Math.max(n?.offsetHeight||34,34)+8}function te(){return h()||window.innerHeight*.38}function Ae(){let j=window.innerHeight||640;return Math.min(j*.92,j-72)}function re(){return e?.offsetWidth||0}function ee(j){return j instanceof Element?!!j.closest(pe):!1}function ge(){if(l()){E(c==="open"?"closed":"open");return}E(c==="peek"?"partial":c==="partial"?"full":"peek")}function ae(){e&&(e.style.transform="",e.style.opacity="",e.style.pointerEvents="")}function Ee(j,be,Te){if(e){_=!0,L=!1,I=be,z=!1,v=c,P=j.clientY,V=j.clientX,B=P,H=V,O=performance.now(),Y=0,me=0,U=Te,F=j.pointerId,e.classList.add("is-dragging"),e.style.transform=`translateX(${U}px)`,e.style.pointerEvents="auto";try{e.setPointerCapture(j.pointerId)}catch{}}}function he(j){if(!(!e||!n)&&!(j.target!==n&&!n.contains(j.target)&&j.target!==e)){_=!0,L=!1,I="narrow",z=!1,v=c,e.classList.add("is-dragging"),P=j.clientY,V=j.clientX,B=P,H=V,O=performance.now(),Y=0,me=0,C=e.getBoundingClientRect().height,F=j.pointerId;try{n.setPointerCapture(j.pointerId)}catch{}j.preventDefault()}}function se(j){if(!e||j.pointerType==="mouse"&&j.button!==0||j.target instanceof Element&&j.target.closest(".chrome-btn"))return;let be=re();if(c==="closed"){let Te=window.innerWidth-fe-y("r");if(j.clientX<Te)return;Ee(j,"wide-open",be),j.preventDefault();return}e.contains(j.target)&&(ee(j.target)||(_=!0,L=!0,I="wide-close",z=!1,v=c,P=j.clientY,V=j.clientX,B=P,H=V,O=performance.now(),Y=0,me=0,U=0,F=j.pointerId))}function He(j){l()?se(j):he(j)}function Se(j){if(!_||!e||F!=null&&j.pointerId!==F)return;let be=performance.now(),Te=Math.max(1,be-O),Ve=Math.hypot(j.clientX-V,j.clientY-P);if(L){if(Ve<=X)return;let q=j.clientX-V,de=j.clientY-P;if(Math.abs(q)<Math.abs(de)*1.15||q<=0){_=!1,L=!1,I=null,F=null;return}L=!1,z=!0,e.classList.add("is-dragging"),o&&(o.style.overflow="hidden");try{e.setPointerCapture(j.pointerId)}catch{}j.preventDefault()}if(Ve>X&&(z=!0),I==="narrow"){let q=P-j.clientY;Y=(B-j.clientY)/Te*1e3,B=j.clientY,O=be;let de=ve(),ce=Ae(),oe=Math.max(de,Math.min(ce,C+q));e.style.height=`${oe}px`;return}let pt=j.clientX-V;me=(j.clientX-H)/Te*1e3,H=j.clientX,O=be;let N=re(),K=Math.max(0,Math.min(N,U+pt));e.style.transform=`translateX(${K}px)`}function ot(j,be){let Te=[{name:"peek",h:ve()},{name:"partial",h:te()},{name:"full",h:Ae()}],Ve=Math.max(0,Te.findIndex(ce=>ce.name===v)),pt=Te[Ve].h;if(Math.abs(j-pt)<36&&Math.abs(be)<1100)return v;let N=j+be*.05,K=(Te[0].h+Te[1].h)/2,q=(Te[1].h+Te[2].h)/2,de=N<K?0:N<q?1:2;if(de>Ve+1&&(de=Ve+1),de<Ve-1&&(de=Ve-1),de===2&&Ve<2){let ce=q+(Te[2].h-q)*.25;j<ce&&be<1400&&(de=1)}return Te[de].name}function De(j,be){let Te=re();return Te<=0||Math.abs(j-(v==="closed"?Te:0))<28&&Math.abs(be)<800?v:be>900?"closed":be<-900?"open":j>Te*.45?"closed":"open"}function tt(j){if(!_||!e||F!=null&&j.pointerId!==F)return;let be=I,Te=L;if(_=!1,L=!1,I=null,F=null,e.classList.remove("is-dragging"),o&&(o.style.overflow=""),Te&&!z)return;if(!z){be==="narrow"?(e.style.height="",ge()):be==="wide-open"?(ae(),E("open")):ae();return}if(be==="narrow"){let N=e.getBoundingClientRect().height;e.style.height="",E(ot(N,Y));return}let Ve=/translateX\(([-\d.]+)px\)/.exec(e.style.transform||""),pt=Ve?parseFloat(Ve[1]):0;ae(),E(De(pt,me))}n?.addEventListener("pointerdown",j=>{l()||He(j)}),n?.addEventListener("pointermove",Se),n?.addEventListener("pointerup",tt),n?.addEventListener("pointercancel",tt),n&&n.setAttribute("aria-label","Sheet handle \u2014 tap to resize, drag to adjust"),document.addEventListener("pointerdown",j=>{l()&&se(j)},{capture:!0}),document.addEventListener("pointermove",Se,{capture:!0}),document.addEventListener("pointerup",tt,{capture:!0}),document.addEventListener("pointercancel",tt,{capture:!0});let ze=()=>{e&&(e.style.height=""),ae(),o&&(o.style.overflow=""),x()};r.addEventListener?r.addEventListener("change",ze):r.addListener(ze);function rt(){t(i.matches)}return rt(),i.addEventListener?i.addEventListener("change",rt):i.addListener(rt),window.addEventListener("resize",()=>{h(),f()}),x(),M(),{getDetent:u,getSafeInsets:g,onDetentChange:p,refreshPartialHeight:m,setDetent:E}}function Qh(t,e){if(!t.isMesh||t.isInstancedMesh||t.isSkinnedMesh||t.isBatchedMesh||t.children.length||Array.isArray(t.material)||!t.material)return!1;let n=t.geometry;return!(!n||!n.isBufferGeometry||!n.getAttribute("position")||Object.keys(n.morphAttributes).length||n.groups.length||e&&!e(t))}function Jh(t){let e=[t.index?"i":"n"];for(let n of Object.keys(t.attributes).sort()){let o=t.attributes[n],r=(o.isInterleavedBufferAttribute?o.data.array:o.array).constructor.name;e.push(`${n}:${o.itemSize}:${o.normalized?1:0}:${r}`)}return e.join("|")}function em(t,e,n){if(!t.isInterleavedBufferAttribute&&t.array.length===t.count*t.itemSize){e.set(t.array,n);return}let o=t.itemSize;for(let r=0;r<t.count;r++)for(let i=0;i<o;i++)e[n+r*o+i]=t.getComponent(r,i)}function tm(t){let e=t[0].geometry,n=Object.keys(e.attributes),o=0,r=0;for(let y of t){let g=y.geometry;o+=g.getAttribute("position").count,r+=g.index?g.index.count:g.getAttribute("position").count}let i=new Vt,s={};for(let y of n){let g=e.attributes[y],E=(g.isInterleavedBufferAttribute?g.data.array:g.array).constructor;s[y]=new E(o*g.itemSize)}let c=o>65535?Uint32Array:Uint16Array,l=new c(r),u=0,f=0,p=new Uint32Array(t.length*4),h=new k,m=new ni;for(let y of t){let g=y.geometry,E=g.getAttribute("position").count;y.updateMatrix();let x=nm(y.matrix);for(let S of n){let M=g.attributes[S];if(em(M,s[S],u*M.itemSize),!x&&(S==="position"||S==="normal")&&M.itemSize===3){let _=s[S];S==="normal"&&m.getNormalMatrix(y.matrix);for(let I=0;I<E;I++){let L=(u+I)*3;h.set(_[L],_[L+1],_[L+2]),S==="position"?h.applyMatrix4(y.matrix):h.applyMatrix3(m).normalize(),_[L]=h.x,_[L+1]=h.y,_[L+2]=h.z}}}let T=t.indexOf(y)*4;if(p[T]=u,p[T+1]=E,p[T+2]=f,p[T+3]=g.index?g.index.count:E,g.index){let S=g.index;for(let M=0;M<S.count;M++)l[f+M]=S.getX(M)+u;f+=S.count}else{for(let S=0;S<E;S++)l[f+S]=u+S;f+=E}u+=E}for(let y of n){let g=e.attributes[y];i.setAttribute(y,new yt(s[y],g.itemSize,g.normalized))}return i.setIndex(new yt(l,1)),i.computeBoundingBox(),i.computeBoundingSphere(),Object.assign(i.userData,e.userData),i.userData.bpPrimitiveRanges=p,i}function nm(t){let e=t.elements,n=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];for(let o=0;o<16;o++)if(Math.abs(e[o]-n[o])>1e-9)return!1;return!0}function Oa(t,e={}){let n=0,o=0,r=[];t.traverse(s=>{s.isMesh&&(n+=1),s.children.length>1&&r.push(s)});let i=new Set;for(let s of r){if(e.keepSeparate&&e.keepSeparate(s))continue;let c=new Map;for(let l of s.children){if(!Qh(l,e.isPrimitive))continue;let u=[l.material.uuid,Jh(l.geometry),l.castShadow?1:0,l.receiveShadow?1:0,l.renderOrder,l.visible?1:0,l.layers.mask].join("#"),f=c.get(u);f||c.set(u,f=[]),f.push(l)}for(let l of c.values()){if(l.length<2)continue;let u=l[0],f=tm(l),p=new We(f,u.material);p.name=u.name,p.castShadow=u.castShadow,p.receiveShadow=u.receiveShadow,p.renderOrder=u.renderOrder,p.visible=u.visible,p.frustumCulled=u.frustumCulled,p.layers.mask=u.layers.mask,Object.assign(p.userData,u.userData),p.userData.bpMergedPrimitives=l.length;let h=s.children.indexOf(u);for(let m of l)i.add(m.geometry),m.removeFromParent();s.children.splice(Math.min(h,s.children.length),0,p),p.parent=s,p.dispatchEvent({type:"added"})}}for(let s of i)s.dispose();return t.traverse(s=>{s.isMesh&&(o+=1)}),{before:n,after:o}}function Na(t){let e=t?.parser?.associations;return e?n=>{let o=e.get(n);return!!o&&o.primitives!==void 0&&o.nodes===void 0}:()=>!1}function Ba(t){let e=t?.userData?.bpPrimitiveRanges,n=t?.getAttribute?.("position");if(!e||!n||e.length<8||n.isInterleavedBufferAttribute)return[t];let o=t.index,r=[];for(let i=0;i+3<e.length;i+=4){let s=e[i],c=e[i+1],l=e[i+2],u=e[i+3],f=new Vt;if(f.setAttribute("position",new yt(n.array.subarray(s*3,(s+c)*3),3)),o){let p=new Uint32Array(u);for(let h=0;h<u;h++)p[h]=o.getX(l+h)-s;f.setIndex(new yt(p,1))}r.push(f)}return r}var uf="blueprints.edgeMode",om="blueprints.edgesEnabled",po="none",ho="transparent",gr="opaque",rm=20,ff=2.5,df=0,_i=35e-5,Fa=2e-6;function im(t){let n=(Array.isArray(t?.material)?t.material[0]:t?.material)?.userData?.layerDepthBias??0;return(Number(n)+1)*Fa}var mr=1,pf=4,sm=.0012,am=.0036,cm=.02,lm=.0035,cf=.012;function lf(t){return t===po||t===ho||t===gr?t:t==="1"||t==="true"?ho:t==="0"||t==="false"?po:null}function hf(){try{let t=lf(localStorage.getItem(uf));if(t)return t;let e=lf(localStorage.getItem(om));if(e)return Ua(e),e}catch{}return ho}function Ua(t){try{localStorage.setItem(uf,t)}catch{}}function Dt(t){return!!(t&&t.userData&&t.userData.isEdgeOverlay)}function um(t){return Ba(t).map(e=>fm(e))}function Ri(t){if(t.length===1)return t[0];let e=0;for(let r of t)e+=r.length;let n=new Float32Array(e),o=0;for(let r of t)n.set(r,o),o+=r.length;return n}function fm(t){let e=t?.getAttribute?.("position");if(!e||!e.count)return new Float32Array(0);let n=new $l(t,rm),o=n.getAttribute("position"),r=o&&o.array?o.array instanceof Float32Array?o.array.slice():Float32Array.from(o.array):new Float32Array(0);return n.dispose(),r}function dm(t,e){if(!e.length)return t;if(!t.length)return e;let n=new Float32Array(t.length+e.length);return n.set(t,0),n.set(e,t.length),n}var Ai=new k;function mf(t){let e=[];for(let n=0;n+5<t.length;n+=6){let o=t[n],r=t[n+1],i=t[n+2],s=t[n+3],c=t[n+4],l=t[n+5],u=s-o,f=c-r,p=l-i,h=Math.hypot(u,f,p);h<1e-6||e.push({ax:o,ay:r,az:i,bx:s,by:c,bz:l,dx:u/h,dy:f/h,dz:p/h,len:h})}return e}function pm(t,e,n,o,r,i){let s=m=>Math.round(m/5e-4),c=s(t),l=s(e),u=s(n),f=s(o),p=s(r),h=s(i);if(c>f||c===f&&l>p||c===f&&l===p&&u>h){let m=c;c=f,f=m;let y=l;l=p,p=y;let g=u;u=h,h=g}return`${c},${l},${u},${f},${p},${h}`}function gf(t){let e=mf(t),n=[],o=new Set;for(let r=0;r<e.length;r++){let i=e[r];for(let s=r+1;s<e.length;s++){let c=e[s];if(Math.abs(i.dx*c.dx+i.dy*c.dy+i.dz*c.dz)<.985)continue;let u=i.ax-c.ax,f=i.ay-c.ay,p=i.az-c.az,h=u*i.dx+f*i.dy+p*i.dz,m=u-h*i.dx,y=f-h*i.dy,g=p-h*i.dz,E=Math.hypot(m,y,g);if(E<sm||E>am)continue;let x=(c.ax-i.ax)*i.dx+(c.ay-i.ay)*i.dy+(c.az-i.az)*i.dz,T=(c.bx-i.ax)*i.dx+(c.by-i.ay)*i.dy+(c.bz-i.az)*i.dz,S=Math.max(0,Math.min(x,T)),M=Math.min(i.len,Math.max(x,T));if(M-S<cm)continue;let _=-m/E*(E*.5),I=-y/E*(E*.5),L=-g/E*(E*.5),z=i.ax+i.dx*S+_,P=i.ay+i.dy*S+I,V=i.az+i.dz*S+L,C=i.ax+i.dx*M+_,U=i.ay+i.dy*M+I,v=i.az+i.dz*M+L,B=pm(z,P,V,C,U,v);o.has(B)||(o.add(B),n.push(z,P,V,C,U,v))}}return new Float32Array(n)}function hm(t){let e=t.getAttribute("position"),n=t.getIndex(),o=0,r=0,i=0,s=n?n.count:e.count,c=u=>{let f=n?n.getX(u):u;return[e.getX(f),e.getY(f),e.getZ(f)]};for(let u=0;u+2<s;u+=3){let f=c(u),p=c(u+1),h=c(u+2),m=p[0]-f[0],y=p[1]-f[1],g=p[2]-f[2],E=h[0]-f[0],x=h[1]-f[1],T=h[2]-f[2];o+=y*T-g*x,r+=g*E-m*T,i+=m*x-y*E}let l=Math.hypot(o,r,i)||1;return{x:o/l,y:r/l,z:i/l}}function mm(t,e){let n=t.getAttribute("position"),o,r,i;Math.abs(e.z)<.9?(o=-e.y,r=e.x,i=0):(o=0,r=-e.z,i=e.y);let s=Math.hypot(o,r,i)||1;o/=s,r/=s,i/=s;let c=e.y*i-e.z*r,l=e.z*o-e.x*i,u=e.x*r-e.y*o,f=1/0,p=-1/0,h=1/0,m=-1/0;for(let y=0;y<n.count;y++){let g=n.getX(y),E=n.getY(y),x=n.getZ(y),T=g*o+E*r+x*i,S=g*c+E*l+x*u;T<f&&(f=T),T>p&&(p=T),S<h&&(h=S),S>m&&(m=S)}return Math.min(p-f,m-h)}function gm(t){let e=t.getAttribute("position");if(!e||e.count<3)return!1;let n=hm(t),o=mm(t,n);return n.z>.5?o>cf:n.z<-.5||(t.boundingBox||t.computeBoundingBox(),t.boundingBox.max.z-t.boundingBox.min.z<.05)?!1:o>cf}function yf(t,e){t.updateWorldMatrix(!0,!1);let n=t.matrixWorld,o=new Float32Array(e.length);for(let r=0;r<e.length;r+=3)Ai.set(e[r],e[r+1],e[r+2]).applyMatrix4(n),o[r]=Ai.x,o[r+1]=Ai.y,o[r+2]=Ai.z;return o}function ym(t,e,n){if(!n||n.length<6)return t;let o=yf(e,t),r=mf(n),i=[];for(let s=0;s+5<t.length;s+=6){let c=o[s],l=o[s+1],u=o[s+2],f=o[s+3],p=o[s+4],h=o[s+5],m=f-c,y=p-l,g=h-u,E=Math.hypot(m,y,g);if(E<1e-6)continue;let x=m/E,T=y/E,S=g/E,M=!1;for(let _ of r){if(Math.abs(x*_.dx+T*_.dy+S*_.dz)<.95)continue;let L=c-_.ax,z=l-_.ay,P=u-_.az,V=L*_.dx+z*_.dy+P*_.dz,C=L-V*_.dx,U=z-V*_.dy,v=P-V*_.dz;if(Math.hypot(C,U,v)>lm)continue;let B=(c-_.ax)*_.dx+(l-_.ay)*_.dy+(u-_.az)*_.dz,H=(f-_.ax)*_.dx+(p-_.ay)*_.dy+(h-_.az)*_.dz,O=Math.min(B,H),Y=Math.max(B,H);if(Math.min(Y,_.len)-Math.max(O,0)>.01){M=!0;break}}M||i.push(t[s],t[s+1],t[s+2],t[s+3],t[s+4],t[s+5])}return new Float32Array(i)}function bm(t,e){if(!t)return;let n=Math.max(0,Math.min(1,Number(e)||0));n<1?(t.transparent=!0,t.opacity=n,t.depthWrite=!1):(t.transparent=!1,t.opacity=1),t.needsUpdate=!0}function xm(t){if(!t?.visible)return 0;let e=Array.isArray(t.material)?t.material[0]:t.material;return e&&e.transparent&&typeof e.opacity=="number"?e.opacity:1}function wm(t,e=ho){return e===po?0:e===gr?t?.visible===!1?0:1:xm(t)}function Va(t,e,n=1,o=Fa){let r=Math.max(0,Math.min(1,Number(n)||0)),i=Number.isFinite(o)?o:Fa,s=new xn({color:df,linewidth:ff,worldUnits:!1,toneMapped:!1,depthTest:!0,depthWrite:!1,transparent:r<1,opacity:r<1?r:1,clippingPlanes:t,clipIntersection:!1});return s.onBeforeCompile=c=>{c.vertexShader=c.vertexShader.replace(`vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );`,`vec4 start = modelViewMatrix * vec4( instanceStart, 1.0 );
			vec4 end = modelViewMatrix * vec4( instanceEnd, 1.0 );
			start.z += ${_i};
			end.z += ${_i};`),c.fragmentShader=c.fragmentShader.replace("#include <logdepthbuf_fragment>",`#include <logdepthbuf_fragment>
			#if ${ja}
				gl_FragDepth -= ${i};
			#else
				gl_FragDepth = gl_FragCoord.z - ${i};
			#endif`)},s.customProgramCacheKey=()=>`bp-edge-depth-bias-r${pf}-${i}-${_i}`,e&&s.resolution.set(e.x,e.y),s}function bf(t,e,n,o){let r=Math.max(0,Math.min(1,Number(e)||0)),i=Va(n,null,r);i.depthTest=!1,i.depthWrite=!1,i.transparent=!0,i.opacity=r;let s=i.onBeforeCompile?.bind(i),c=i.customProgramCacheKey?.bind(i);i.customProgramCacheKey=()=>`${c?c():"edge"}|peelEdge1`,i.onBeforeCompile=(f,p)=>{s?.(f,p),f.uniforms.uPeelStage=o.stage,f.uniforms.tPrevViewZ=o.prevZ,f.uniforms.tPeelViewZ=o.peelZ,f.uniforms.tOpaqueViewZ=o.opaqueZ,f.uniforms.uViewZEps=o.eps,f.uniforms.uBpPeelRes=o.resolution,f.vertexShader=f.vertexShader.replace("void main() {",`varying float vBpEdgeViewZ;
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
			gl_FragColor = vec4( diffuseColor.rgb, alpha );`)},i.needsUpdate=!0;let l=new Jt;l.setPositions(t);let u=new qn(l,i);return u.frustumCulled=!1,u.matrixAutoUpdate=!1,u.renderOrder=1e3,u.raycast=()=>{},u.userData.isPeeledEdgeBatch=!0,u}function ki(t){if(!t)return;t.parent?.remove(t),t.geometry?.dispose?.();let e=t.material;if(Array.isArray(e))for(let n of e)n?.dispose?.();else e?.dispose?.()}function xf(t){if(!t)return;let e=[];t.traverse(n=>{Dt(n)&&e.push(n)});for(let n of e)ki(n)}function Kn(t,e){t&&t.traverse(n=>{Dt(n)&&(n.visible=e)})}function wf(t,e,n){if(!t)return;let o=Math.max(1,e),r=Math.max(1,n);t.traverse(i=>{if(!Dt(i)||!i.material)return;let s=Array.isArray(i.material)?i.material:[i.material];for(let c of s)c?.resolution&&c.resolution.set(o,r)})}function Wa(t,e){if(!t)return;let n=e||[];t.traverse(o=>{if(!Dt(o)||!o.material)return;let r=Array.isArray(o.material)?o.material:[o.material];for(let i of r){if(!i)continue;let s=i.clippingPlanes?i.clippingPlanes.length:0;i.clippingPlanes=n,i.clipIntersection=!1,s!==n.length&&(i.needsUpdate=!0)}})}function Em(t,e,n){let o=Ef(t);if(e==="grout")return Ri(o.map(r=>gf(r)));if(e==="tile"||e==="floor_tile"||e==="wall_tile"){let r=t.userData.bpTileCapMask;(!Array.isArray(r)||r.length!==o.length)&&(r=Ba(t.geometry).map(s=>gm(s)),t.userData.bpTileCapMask=r);let i=o.filter((s,c)=>r[c]);return i.length?ym(Ri(i),t,n):new Float32Array(0)}return Ri(o)}function Ef(t){let e=t.userData.bpHardEdgeParts;return(!Array.isArray(e)||t.userData.bpHardEdgeGeometry!==t.geometry)&&(e=um(t.geometry),t.userData.bpHardEdgeParts=e,delete t.userData.bpTileCapMask,t.userData.bpHardEdgeGeometry=t.geometry),e}function vm(t,e){if(t.bpPackedSource===e)return;t.bpPackedSource=e;let n=new Jt,o=t.geometry;e.length>=6?(n.setPositions(e),t.geometry=n,t.computeLineDistances()):t.geometry=n,o?.dispose?.()}function Mm(t,e,n,o,r){t.updateWorldMatrix(!0,!1),e.bpPackedSource=null;let i=Em(t,o,r),s=Pi(n,t.matrixWorld),c=Mf(t.geometry,s),l=dm(i,c),u=new Jt,f=e.geometry;l.length>=6?(u.setPositions(l),e.geometry=u,e.computeLineDistances()):e.geometry=u,f?.dispose?.()}function Tm(t){let e=[],n=t.get("grout")||[];for(let o of n){if(!o||!o.isMesh||!o.geometry)continue;let r=Ri(Ef(o).map(s=>gf(s)));if(r.length<6)continue;let i=yf(o,r);for(let s=0;s<i.length;s++)e.push(i[s])}return new Float32Array(e)}function vf(t,e,n={}){let o=n.clippingPlanes??[],r=n.resolution||null,i=n.edgeMode??ho,s=e?Tm(t):new Float32Array(0);for(let[c,l]of t)for(let u of l){if(!u||!u.isMesh||!u.geometry||Dt(u))continue;let f=null;for(let y of u.children)if(Dt(y)){f=y;break}let p=u.userData.bpModelReplaced?u.userData.bpModelEdgePositions:null;if(!e||u.userData.bpModelReplaced&&!(p instanceof Float32Array)){f&&ki(f);continue}f&&!f.isLineSegments2&&(ki(f),f=null);let h=wm(u,i),m=im(u);if(f){let y=f.material,g=y?.customProgramCacheKey?.(),E=`bp-edge-depth-bias-r${pf}-${m}-${_i}`;if(!y||typeof y.customProgramCacheKey!="function"||g!==E){ki(f);let x=Va(o,r,h,m),T=new Jt;f=new qn(T,x),f.name=`${c}__edges`,f.userData.isEdgeOverlay=!0,f.userData.edgeLabel=c,f.raycast=()=>{},f.renderOrder=1e3,f.layers.set(mr),u.add(f)}else y.color&&y.color.setHex(df),typeof y.linewidth=="number"&&(y.linewidth=ff),y.clippingPlanes=o,y.clipIntersection=!1,r&&y.resolution&&y.resolution.set(r.x,r.y),bm(y,h),y.needsUpdate=!0}else{let y=Va(o,r,h,m),g=new Jt;f=new qn(g,y),f.name=`${c}__edges`,f.userData.isEdgeOverlay=!0,f.userData.edgeLabel=c,f.raycast=()=>{},f.renderOrder=1e3,f.layers.set(mr),u.add(f)}f.layers.set(mr),p instanceof Float32Array?vm(f,p):Mm(u,f,o,c,s)}}function Sm(t){if(!t.isMesh||Dt(t))return!1;let e=Array.isArray(t.material)?t.material[0]:t.material;return!!(e&&e.transparent&&e.opacity<1-1e-4)}function Ga(t,e,n,o,r={}){if(!o)return;let i=!!r.reuseDepth,s=!1;if(o.traverse(g=>{Dt(g)&&(s=!0)}),!s){za(t);return}let c=t.autoClear,l=e.background,u=e.overrideMaterial,f=n.layers.mask;if(e.background=null,t.autoClear=!1,i){Kn(o,!0),n.layers.set(mr),t.render(e,n),n.layers.mask=f,e.background=l,e.overrideMaterial=u,t.autoClear=c,za(t);return}Kn(o,!1);let p=[];o.traverse(g=>{!Sm(g)||g.visible===!1||(p.push(g),g.visible=!1)});let h=[],m=new Set;e.traverse(g=>{if(!g.isMesh||Dt(g)||g.visible===!1)return;let E=Array.isArray(g.material)?g.material:[g.material];for(let x of E)!x||m.has(x)||(m.add(x),h.push({mat:x,colorWrite:x.colorWrite!==!1,depthWrite:x.depthWrite!==!1}),x.colorWrite=!1,x.depthWrite=!0)}),e.overrideMaterial=null,t.clearDepth();try{t.render(e,n)}finally{for(let g of h)g.mat.colorWrite=g.colorWrite,g.mat.depthWrite=g.depthWrite;for(let g of p)g.visible=!0}Kn(o,!0);let y=[];r.opaqueEdgesOnly&&o.traverse(g=>{if(!Dt(g))return;let E=Array.isArray(g.material)?g.material[0]:g.material;E&&E.transparent&&E.opacity<1-1e-4&&(y.push(g),g.visible=!1)}),n.layers.set(mr);try{t.render(e,n)}finally{for(let g of y)g.visible=!0}n.layers.mask=f,e.background=l,e.overrideMaterial=u,t.autoClear=c,za(t)}function za(t){t.state.buffers.color.setMask(!0),t.state.buffers.depth.setMask(!0)}function qa(t){return!!(t?.userData?.bpStage||t?.userData?.bpSceneContent)}function _f(t){let e=Number(t);return Number.isFinite(e)&&e>1e-4&&e<1-1e-4}var Tf=!0,Sf=5,Xa=12,Am=Xa,Rf=.001,_m=.5,Rm=1;function Af(t){let e=String(t.length);for(let n of t){let o=Array.isArray(n.material)?"m":n.material?.id??0;e+=`|${n.id}:${o}:${n.geometry?.id??0}`;let r=n.children;if(r)for(let i=0;i<r.length;i++){let s=r[i];s?.userData?.isEdgeOverlay&&(e+=`>${s.id}:${s.geometry?.id??0}`)}}return e}var Ci=1e5,ln={value:0},ft={tPrevViewZ:{value:null},tPeelViewZ:{value:null},tOpaqueViewZ:{value:null},uViewZEps:{value:Rf},uResolution:{value:new et(1,1)}};function $a(t){let e=t?.userData?.shader;if(!e?.uniforms)return;let n=e.uniforms;n.uPeelStage&&(n.uPeelStage.value=ln.value),n.tPrevViewZ&&(n.tPrevViewZ.value=ft.tPrevViewZ.value),n.tPeelViewZ&&(n.tPeelViewZ.value=ft.tPeelViewZ.value),n.tOpaqueViewZ&&(n.tOpaqueViewZ.value=ft.tOpaqueViewZ.value),n.uViewZEps&&(n.uViewZEps.value=ft.uViewZEps.value),n.uResolution&&n.uResolution.value.copy(ft.uResolution.value)}function yr(t){if(!t||t.userData.depthPeelPatched)return;t.userData.depthPeelPatched=!0;let e=t.customProgramCacheKey?.bind(t);t.customProgramCacheKey=()=>`${e?e():t.type}|depthPeel11|${t.defines?.USE_BP_PEEL?1:0}`;let n=t.onBeforeCompile?.bind(t);t.onBeforeCompile=(o,r)=>{n?.(o,r),o.uniforms.uPeelStage=ln,o.uniforms.tPrevViewZ=ft.tPrevViewZ,o.uniforms.tPeelViewZ=ft.tPeelViewZ,o.uniforms.tOpaqueViewZ=ft.tOpaqueViewZ,o.uniforms.uViewZEps=ft.uViewZEps,o.uniforms.uResolution=ft.uResolution,t.userData.shader=o,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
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
			if (peelZ > ${(Ci*.5).toFixed(1)}) discard;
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
#endif`)},t.needsUpdate=!0}function Ka(t,e){for(let n of t){if(!n)continue;let o=!!(n.defines&&Object.prototype.hasOwnProperty.call(n.defines,"USE_BP_PEEL"));e!==o&&(n.defines||(n.defines={}),e?n.defines.USE_BP_PEEL="1":delete n.defines.USE_BP_PEEL,n.needsUpdate=!0)}}function kf(t){let e=new et,n=new at,o=null,r=null,i=null,s=null,c=null,l=null,u=new Co(-1,1,1,-1,0,1),f=new Yt,p=new Wn({uniforms:{tOpaque:{value:null},tAccum:{value:null},uBackground:{value:new at(1118481)}},vertexShader:`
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
    `,depthTest:!1,depthWrite:!1,toneMapped:!0}),h=new We(new Dn(2,2),p);f.add(h);let m=new Wn({uniforms:{tSrc:{value:null}},vertexShader:`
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
    `,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:Tl,blendSrc:Cs,blendDst:_o,blendSrcAlpha:Cs,blendDstAlpha:_o,blendEquation:Qr}),y=new We(new Dn(2,2),m),g=new Yt;g.add(y);let E=new Wn({uniforms:{uValue:{value:0}},vertexShader:`
      void main() {
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,fragmentShader:`
      uniform float uValue;
      void main() {
        gl_FragColor = vec4(uValue, 0.0, 0.0, 1.0);
      }
    `,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:rr}),x=new We(new Dn(2,2),E),T=new Yt;T.add(x);let S=new Wn({vertexShader:`
      void main() {
        gl_Position = vec4(position.xy, 0.0, 1.0);
      }
    `,fragmentShader:`
      void main() {
        gl_FragColor = vec4(0.0, 0.0, 0.0, 0.0);
      }
    `,depthTest:!1,depthWrite:!1,toneMapped:!1,blending:rr}),M=new We(new Dn(2,2),S),_=new Yt;_.add(M);function I(){t.state.buffers.color.setMask(!0),t.state.buffers.depth.setMask(!0)}function L(N){I();let K=t.autoClear;t.setRenderTarget(N),t.autoClear=!1,t.render(_,u),t.autoClear=K}let z=new Wn({vertexShader:`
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
    `,depthTest:!0,depthWrite:!0,toneMapped:!1,side:Mt,clipping:!0,blending:rr});function P(N,K,q={}){E.uniforms.uValue.value=K;let de=t.autoClear;I(),t.setRenderTarget(N),q.clearDepth&&(t.setClearColor(0,1),t.clear(!1,!0,!1)),t.autoClear=!1,t.render(T,u),t.autoClear=de}function V(){o?.dispose(),r?.dispose(),i?.dispose(),s?.dispose(),c?.dispose(),l?.dispose(),o=null,r=null,i=null,s=null,c=null,l=null}let C=0;function U(N,K,q){let de=Math.max(1,Math.floor(N)),ce=Math.max(1,Math.floor(K)),oe=Math.min(1,Math.max(.25,q)),ue=Math.max(1,Math.floor(de*oe)),ne=Math.max(1,Math.floor(ce*oe));if(o&&o.width===de&&o.height===ce&&i&&i.width===ue&&i.height===ne&&C===oe)return;V(),C=oe,o=new so(de,ce,{format:ir,type:ei,colorSpace:Ft,depthBuffer:!0,stencilBuffer:!1});let _e={format:ir,type:Dl,depthBuffer:!0,stencilBuffer:!1,magFilter:Ro,minFilter:Ro};r=new so(ue,ne,_e),i=new so(ue,ne,_e),s=new so(ue,ne,_e),c=new so(ue,ne,{format:ir,type:ei,colorSpace:Ft,depthBuffer:!1,stencilBuffer:!1,magFilter:Pn,minFilter:Pn}),l=new so(ue,ne,{format:ir,type:ei,colorSpace:Ft,depthBuffer:!1,stencilBuffer:!1,magFilter:Pn,minFilter:Pn}),p.uniforms.tOpaque.value=o.texture,p.uniforms.tAccum.value=c.texture,ft.tOpaqueViewZ.value=r.texture,ft.uResolution.value.set(ue,ne)}function v(N){let K=[],q=[];return N?(N.traverse(de=>{if(!de.isMesh||!de.visible||Dt(de))return;let ce=de,oe=Array.isArray(ce.material)?ce.material:[ce.material],ue=!1;for(let ne of oe)if(ne&&ne.transparent&&ne.opacity<1-1e-4){ue=!0;break}ue?q.push(ce):K.push(ce)}),{opaque:K,transparent:q}):{opaque:K,transparent:q}}function B(N,K){for(let q of N)q.visible=K}function H(N,K){N.blending=K.blending,N.blendSrc=K.blendSrc,N.blendDst=K.blendDst,N.blendSrcAlpha=K.blendSrcAlpha,N.blendDstAlpha=K.blendDstAlpha,N.blendEquation=K.blendEquation,N.blendEquationAlpha=K.blendEquation}let O={meshes:[],sources:[],key:""},Y={meshes:[],sources:[],key:""},me="",F="",X=new Yt,fe=new Yt,pe=new Yt,ve=[];function te(N){for(let K of N.meshes)K.geometry.dispose();N.meshes=[],N.sources=[],N.key=""}function Ae(){for(let N of ve){pe.remove(N),N.geometry?.dispose?.();let K=N.material;if(Array.isArray(K))for(let q of K)q?.dispose?.();else K?.dispose?.()}ve=[]}function re(){te(O),te(Y),Ae(),me="",F=""}function ee(N){if(Ae(),!N.length)return;let K=new Map,q=new k;for(let ce of N){let oe=null;for(let it of ce.children)if(Dt(it)){oe=it;break}if(!oe?.geometry)continue;let ue=oe.material,ne=ue&&ue.transparent&&typeof ue.opacity=="number"?ue.opacity:1;if(!(ne<1-1e-4))continue;let _e=oe.geometry.getAttribute("instanceStart"),Pe=oe.geometry.getAttribute("instanceEnd");if(!_e||!Pe||!_e.count)continue;let It=ne.toFixed(3),wt=K.get(It);wt||(wt={opacity:ne,planes:ue.clippingPlanes||[],chunks:[]},K.set(It,wt)),ce.updateWorldMatrix(!0,!1);let Ye=_e.count,Et=new Float32Array(Ye*6);for(let it=0;it<Ye;it++)q.fromBufferAttribute(_e,it).applyMatrix4(ce.matrixWorld),Et[it*6]=q.x,Et[it*6+1]=q.y,Et[it*6+2]=q.z,q.fromBufferAttribute(Pe,it).applyMatrix4(ce.matrixWorld),Et[it*6+3]=q.x,Et[it*6+4]=q.y,Et[it*6+5]=q.z;wt.chunks.push(Et)}let de={stage:ln,prevZ:ft.tPrevViewZ,peelZ:ft.tPeelViewZ,opaqueZ:ft.tOpaqueViewZ,eps:ft.uViewZEps,resolution:ft.uResolution};for(let ce of K.values()){let oe=0;for(let Pe of ce.chunks)oe+=Pe.length;if(oe<6)continue;let ue=new Float32Array(oe),ne=0;for(let Pe of ce.chunks)ue.set(Pe,ne),ne+=Pe.length;let _e=bf(ue,ce.opacity,ce.planes,de);pe.add(_e),ve.push(_e)}}function ge(N,K,q,de){if(!q.length)return;let ce=`${Af(q)}#${Af(K)}`;de&&de===me&&ce===F&&O.meshes.length||(he(O,N,q),he(Y,N,K),O.sources.length===q.length&&Y.sources.length===K.length&&(ee(q),me=de||"",F=ce))}function ae(N){return Object.keys(N.attributes).sort().join(",")}function Ee(N){let K=N.geometry,q=K.index?K.toNonIndexed():K.clone();return q.applyMatrix4(N.matrixWorld),q}function he(N,K,q){let de=String(q.length);for(let oe of q){let ue=Array.isArray(oe.material)?"m":oe.material?.id||0;de+=`.${oe.id}:${ue}`}if(de===N.key)return;K.updateWorldMatrix(!0,!0),te(N),N.key=de;let ce=new Map;for(let oe of q){if(!oe.geometry||Array.isArray(oe.material)||!oe.material)continue;let ue=`${oe.material.uuid}:${ae(oe.geometry)}`,ne=ce.get(ue);ne||(ne={mat:oe.material,meshes:[]},ce.set(ue,ne)),ne.meshes.push(oe)}for(let oe of ce.values()){let ue=[];try{for(let Pe of oe.meshes)ue.push(Ee(Pe));let ne=Ou(ue,!1);if(!ne)continue;let _e=new We(ne,oe.mat);_e.frustumCulled=!1,_e.matrixAutoUpdate=!1,_e.renderOrder=0,_e.castShadow=oe.meshes.some(Pe=>Pe.castShadow),_e.receiveShadow=oe.meshes.some(Pe=>Pe.receiveShadow),_e.userData.isPeelBatch=!0,N.meshes.push(_e),N.sources.push(...oe.meshes)}catch{}finally{for(let ne of ue)ne.dispose()}}}function se(N,K,q,de,ce=[]){if(!N.meshes.length||N.sources.length!==K.length)return t.render(q,de),!1;X.environment=q.environment,X.environmentIntensity=q.environmentIntensity,X.fog=q.fog;let oe=[];for(let ne of q.children)ne.isLight&&oe.push(ne);for(let ne of oe)X.add(ne);for(let ne of N.meshes)X.add(ne);let ue=ce.map(ne=>({obj:ne,parent:ne.parent}));for(let{obj:ne}of ue)X.add(ne);t.render(X,de);for(let{obj:ne,parent:_e}of ue)(_e||q).add(ne);for(let ne of N.meshes)X.remove(ne);for(let ne of oe)q.add(ne);return!0}function He(N,K,q){se(O,q,N,K)}function Se(N,K,q,de=[]){!q.length&&!de.length||se(Y,q,N,K,de)}function ot(N,K,q,de=[]){if(!Y.meshes.length||Y.sources.length!==K.length)return!1;fe.overrideMaterial=q;for(let oe of Y.meshes)fe.add(oe);let ce=de.map(oe=>({obj:oe,parent:oe.parent}));for(let{obj:oe}of ce)fe.add(oe);t.render(fe,N);for(let{obj:oe,parent:ue}of ce)ue?.add(oe);fe.overrideMaterial=null;for(let oe of Y.meshes)fe.remove(oe);return!0}function De(N){let K=new Set;for(let q of N){let de=Array.isArray(q.material)?q.material:[q.material];for(let ce of de)ce&&K.add(ce)}return[...K]}function tt(N,K,q){if(!q)return;let de=q.visible,ce=N.background,oe=t.autoClear;q.visible=!1;let ue=N.children.filter(ne=>qa(ne)&&ne.visible);for(let ne of ue)ne.visible=!1;N.background=null,t.autoClear=!1,I(),t.clearDepth(),t.render(N,K);for(let ne of ue)ne.visible=!0;q.visible=de,N.background=ce,t.autoClear=oe}function ze(N){return N.children.filter(K=>K.userData?.blueprintAnnotations)}function rt(N,K){for(let q of N)q.visible=K}function j(N,K,q){ze(N).some(de=>de.visible)&&tt(N,K,q)}function be(N,K,q,de={}){Kn(q,!1);let ce=ze(N),oe=ce.map(ue=>ue.visible);rt(ce,!1),t.setRenderTarget(null),t.autoClear=!0,t.render(N,K),de.skipEdges||Ga(t,N,K,q,{reuseDepth:!!de.reuseDepth}),ce.forEach((ue,ne)=>{ue.visible=oe[ne]}),j(N,K,q)}function Te(N,K,q,de,ce={}){if(!(Tf&&(typeof de=="function"?de():!!de)))return Ve(),ln.value=0,be(N,K,q,{reuseDepth:!0}),!1;if(ce.quality!=="high"){ln.value=0,be(N,K,q,{reuseDepth:!0});let G=ce.batchKey||"";if(q&&!ce.deferPrime&&G!==me){let xe=v(q);ge(q,xe.opaque,xe.transparent,G)}return!0}let{opaque:ue,transparent:ne}=v(q);if(!ne.length)return ln.value=0,be(N,K,q,{reuseDepth:!0}),!1;q&&ge(q,ue,ne,ce.batchKey||"");let _e=ce.quality==="high",Pe=_e?Rm:_m,It=_e?Xa:Sf;t.getDrawingBufferSize(e),U(e.x,e.y,Pe);let wt=t.autoClear,Ye=t.toneMapping,Et=N.background;Et instanceof at?n.copy(Et):n.set(1118481),p.uniforms.uBackground.value.copy(n);let it=[];for(let G of[...ue,...ne])it.push({mesh:G,visible:G.visible});let qt=De(ne),R=[];for(let G of qt)yr(G),R.push({mat:G,snap:{blending:G.blending,blendSrc:G.blendSrc,blendDst:G.blendDst,blendSrcAlpha:G.blendSrcAlpha,blendDstAlpha:G.blendDstAlpha,blendEquation:G.blendEquation,blendEquationAlpha:G.blendEquationAlpha,depthWrite:G.depthWrite,depthTest:G.depthTest,transparent:G.transparent,opacity:G.opacity,colorWrite:G.colorWrite,side:G.side,forceSinglePass:G.forceSinglePass}});Ka(qt,!0);let Q=new Map;for(let G of ne)Q.set(G,G.onBeforeRender),G.onBeforeRender=function(Wt,Ke,pn,gt,Lt,Sn){let On=Array.isArray(Lt)?Lt:[Lt];for(let yo of On)yo&&$a(yo);let Vo=Q.get(G);typeof Vo=="function"&&Vo.call(this,Wt,Ke,pn,gt,Lt,Sn)};let Z=null;for(let G of qt)if(G.clippingPlanes?.length){Z=G.clippingPlanes;break}if(!Z)for(let G of ue){let xe=Array.isArray(G.material)?G.material:[G.material];for(let Wt of xe)if(Wt?.clippingPlanes?.length){Z=Wt.clippingPlanes;break}if(Z)break}z.clippingPlanes=Z||[],z.clipIntersection=!1,N.background=null,t.autoClear=!0,ln.value=0;let $=[];for(let G of N.children)G!==q&&(G.isLight||qa(G)||($.push({obj:G,visible:G.visible}),G.visible=!1));let le=N.children.filter(G=>G!==q&&qa(G)&&G.visible);function $e(){for(let[G,xe]of Q)G.onBeforeRender=xe}function Oe(){for(let{mat:G,snap:xe}of R)H(G,xe),G.blendEquationAlpha=xe.blendEquationAlpha,G.depthWrite=xe.depthWrite,G.depthTest=xe.depthTest,G.transparent=xe.transparent,G.opacity=xe.opacity,G.colorWrite=xe.colorWrite!==!1,G.side=xe.side,G.forceSinglePass=xe.forceSinglePass,G.needsUpdate=!0;for(let{mesh:G,visible:xe}of it)G.visible=xe;for(let{obj:G,visible:xe}of $)G.visible=xe;for(let G of le)G.visible=!0;return $e(),Ka(qt,!1),ln.value=0,N.background=Et,N.overrideMaterial=null,t.toneMapping=Ye,t.setRenderTarget(null),t.autoClear=!0,be(N,K,q),t.autoClear=wt,!1}if(B(ne,!1),B(ue,!0),Kn(q,!1),I(),t.setRenderTarget(o),t.setClearColor(0,0),t.clear(),Se(N,K,ue,le),t.setRenderTarget(r),t.setClearColor(0,1),P(r,Ci,{clearDepth:!0}),_e){let G=new Float32Array(4);try{t.readRenderTargetPixels(r,2,2,1,1,G)}catch{G[0]=0}if(!Number.isFinite(G[0])||G[0]<Ci*.5)return Oe()}let Me=N.overrideMaterial;t.setRenderTarget(r),t.autoClear=!1,ot(K,ue,z,le)||(N.overrideMaterial=z,t.render(N,K),N.overrideMaterial=Me),t.autoClear=!0,ft.tOpaqueViewZ.value=r.texture,L(c),P(s,0),ft.tPrevViewZ.value=s.texture,B(ue,!1);for(let G of le)G.visible=!1;B(ne,!0),Kn(q,!1);let ye=!1;for(let G=0;G<It;G++){ft.tPrevViewZ.value=s.texture,ft.tPeelViewZ.value=s.texture,ln.value=1;for(let{mat:Ke}of R)Ke.depthWrite=!0,Ke.depthTest=!0,Ke.colorWrite=!0,Ke.transparent=!0,Ke.forceSinglePass=!0,H(Ke,{blending:rr,blendSrc:_o,blendDst:ks,blendSrcAlpha:_o,blendDstAlpha:ks,blendEquation:Qr}),$a(Ke);I(),t.setRenderTarget(i),t.setClearColor(0,1),t.clear(!1,!0,!1),P(i,Ci),t.setRenderTarget(i),t.autoClear=!1,He(N,K,ne),t.autoClear=!0,ft.tPeelViewZ.value=i.texture,ln.value=2;for(let{mat:Ke}of R)Ke.depthWrite=!1,Ke.depthTest=!1,Ke.colorWrite=!0,Ke.transparent=!0,Ke.forceSinglePass=!0,H(Ke,{blending:Yr,blendSrc:Sl,blendDst:Ps,blendSrcAlpha:_o,blendDstAlpha:Ps,blendEquation:Qr}),$a(Ke);L(l);let xe=t.autoClear;if(t.autoClear=!1,t.setRenderTarget(l),He(N,K,ne),t.autoClear=xe,ve.length&&l){for(let pn of ve)pn.material?.resolution?.set(l.width,l.height);let Ke=K.layers.mask;K.layers.set(0),t.autoClear=!1,t.render(pe,K),K.layers.mask=Ke,t.autoClear=!0}ye=!0,m.uniforms.tSrc.value=l.texture,t.setRenderTarget(c),t.autoClear=!1,t.render(g,u),t.autoClear=!0;let Wt=s;s=i,i=Wt}if(!ye)return Oe();for(let{mat:G,snap:xe}of R)H(G,xe),G.blendEquationAlpha=xe.blendEquationAlpha,G.depthWrite=xe.depthWrite,G.depthTest=xe.depthTest,G.transparent=xe.transparent,G.opacity=xe.opacity,G.colorWrite=xe.colorWrite!==!1,G.side=xe.side,G.forceSinglePass=xe.forceSinglePass;for(let{mesh:G,visible:xe}of it)G.visible=xe;for(let{obj:G,visible:xe}of $)G.visible=xe;for(let G of le)G.visible=!0;$e(),Kn(q,!0),Ka(qt,!1),ln.value=0,N.background=Et,t.toneMapping=Ye,t.setRenderTarget(null),t.autoClear=!0,t.render(f,u);let Fe=ze(N),Qe=Fe.map(G=>G.visible);return rt(Fe,!1),_e&&q&&Ga(t,N,K,q,{opaqueEdgesOnly:ve.length>0}),Fe.forEach((G,xe)=>{G.visible=Qe[xe]}),j(N,K,q),t.autoClear=wt,!0}function Ve(){(o||O.meshes.length||Y.meshes.length||ve.length)&&(re(),V())}function pt(){re(),V(),p.dispose(),h.geometry.dispose(),m.dispose(),y.geometry.dispose(),E.dispose(),x.geometry.dispose(),S.dispose(),M.geometry.dispose(),z.dispose()}return{render:Te,dispose:pt,MAX_PEELS:Am,MAX_PEELS_FAST:Sf,MAX_PEELS_HIGH:Xa,VIEW_Z_EPSILON:Rf,USE_DEPTH_PEEL:Tf}}var Cf="blueprints.materialMode",Di="solid",br="shaded",mo="realistic",km=[Di,br,mo],Pm={floor:[230,115,20],eps:[70,230,25],masonry:[225,70,40],column:[225,70,40],venec:[200,55,35],plaster:[255,225,120],furniture:[255,150,0],cabinet:[214,148,40],gridfinity:[150,154,160],worktop:[236,233,226],hob:[24,24,27],appliance:[176,190,205],sink:[40,185,195],rug:[150,70,175],light:[255,210,40],door:[210,140,70],wall_plate:[200,85,10],pocket_frame:[235,185,80],wall_gkf:[230,230,235],rafters:[200,85,10],plenum_wool:[0,210,155],racking_strap:[70,70,80],tie_rod:[35,38,44],slope_light:[28,28,30],roofing:[235,15,15],glazing:[140,210,255],slope_naturheld_140:[15,85,245],slope_gkf:[230,230,235],slope_cd:[120,120,130],slope_nonius:[90,90,100],soffit_naturheld_140:[15,85,245],soffit_mineral_wool:[0,210,155],soffit_ud:[120,120,130],soffit_gkf:[230,230,235],soffit_gkb:[230,230,235],soffit_cd:[120,120,130],soffit_nonius:[90,90,100],soffit_duct:[168,176,188],bass_mineral_wool:[0,210,155],bass_gkb:[230,230,235],bass_cd:[120,120,130],bass_wall_hanger:[90,90,100],tile:[222,205,176],grout:[48,46,44],drain:[176,184,190],fixture:[236,236,232],prewall:[196,184,168],screen:[170,210,220],profile:[190,196,200],vanity:[186,140,90]},Ya={floor:0,eps:1,masonry:2,column:2,venec:2,plaster:3,pocket_frame:4,wall_gkf:4,bass_gkb:4,slope_gkf:4,soffit_gkf:4,soffit_gkb:4,furniture:6,cabinet:6,gridfinity:7,worktop:6,hob:7,appliance:7,sink:7,rug:1,light:8,door:6,soffit_ud:8,slope_cd:8,soffit_cd:8,bass_cd:8,slope_nonius:9,soffit_nonius:9,soffit_duct:9,bass_wall_hanger:9,racking_strap:9,tie_rod:9,slope_light:8,wall_plate:9,plenum_wool:10,soffit_mineral_wool:10,bass_mineral_wool:10,rafters:11,roofing:12,slope_naturheld_140:13,soffit_naturheld_140:13,glazing:14,tile:0,grout:0,drain:0,fixture:6,prewall:5,screen:14,profile:7,vanity:6},Cm=2e-6,Dm=3,ja="defined( USE_LOGARITHMIC_DEPTH_BUFFER ) || defined( USE_LOGDEPTHBUF )";function Qa(t,e=0){if(t.userData.layerDepthPatched)return;let n=Math.max(0,Math.round(Number(e)||0));if(t.userData.layerDepthBias=n,!(n>0))return;t.userData.layerDepthPatched=!0;let o=t.onBeforeCompile?.bind(t),r=t.customProgramCacheKey?.bind(t),i=Cm.toExponential(8);t.onBeforeCompile=(s,c)=>{o?.(s,c),s.fragmentShader=s.fragmentShader.replace("#include <logdepthbuf_fragment>",`#include <logdepthbuf_fragment>
#if ${ja}
	{
		float bpFaceBias = ${n}.0 * ${i};
		float bpGraze = min(bpFaceBias, 0.35 * fwidth(gl_FragDepth));
		gl_FragDepth -= bpFaceBias + bpGraze;
	}
#endif`)},t.customProgramCacheKey=()=>`${r?r():t.type}|bpLayerDepth-r${Dm}-${n}`,t.needsUpdate=!0}var Im=[];function Ja(t,e,n){let o=new Set(t),r=Array.isArray(e)&&e.length?e:Im,i=typeof n=="function"?n:l=>l;function s(l){let u=[];for(let f of l){if(typeof f=="string"){if(!o.has(f))continue;o.delete(f),u.push({type:"leaf",id:f,label:i(f)});continue}let p=s(f.children||[]);p.length&&u.push({type:"group",id:f.id,label:i(f.id),children:p,...f.locked?{locked:!0}:{}})}return u}let c=s(r);if(o.size){let l=[...o].sort((u,f)=>u.localeCompare(f)).map(u=>({type:"leaf",id:u,label:i(u)}));c.push({type:"group",id:"other",label:i("other"),children:l})}return c}function Df(t,e){if(!t||typeof t!="object")return{};let n=new Map;for(let r of e)r.type==="group"&&n.set(r.id,Ii(r));let o={};for(let[r,i]of Object.entries(t)){let s=n.get(r);if(s&&s.length)for(let c of s)o[c]=i;else o[r]=i}return o}function Ii(t){if(t.type==="leaf")return[t.id];let e=[];for(let n of t.children)e.push(...Ii(n));return e}function Lm(t,e,n="transparent"){if(n==="none")return;let o=n==="opaque"?1:Math.max(0,Math.min(1,Number(e)||0));for(let r of t.children||[]){if(!r?.userData?.isEdgeOverlay||!r.material)continue;let i=Array.isArray(r.material)?r.material:[r.material];for(let s of i)s&&(o<1?(s.transparent=!0,s.opacity=o,s.depthWrite=!1):(s.transparent=!1,s.opacity=1),s.needsUpdate=!0)}}function un(t,e,n={}){let o=Math.max(0,Math.min(1,Number(e)||0)),r=n.edgeMode??"transparent";for(let i of t){if(!i)continue;if(o<=0||i.userData?.bpIfcHidden){i.visible=!1;continue}if(i.visible=!0,!i.isMesh)continue;let s=Array.isArray(i.material)?i.material:[i.material];for(let c of s){if(!c)continue;let l=c.userData?.presetOpacity,u=typeof l=="number"?o*Math.max(0,Math.min(1,l)):o;u<1?(c.transparent=!0,c.opacity=u,c.depthWrite=!1,c.depthTest=!0,c.side=Mt,c.forceSinglePass=!0,c.userData.needsDepthPeel=!0):(c.transparent=!1,c.opacity=1,c.depthWrite=!0,c.depthTest=!0,c.side=Mt,c.forceSinglePass=!1,c.blending=Yr,c.userData.needsDepthPeel=!1),c.needsUpdate=!0}typeof i.userData.opaqueRenderOrder!="number"&&(i.userData.opaqueRenderOrder=i.renderOrder||0),i.renderOrder=o<1?0:i.userData.opaqueRenderOrder,Lm(i,o,r);for(let c of i.children||[]){if(!c?.userData?.isSectionCap||!c.material)continue;c.visible=!0,c.renderOrder=i.renderOrder;let l=Array.isArray(c.material)?c.material:[c.material];for(let u of l)u&&(u.opacity=o,u.transparent=o<1,u.depthWrite=o>=1,u.depthTest=!0,u.forceSinglePass=o<1,u.side=Mt,u.needsUpdate=!0)}}}var Hm={floor:{color:[230,115,20],roughness:.68,metalness:0,map:"wood"},eps:{color:[70,230,25],roughness:.94,metalness:0,map:"foam"},masonry:{color:[225,70,40],roughness:.9,metalness:0,map:"masonry"},column:{color:[225,70,40],roughness:.9,metalness:0,map:"masonry"},venec:{color:[200,55,35],roughness:.9,metalness:0,map:"masonry"},plaster:{color:[255,225,120],roughness:.92,metalness:0,map:"plaster"},furniture:{color:[255,150,0],roughness:.38,metalness:0,clearcoat:.35,clearcoatRoughness:.28,map:"wood"},cabinet:{color:[214,148,40],roughness:.4,metalness:0,clearcoat:.3,clearcoatRoughness:.3,map:"wood"},gridfinity:{color:[150,154,160],roughness:.6,metalness:0},worktop:{color:[236,233,226],roughness:.3,metalness:0,clearcoat:.4,clearcoatRoughness:.2,map:"plaster"},hob:{color:[24,24,27],roughness:.1,metalness:0,clearcoat:.8,clearcoatRoughness:.05,map:"none"},appliance:{color:[176,190,205],roughness:.28,metalness:.65,map:"metal"},sink:{color:[40,185,195],roughness:.22,metalness:.15,map:"none"},rug:{color:[150,70,175],roughness:.92,metalness:0,map:"none"},light:{color:[255,210,40],roughness:.35,metalness:.2,map:"metal"},wall_plate:{color:[200,85,10],roughness:.55,metalness:0,map:"wood"},pocket_frame:{color:[235,185,80],roughness:.7,metalness:0,map:"plaster"},wall_gkf:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},rafters:{color:[200,85,10],roughness:.55,metalness:0,map:"wood"},plenum_wool:{color:[0,210,155],roughness:.97,metalness:0,map:"wool"},racking_strap:{color:[70,70,80],roughness:.45,metalness:.8,map:"metal"},tie_rod:{color:[35,38,44],roughness:.35,metalness:.9,map:"metal"},slope_light:{color:[28,28,30],roughness:.4,metalness:.6,map:"metal"},roofing:{color:[235,15,15],roughness:.32,metalness:.45,map:"metal"},glazing:{color:[140,210,255],roughness:.08,metalness:.05,map:"none"},slope_naturheld_140:{color:[15,85,245],roughness:.78,metalness:.08,map:"plaster"},slope_gkf:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},slope_cd:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},slope_nonius:{color:[90,90,100],roughness:.4,metalness:.75,map:"metal"},soffit_mineral_wool:{color:[0,210,155],roughness:.97,metalness:0,map:"wool"},soffit_naturheld_140:{color:[15,85,245],roughness:.78,metalness:.08,map:"plaster"},soffit_ud:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},soffit_gkf:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},soffit_gkb:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},soffit_cd:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},soffit_nonius:{color:[90,90,100],roughness:.4,metalness:.75,map:"metal"},soffit_duct:{color:[168,176,188],roughness:.35,metalness:.85,map:"metal"},bass_mineral_wool:{color:[0,210,155],roughness:.97,metalness:0,map:"wool"},bass_gkb:{color:[230,230,235],roughness:.88,metalness:0,map:"plaster"},bass_cd:{color:[120,120,130],roughness:.35,metalness:.7,map:"metal"},bass_wall_hanger:{color:[90,90,100],roughness:.4,metalness:.75,map:"metal"},tile:{color:[222,205,176],roughness:.42,metalness:0,map:"none"},grout:{color:[48,46,44],roughness:.9,metalness:0,map:"none"},drain:{color:[176,184,190],roughness:.28,metalness:.7,map:"metal"},fixture:{color:[236,236,232],roughness:.35,metalness:0,map:"none"},prewall:{color:[196,184,168],roughness:.8,metalness:0,map:"none"},screen:{color:[170,210,220],roughness:.08,metalness:.05,map:"none"},profile:{color:[190,196,200],roughness:.25,metalness:.85,map:"metal"},vanity:{color:[186,140,90],roughness:.55,metalness:0,map:"wood"}},Za=new Map;function Om(t){if(!t||t==="none")return null;let e=Za.get(t);if(e)return e;let n=128,o=document.createElement("canvas");o.width=n,o.height=n;let r=o.getContext("2d");if(!r)return null;if(t==="wood"){r.fillStyle="#c49858",r.fillRect(0,0,n,n);for(let s=0;s<n;s++){let c=Math.sin(s*.35)*8+Math.sin(s*.11)*4,l=130+s*17%50;r.strokeStyle=`rgba(${l-40}, ${l-60}, ${l-100}, 0.55)`,r.lineWidth=1.2,r.beginPath(),r.moveTo(0,s+c*.15),r.lineTo(n,s-c*.1),r.stroke()}for(let s=0;s<60;s++){let c=s*37%n,l=s*53%n;r.fillStyle="rgba(70, 40, 15, 0.22)",r.fillRect(c,l,2,7+s%5)}}else if(t==="foam"){r.fillStyle="#9ed468",r.fillRect(0,0,n,n);for(let s=0;s<n;s+=7)for(let c=0;c<n;c+=7){let l=s/7%2*3.5,u=2.4+c*s%5*.2;r.beginPath(),r.arc(c+l+3.5,s+3.5,u,0,Math.PI*2),r.fillStyle="rgba(255,255,255,0.55)",r.fill(),r.strokeStyle="rgba(40,90,30,0.35)",r.stroke()}}else if(t==="plaster"){let s=r.createImageData(n,n);for(let c=0;c<s.data.length;c+=4){let l=200+c*13%45;s.data[c]=l,s.data[c+1]=l-10,s.data[c+2]=l-22,s.data[c+3]=255}r.putImageData(s,0,0)}else if(t==="wool"){r.fillStyle="#88c860",r.fillRect(0,0,n,n);for(let s=0;s<1400;s++){let c=s*47%n,l=s*91%n;r.fillStyle=s%3===0?"rgba(255,255,255,0.4)":"rgba(30,70,20,0.28)",r.fillRect(c,l,1+s%2,2+s%3)}}else if(t==="metal"){let s=r.createLinearGradient(0,0,n,n);s.addColorStop(0,"#a02820"),s.addColorStop(.4,"#f07060"),s.addColorStop(.55,"#701810"),s.addColorStop(1,"#d04838"),r.fillStyle=s,r.fillRect(0,0,n,n);for(let c=0;c<n;c+=9)r.fillStyle="rgba(255,255,255,0.22)",r.fillRect(0,c,n,2),r.fillStyle="rgba(0,0,0,0.28)",r.fillRect(0,c+4,n,2)}else if(t==="masonry"){r.fillStyle="#b88868",r.fillRect(0,0,n,n);let s=16,c=32;for(let l=0;l<n/s;l++){let u=l%2*(c/2);for(let f=-1;f<n/c+1;f++){let p=f*c+u,h=l*s;r.fillStyle=`rgba(${170+(l+f)%3*18}, ${110+l%4*10}, ${70+f%3*12}, 0.75)`,r.fillRect(p+1,h+1,c-2,s-2),r.strokeStyle="rgba(70,45,30,0.55)",r.strokeRect(p+.5,h+.5,c-1,s-1)}}}else return null;let i=new si(o);return i.colorSpace=zt,i.wrapS=yn,i.wrapT=yn,i.repeat.set(2.5,2.5),i.needsUpdate=!0,Za.set(t,i),i}function Pf(t){return new at(t[0]/255,t[1]/255,t[2]/255)}function Nm(t){return Pm[t]||[160,160,160]}function xr(t,e,n=0){t.side=Mt,n>0?(t.polygonOffset=!0,t.polygonOffsetFactor=-n,t.polygonOffsetUnits=-n*2):(t.polygonOffset=!1,t.polygonOffsetFactor=0,t.polygonOffsetUnits=0),e?(t.clippingPlanes=e,t.clipIntersection=!1):t.clippingPlanes=[],Qa(t,n),yr(t),t.needsUpdate=!0}function If(t){t.computeBoundingBox();let e=t.boundingBox,n=new k;e.getSize(n);let o=Math.max(n.x,1e-6),r=Math.max(n.y,1e-6),i=Math.max(n.z,1e-6),s=Math.max(o,r,i);t.getAttribute("normal")||t.computeVertexNormals();let c=t.getAttribute("position"),l=t.getAttribute("normal");if(!c)return s;let u=t.getAttribute("uv");if(u&&u.count===c.count)return s;let f=new Float32Array(c.count*2),p=new k;for(let h=0;h<c.count;h++){p.fromBufferAttribute(c,h);let m=Math.abs(l.getX(h)),y=Math.abs(l.getY(h)),g=Math.abs(l.getZ(h)),E,x;y>=m&&y>=g?(E=(p.x-e.min.x)/o,x=(p.z-e.min.z)/i):m>=g?(E=(p.z-e.min.z)/i,x=(p.y-e.min.y)/r):(E=(p.x-e.min.x)/o,x=(p.y-e.min.y)/r),f[h*2]=E,f[h*2+1]=x}return t.setAttribute("uv",new yt(f,2)),s}function Bm(t,e){let n=Om(t);if(!n)return null;let o=n.clone();o.needsUpdate=!0;let r=Math.max(1.2,Math.min(12,e/400));return o.repeat.set(r,r),o}function Li(t){let e=new Set(Za.values());for(let n of t)if(n){for(let o of["map","normalMap","roughnessMap","aoMap"]){let r=n[o];r&&(!e.has(r)&&!r.userData?.bpShared&&r.dispose?.(),n[o]=null)}n.dispose?.()}}function Lf(t,e,n={}){let o=n.clippingPlanes??null,r=e===br,i=n.opacityByLabel??null,s=n.edgeMode??"transparent";for(let[c,l]of t){let u=Nm(c),f=Ya[c]??0,p=1e3;if(r)for(let E of l)E.isMesh&&E.geometry&&(p=Math.max(p,If(E.geometry)));let h=1,m;if(r){let E=Hm[c]||{color:u,roughness:.7,metalness:0,map:"none"};h=typeof E.opacity=="number"?E.opacity:1;let x=Pf(E.color),T=Bm(E.map||"none",p);E.clearcoat?m=new bt({color:x,map:T,roughness:E.roughness,metalness:E.metalness,clearcoat:E.clearcoat,clearcoatRoughness:E.clearcoatRoughness??.3,envMapIntensity:.85}):m=new Ot({color:x,map:T,roughness:E.roughness,metalness:E.metalness,envMapIntensity:E.metalness>.05?1.1:.55})}else m=new St({color:Pf(u)});xr(m,o,f),m.userData.presetOpacity=h;let y=new Set;for(let E of l){if(!E.isMesh)continue;let x=E.material;if(x){let T=Array.isArray(x)?x:[x];for(let S of T)y.add(S)}E.material=m,E.userData.opaqueRenderOrder=f,E.renderOrder=f}y.delete(m),Li(y);let g=1;i&&(i instanceof Map?g=i.has(c)?i.get(c):1:typeof i[c]=="number"&&(g=i[c])),un(l,Number(g)||0,{edgeMode:s})}}function Hf(t,e){let o=(Array.isArray(t)?t:[t]).map(r=>{if(!r)return new Ot({color:13421772,roughness:.65,metalness:0,side:or});let i=r.color?r.color.clone():new at(13421772),s=typeof r.roughness=="number"?r.roughness:.65,c=typeof r.metalness=="number"?r.metalness:0,l=null;r.map&&e&&(If(e),l=r.map.clone(),l.needsUpdate=!0);let u=new Ot({color:i,map:l,roughness:s,metalness:c,side:or,transparent:!!r.transparent,opacity:typeof r.opacity=="number"?r.opacity:1});return u.clippingPlanes=null,u.clipIntersection=!1,u});return Array.isArray(t)?o:o[0]}function Of(){try{let t=localStorage.getItem(Cf);if(t&&km.includes(t))return t}catch{}return Di}function Nf(t){try{localStorage.setItem(Cf,t)}catch{}}var Tn=1e-5,Bf=new WeakMap;function jt(t,e,n,o){let r=n/(n-o);return t.clone().lerp(e,r)}function zm(t,e,n){let[o,r,i]=t,s=e.distanceToPoint(o),c=e.distanceToPoint(r),l=e.distanceToPoint(i),u=s>=-Tn,f=c>=-Tn,p=l>=-Tn,h=(u?1:0)+(f?1:0)+(p?1:0);if(h===3){n.push([o,r,i]);return}if(h===0)return;let m=[o,r,i],y=[s,c,l],g=[u,f,p];if(h===1){let S=g.findIndex(Boolean),M=(S+1)%3,_=(S+2)%3,I=m[S],L=jt(m[S],m[M],y[S],y[M]),z=jt(m[S],m[_],y[S],y[_]);n.push([I,L,z]);return}let E=g.findIndex(S=>!S),x=(E+1)%3,T=(E+2)%3;if(g[x]){let S=m[x],M=m[T],_=jt(m[E],m[x],y[E],y[x]),I=jt(m[E],m[T],y[E],y[T]);n.push([S,M,_]),n.push([M,I,_])}else{let S=m[T],M=jt(m[E],m[x],y[E],y[x]),_=jt(m[E],m[T],y[E],y[T]);n.push([S,M,_])}}function Fm(t,e){let[n,o,r]=t,i=e.distanceToPoint(n),s=e.distanceToPoint(o),c=e.distanceToPoint(r),l=i>=-Tn,u=s>=-Tn,f=c>=-Tn,p=(l?1:0)+(u?1:0)+(f?1:0);if(p===0||p===3)return null;let h=[n,o,r],m=[i,s,c],y=[l,u,f];if(p===1){let T=y.findIndex(Boolean),S=(T+1)%3,M=(T+2)%3;return[jt(h[T],h[S],m[T],m[S]),jt(h[T],h[M],m[T],m[M])]}let g=y.findIndex(T=>!T),E=(g+1)%3,x=(g+2)%3;return y[E]?[jt(h[g],h[E],m[g],m[E]),jt(h[g],h[x],m[g],m[x])]:[jt(h[g],h[E],m[g],m[E]),jt(h[g],h[x],m[g],m[x])]}function Vm(t,e,n){let o=t.clone(),r=e.clone();for(let i of n){let s=i.distanceToPoint(o),c=i.distanceToPoint(r),l=s>=-Tn,u=c>=-Tn;if(l&&u)continue;if(!l&&!u)return null;let f=jt(o,r,s,c);l?r=f:o=f}return o.distanceToSquared(r)<Tn*Tn?null:[o,r]}function Um(t,e){let n=t;for(let o of e){let r=[];for(let i of n)zm(i,o,r);if(n=r,n.length===0)break}return n}function Wm(t,e){let n=t.getAttribute("position");if(!n)return[];let o=new k,r=[],i=t.getIndex();function s(c,l,u){r.push([o.fromBufferAttribute(n,c).applyMatrix4(e).clone(),o.fromBufferAttribute(n,l).applyMatrix4(e).clone(),o.fromBufferAttribute(n,u).applyMatrix4(e).clone()])}if(i)for(let c=0;c<i.count;c+=3)s(i.getX(c),i.getX(c+1),i.getX(c+2));else for(let c=0;c<n.count;c+=3)s(c,c+1,c+2);return r}function Gm(t){let e=t.getAttribute("position");if(!e)return[];let n=new k,o=[],r=t.getIndex();function i(s,c,l){o.push([n.fromBufferAttribute(e,s).clone(),n.fromBufferAttribute(e,c).clone(),n.fromBufferAttribute(e,l).clone()])}if(r)for(let s=0;s<r.count;s+=3)i(r.getX(s),r.getX(s+1),r.getX(s+2));else for(let s=0;s<e.count;s+=3)i(s,s+1,s+2);return o}var go=1e-6,zf=2e-4,jm=2e-4,Ff=new WeakMap;function qm(t){let e="";for(let n of t)e+=`${n.normal.x.toFixed(6)},${n.normal.y.toFixed(6)},${n.normal.z.toFixed(6)},${n.constant.toFixed(6)};`;return e}function Vf(t){let e=n=>Math.round(n/go);return`${e(t.x)},${e(t.y)},${e(t.z)}`}function Gf(t,e){let n=qm(e),o=Ff.get(t);if(o&&o.key===n)return o;let r=[],i=[],s=Bf.get(t);if(s||(s=Gm(t),Bf.set(t,s)),s.length&&e?.length)for(let l=0;l<e.length;l++){let u=e[l],f=e.filter((h,m)=>m!==l),p=[];for(let h of s){let m=Fm(h,u);if(!m)continue;let y=f.length?Vm(m[0],m[1],f):m;y&&(p.push(y),r.push(y[0].x,y[0].y,y[0].z,y[1].x,y[1].y,y[1].z))}i.push(p)}let c={key:n,segments:new Float32Array(r),perPlane:i};return Ff.set(t,c),c}function $m(t,e,n){let o=new Map;for(let l of t.keys())o.set(l,l);function r(l){let u=l;for(;o.get(u)!==u;){let f=o.get(o.get(u));o.set(u,f),u=f}return u}function i(l){let u=r(l),f=0;for(let p of n.get(u)||[])e[p].dead||f++;return f}function s(){let l=[];for(let u of t.keys())r(u)===u&&i(u)%2&&l.push(u);return l}let c=zf*zf;for(let l=0;l<e.length+2;l++){let u=s();if(u.length<2)break;let f=-1,p=-1,h=1/0;for(let x=0;x<u.length;x++){let T=t.get(u[x]);for(let S=x+1;S<u.length;S++){let M=t.get(u[S]),_=T.x-M.x,I=T.y-M.y,L=T.z-M.z,z=_*_+I*I+L*L;z<h&&(h=z,f=x,p=S)}}if(h>c)break;let m=u[f],y=u[p],g=t.get(m),E=t.get(y);g.add(E).multiplyScalar(.5);for(let x of n.get(y)||[]){let T=e[x];if(T.dead)continue;let S=r(T.a===y?T.b:T.a);if(S===m){T.dead=!0;continue}T.a=m,T.b=S,n.has(m)||n.set(m,[]),n.get(m).push(x)}o.set(y,m)}}function Km(t){let e=new Map,n=[],o=new Map;for(let[s,c]of t){let l=Vf(s),u=Vf(c);if(l===u)continue;e.has(l)||e.set(l,s.clone()),e.has(u)||e.set(u,c.clone());let f=n.length;n.push({a:l,b:u,used:!1,dead:!1}),o.has(l)||o.set(l,[]),o.has(u)||o.set(u,[]),o.get(l).push(f),o.get(u).push(f)}$m(e,n,o);function r(s,c){let l=o.get(s)||[],u=-1,f=-1/0,p=e.get(s),h=c?e.get(c):null;for(let m of l){if(n[m].used||n[m].dead)continue;if(!h)return m;let y=n[m],g=y.a===s?y.b:y.a,E=e.get(g),x=p.x-h.x,T=p.y-h.y,S=p.z-h.z,M=E.x-p.x,_=E.y-p.y,I=E.z-p.z,L=x*M+T*_+S*I;L>f&&(f=L,u=m)}return u}let i=[];for(let s=0;s<n.length;s++){if(n[s].used||n[s].dead)continue;let c=[],l=[],u=s,f=n[u].a,p=f,h=null,m=!1,y=n.length+2;for(let g=0;g<y;g++){n[u].used=!0,l.push(u),c.push(e.get(f).clone());let E=n[u].a===f?n[u].b:n[u].a;if(E===p){m=!0;break}let x=r(E,f);if(x<0)break;h=f,f=E,u=x}m&&c.length>=3&&i.push(c)}return i}function Xm(t){let e=t.clone().normalize(),n=Math.abs(e.x)<.9?new k(1,0,0):new k(0,1,0),o=new k().crossVectors(n,e).normalize(),r=new k().crossVectors(e,o).normalize();return{u:o,v:r,n:e}}function Zm(t,e,n,o){return t.map(r=>{let i=r.clone().sub(e);return{x:i.dot(n),y:i.dot(o),p3:r}})}function Ym(t){let e=0;for(let n=0;n<t.length;n++){let o=(n+1)%t.length;e+=t[n].x*t[o].y-t[o].x*t[n].y}return e*.5}function Qm(t){return Ym(t)<0&&t.reverse(),t}function Uf(t,e,n){let o=!1;for(let r=0,i=n.length-1;r<n.length;i=r++){let s=n[r].y,c=n[i].y,l=n[r].x,u=n[i].x;s>e!=c>e&&t<(u-l)*(e-s)/(c-s+0)+l&&(o=!o)}return o}function Hn(t,e,n){return(e.x-t.x)*(n.y-t.y)-(e.y-t.y)*(n.x-t.x)}function Jm(t,e,n,o){let r=Hn(t,e,n),i=Hn(t,e,o),s=Hn(n,o,t),c=Hn(n,o,e);return r*i<0&&s*c<0}function Wf(t,e,n,o){let r=n.length;for(let i=0;i<r;i++){let s=(i+1)%r;if(!(o>=0&&(i===o||s===o))&&Jm(t,e,n[i],n[s]))return!0}return!1}function eg(t,e){let n=0;for(let h=1;h<e.length;h++)e[h].x>e[n].x&&(n=h);let o=e[n],r=-1,i=1/0,s=t.length;for(let h=0;h<s;h++){let m=t[h],y=t[(h+1)%s];if(m.y>o.y==y.y>o.y)continue;let g=y.y-m.y;if(Math.abs(g)<1e-15)continue;let E=(o.y-m.y)/g;if(E<-1e-8||E>1+1e-8)continue;let x=m.x+E*(y.x-m.x);x>=o.x-1e-8&&x<i&&(i=x,r=h)}let c=[];r>=0&&c.push(r,(r+1)%s);let l=0,u=1/0;for(let h=0;h<s;h++){let m=(t[h].x-o.x)**2+(t[h].y-o.y)**2;m<u&&(u=m,l=h)}c.push(l);let f=-1;for(let h of c)if(!Wf(o,t[h],t,h)&&!Wf(o,t[h],e,n)){f=h;break}if(f<0)return null;let p=[];for(let h=0;h<s;h++)if(p.push(t[h]),h===f){for(let m=0;m<e.length;m++)p.push(e[(n-m+e.length)%e.length]);p.push(e[n]),p.push(t[h])}return p}function ec(t,e){return(t.x-e.x)**2+(t.y-e.y)**2<=go*go}function tg(t,e,n,o){if(ec(t,e)||ec(t,n)||ec(t,o))return!1;let r=Hn(e,n,t),i=Hn(n,o,t),s=Hn(o,e,t),c=r<-1e-14||i<-1e-14||s<-1e-14,l=r>1e-14||i>1e-14||s>1e-14;return!(c&&l)}function ng(t){let e=[];for(let r of t){let i=e[e.length-1];i&&(i.x-r.x)**2+(i.y-r.y)**2<go*go||e.push(r)}if(e.length>=2){let r=e[0],i=e[e.length-1];(r.x-i.x)**2+(r.y-i.y)**2<go*go&&e.pop()}let n=[],o=e.length*e.length+8;for(;e.length>3&&o-- >0;){let r=!1,i=e.length;for(let s=0;s<i;s++){let c=(s+i-1)%i,l=(s+1)%i,u=e[c],f=e[s],p=e[l],h=Hn(u,f,p);if(h<-1e-14)continue;if(h<=1e-14){e.splice(s,1),r=!0;break}let m=!1;for(let y=0;y<i;y++)if(!(y===s||y===c||y===l)&&tg(e[y],u,f,p)){m=!0;break}if(!m){n.push([u.p3,f.p3,p.p3]),e.splice(s,1),r=!0;break}}if(!r)break}return e.length===3&&Hn(e[0],e[1],e[2])>1e-14&&n.push([e[0].p3,e[1].p3,e[2].p3]),n}function og(t,e,n){if(!t.length)return[];let{u:o,v:r,n:i}=Xm(e.normal),s=t[0][0],c=t.map(f=>Qm(Zm(f,s,o,r))),l=c.map((f,p)=>{let h=f[0],m=0;for(let y=0;y<c.length;y++)y!==p&&Uf(h.x,h.y,c[y])&&m++;return m}),u=[];for(let f=0;f<c.length;f++){if(l[f]%2!==0)continue;let p=c[f].slice();for(let m=0;m<c.length;m++){if(l[m]!==l[f]+1||!Uf(c[m][0].x,c[m][0].y,p))continue;let y=eg(p,c[m]);y&&(p=y)}let h=ng(p);for(let m of h)u.push(m.map(y=>y.clone().addScaledVector(i,n)))}return u}function jf(t,e){return!t||!e?.length?[]:Gf(t,e).perPlane}function qf(t,e,n=0){if(!t?.length||!e)return new Float32Array(0);let o=Km(t),r=og(o,e,jm+Math.max(0,n));if(!r.length)return new Float32Array(0);let i=new Float32Array(r.length*9),s=0;for(let[c,l,u]of r)i[s++]=c.x,i[s++]=c.y,i[s++]=c.z,i[s++]=l.x,i[s++]=l.y,i[s++]=l.z,i[s++]=u.x,i[s++]=u.y,i[s++]=u.z;return i}function Mf(t,e){return!t||!e?.length?new Float32Array(0):Gf(t,e).segments}function Pi(t,e){if(!t?.length)return[];let n=new Tt().copy(e).invert();return t.map(o=>o.clone().applyMatrix4(n))}function rg(t){let e=new Float32Array(t.length*9),n=0;for(let[r,i,s]of t)e[n++]=r.x,e[n++]=r.y,e[n++]=r.z,e[n++]=i.x,e[n++]=i.y,e[n++]=i.z,e[n++]=s.x,e[n++]=s.y,e[n++]=s.z;let o=new Vt;return o.setAttribute("position",new yt(e,3)),o.computeVertexNormals(),o}function $f(t,e){if(!t.visible||!t.geometry)return null;let n=Wm(t.geometry,t.matrixWorld);if(n.length===0)return null;let o=e.length?Um(n,e):n;if(o.length===0)return null;let r=rg(o),i=Hf(t.material,r),s=new We(r,i);return s.name=t.name,s}function Er(t={}){let e=t.min??0,n=t.max??1,o=t.step??.001,r=!!t.thumbScrubOnly,i=wr(t.value??e,e,n),s=document.createElement("div");s.className="coop-range",s.setAttribute("role","slider"),s.tabIndex=0,t.ariaLabel&&s.setAttribute("aria-label",t.ariaLabel),s.setAttribute("aria-valuemin",String(e)),s.setAttribute("aria-valuemax",String(n));let c=document.createElement("div");c.className="coop-range-track";let l=document.createElement("div");l.className="coop-range-fill";let u=document.createElement("div");u.className="coop-range-thumb",c.append(l,u),s.append(c);let f=10,p=14,h=null,m=0,y=0,g=!1,E=!1,x=!1,T=!0;function S(){let B=`${(n===e?0:(i-e)/(n-e))*100}%`;l.style.width=B,u.style.left=B,s.setAttribute("aria-valuenow",String(i));let H=t.formatAriaValue?.(i)??String(i);s.setAttribute("aria-valuetext",H)}function M(v,B){let H=typeof u.getBoundingClientRect=="function"?u.getBoundingClientRect():null;return!H||!(H.width>0)||!(H.height>0)?!0:v>=H.left-p&&v<=H.right+p&&B>=H.top-p&&B<=H.bottom+p}function _(v,B="input"){let H=ig(wr(v,e,n),e,n,o);if(H===i&&B==="silent"){S();return}i=H,S(),(B==="input"||B==="change")&&t.onInput?.(i),B==="change"&&t.onChange?.(i)}function I(v){let B=c.getBoundingClientRect(),H=Math.max(B.width,1),O=wr((v-B.left)/H,0,1);return e+O*(n-e)}function L(v){if(h==null)return;let B=E;h=null,g=!1,E=!1,T=!0,B&&t.onScrubEnd?.(),v&&B&&t.onChange?.(i)}function z(v){h==null&&(v.pointerType==="mouse"&&v.button!==0||(h=v.pointerId,m=v.clientX,y=v.clientY,x=!1,g=!1,E=!1,T=!r||M(v.clientX,v.clientY)))}function P(v){if(h!==v.pointerId)return;let B=v.clientX-m,H=v.clientY-y;if(!x&&Math.hypot(B,H)>f&&(x=!0),!g){if(!x)return;if(v.pointerType==="touch"&&Math.abs(H)>=Math.abs(B)){L(!1);return}if(!T){L(!1);return}g=!0,E=!0,t.onScrubStart?.();try{s.setPointerCapture(v.pointerId)}catch{}}_(I(v.clientX),"input"),v.preventDefault()}function V(v){if(h===v.pointerId){if(!x&&!E){h=null,g=!1,E=!1,T=!0,t.onTap?.();return}L(!0)}}function C(v){h===v.pointerId&&L(!1)}function U(v){let B=n-e,H=o>0?o:B/100,O=B/10,Y=i;switch(v.key){case"ArrowLeft":case"ArrowDown":Y=i-H;break;case"ArrowRight":case"ArrowUp":Y=i+H;break;case"PageDown":Y=i-O;break;case"PageUp":Y=i+O;break;case"Home":Y=e;break;case"End":Y=n;break;case"Enter":case" ":v.preventDefault(),t.onTap?.();return;default:return}v.preventDefault(),_(Y,"change")}return s.addEventListener("pointerdown",z),s.addEventListener("pointermove",P),s.addEventListener("pointerup",V),s.addEventListener("pointercancel",C),s.addEventListener("keydown",U),S(),{el:s,get value(){return i},set value(v){_(v,"silent")},refresh(){S()}}}function wr(t,e,n){return Math.min(n,Math.max(e,t))}function ig(t,e,n,o){if(!(o>0))return wr(t,e,n);let r=Math.round((t-e)/o),i=Number((e+r*o).toPrecision(12));return wr(i,e,n)}function Hi(t){if(t.blocked||t.modifiers||t.button!==void 0&&t.button!==0||(t.pointers??1)>1||t.consumed)return"ignore";if(Math.hypot(t.dx??0,t.dy??0)>(t.slop??12))return"drag";let n=t.longPressMs??500;return!t.released&&(t.dt??0)>=n?"longpress":t.released?"tap":"pending"}var Ni=12,Jf=500,sg=Math.PI/2,ed=.03,Kf=.001;function ag(t){let e=Math.min(1,Math.max(0,t));return e<.5?4*e*e*e:1-(-2*e+2)**3/2}function cg(t){return t.blocked||t.modifiers||t.button!==void 0&&t.button!==0||(t.pointers??1)>1?"ignore":Math.hypot(t.dx,t.dy)>Ni?"drag":"tap"}function Bi(t,e){return(e>=0?1:-1)*t*sg}function lg(t,e=null){let n=t.length,o=new Map,r=c=>{let l=o.has(c)?o.get(c):c;return l!==c?(l=r(l),o.set(c,l)):o.has(c)||o.set(c,c),l},i=(c,l)=>{let u=r(c),f=r(l);u!==f&&o.set(u,f)};if(e){let c=new Map,l=1e4,u=e.count??t.reduce((f,p)=>Math.max(f,p),0)+1;for(let f=0;f<u;f++){let p=`${Math.round(e.getX(f)*l)},${Math.round(e.getY(f)*l)},${Math.round(e.getZ(f)*l)}`,h=c.get(p);h===void 0?c.set(p,f):i(f,h)}}for(let c=0;c+2<n;c+=3)i(t[c],t[c+1]),i(t[c+1],t[c+2]);let s=new Map;for(let c=0;c+2<n;c+=3){let l=r(t[c]),u=s.get(l);u||(u=[],s.set(l,u)),u.push(c)}return[...s.values()]}function Xf(t){let e=t.geometry,n=e?.getIndex?.(),o=e?.getAttribute?.("position");if(!n||!o||!t.parent)return[t];let r=lg(n.array,o);if(r.length<2)return[t];let i=e.getAttribute("normal"),s=[];for(let c of r){let l=new Map,u=[],f=[],p=[],h=g=>{let E=l.get(g);return E!==void 0||(E=u.length/3,l.set(g,E),u.push(o.getX(g),o.getY(g),o.getZ(g)),i&&f.push(i.getX(g),i.getY(g),i.getZ(g))),E};for(let g of c)p.push(h(n.getX(g)),h(n.getX(g+1)),h(n.getX(g+2)));let m=new Vt;m.setAttribute("position",new ao(u,3)),f.length&&m.setAttribute("normal",new ao(f,3)),m.setIndex(p);let y=new We(m,t.material);y.name=t.name,y.position.copy(t.position),y.quaternion.copy(t.quaternion),y.scale.copy(t.scale),y.visible=t.visible,t.parent.add(y),s.push(y)}return t.parent.remove(t),e.dispose?.(),s}function ug(t,e=[]){let n=[];t.traverse(i=>{let s=i.name||"";if(Ct(s).part!=="door")return;let c=i.parent?.name||"";Ct(c).part!=="door"&&n.push(i)});let o=new Set((e||[]).filter(i=>i&&(i.kind==="drawer"||i.kind==="hinged")&&i.element).map(i=>String(i.element)));for(let i of e||[])if(nc(i))for(let s of i.joints)for(let c of s.elements)o.add(String(c.element));o.size&&t.traverse(i=>{let s=Ct(i.name||"");!s.element||!o.has(s.element)||Ct(i.parent?.name||"").element!==s.element&&n.push(i)});let r=[];for(let i of n){if(i.isMesh){r.push(...Xf(i));continue}let s=[];if(i.traverse(c=>{c.isMesh&&s.push(c)}),s.length===1&&!s[0].userData.bpMergedPrimitives){let c=Xf(s[0]);if(c.length>1){r.push(...c);continue}}r.push(i)}return r}function fg(t,e,n=ed){let o=[];for(let c of t)for(let l of e){if(!l)continue;let u=l.kind==="drawer"&&Array.isArray(l.slide),f=nd(l)||od(l);if(!u&&!f&&(l.kind!=="hinged"||!l.hinge))continue;let p=l.center;if(!Array.isArray(p)||p.length<3)continue;let h=c.center.x-Number(p[0]),m=c.center.y-Number(p[1]),y=c.center.z-Number(p[2]),g=Math.hypot(h,m,y);g<=n&&o.push({distance:g,entry:c,record:l})}o.sort((c,l)=>c.distance-l.distance);let r=new Set,i=new Set,s=[];for(let c of o)r.has(c.entry)||i.has(c.record.id)||(r.add(c.entry),i.add(c.record.id),s.push({entry:c.entry,record:c.record}));return s}function dg(t){return t.updateWorldMatrix(!0,!0),new Ze().setFromObject(t).getCenter(new k)}function pg(t,e){let n=t.parent;if(!n)return null;if(e.kind==="drawer")return hg(t,e);if(nd(e))return vg(t,e);if(od(e))return Eg(t,e);let o=new je;o.name=`hinge:${e.id}`,n.add(o),n.updateWorldMatrix(!0,!1);let r=new k(Number(e.hinge[0]),Number(e.hinge[1]),Number(e.hinge[2]));o.position.copy(n.worldToLocal(r)),o.updateWorldMatrix(!0,!1),o.attach(t);let i={id:e.id,pivot:o,host:t,sign:Number(e.sign)>=0?1:-1,goal:0,anim:null},s=c=>{c.userData.bpDoor=i};return s(o),t.traverse(s),i}function hg(t,e){let n=t.parent;if(!n)return null;let o=new je;o.name=`drawer:${e.id}`,n.add(o),n.updateWorldMatrix(!0,!1);let r=e.center.map(Number),i=e.slide.map(Number),s=n.worldToLocal(new k(r[0],r[1],r[2])),c=n.worldToLocal(new k(r[0]+i[0],r[1]+i[1],r[2]+i[2]));o.updateWorldMatrix(!0,!1),o.attach(t);let l={id:e.id,kind:"drawer",pivot:o,host:t,slideLocal:c.sub(s),sign:1,goal:0,anim:null,parentId:e.parent?String(e.parent):null,ridesId:e.rides?String(e.rides):null,coupledDefault:!!e.coupled,coupled:!!e.coupled,parent:null,children:[]},u=f=>{f.userData.bpDoor=l};return u(o),t.traverse(u),l}function nc(t){return!!(t&&t.kind==="linkage"&&Array.isArray(t.joints)&&t.joints.length>0&&t.joints.every((e,n)=>e&&Array.isArray(e.elements)&&Array.isArray(e.pivot)&&Array.isArray(e.axis)&&Array.isArray(e.angles)&&e.angles.length>0&&(e.parent===null||e.parent===void 0||Number.isInteger(e.parent)&&e.parent>=0&&e.parent<n)))}function tc(t,e){let n=t.length;if(!n)return 0;if(n===1)return Number(t[0]);let o=Math.min(1,Math.max(0,e))*(n-1),r=Math.min(n-2,Math.floor(o)),i=o-r;return Number(t[r])*(1-i)+Number(t[r+1])*i}function mg(t,e,n=new Set,o=ed){return e.joints.map(r=>{let i=[];for(let s of r.elements){let c=Array.isArray(s?.center)?s.center.map(Number):null;if(!c||c.length<3)continue;let l=null,u=o;for(let f of t){if(n.has(f)||Ct(f.host.name||"").element!==String(s.element))continue;let p=Math.hypot(f.center.x-c[0],f.center.y-c[1],f.center.z-c[2]);p<=u&&(l=f,u=p)}l&&(n.add(l),i.push(l.host))}return i})}var gg=new k(0,1,0);function yg(t,e){if(!nc(t))return null;let n=e[0]?.[0];if(!n?.parent)return null;let o=n.parent,r=[],i=[],s=new mt;t.joints.forEach((u,f)=>{let p=e[f]||[],h=u.parent===null||u.parent===void 0?null:r[u.parent];if(!p.length||u.parent!==null&&u.parent!==void 0&&!h){r.push(null);return}let m=h?h.pivot:p[0].parent||o;m.updateWorldMatrix(!0,!1),m.getWorldQuaternion(s).invert();let y=new je;y.name=`linkage:${t.id}:${f}`,m.add(y),y.position.copy(m.worldToLocal(new k(...u.pivot.map(Number))));let g=new k(...u.axis.map(Number)).applyQuaternion(s);if(g.lengthSq()<1e-12){m.remove(y),r.push(null);return}g.normalize();let E=y,x=null,T=u.stretch;if(T&&Array.isArray(T.along)&&Array.isArray(T.scales)&&T.scales.length){let _=new k(...T.along.map(Number)).applyQuaternion(s);if(_.lengthSq()>1e-12){let I=new mt().setFromUnitVectors(gg,_.normalize()),L=new je;L.quaternion.copy(I);let z=new je,P=new je;P.quaternion.copy(I).invert(),y.add(L),L.add(z),z.add(P),E=P,x={group:z,scales:T.scales.map(Number)}}}let S=null,M=u.slide;if(M&&Array.isArray(M.along)&&Array.isArray(M.amounts)&&M.amounts.length){let _=m.worldToLocal(new k(...u.pivot.map(Number))),I=m.worldToLocal(new k(...u.pivot.map((L,z)=>Number(L)+Number(M.along[z]))));S={base:_.clone(),along:I.sub(_),amounts:M.amounts.map(Number)}}E.updateWorldMatrix(!0,!1);for(let _ of p)E.attach(_),i.push(_);r.push({pivot:y,axis:g,angles:u.angles.map(Number),stretch:x,slide:S})});let c=r.filter(Boolean);if(!c.length)return null;let l={id:t.id,kind:"linkage",pivot:c[0].pivot,host:n,hosts:i,joints:c,duration:Number(t.duration_ms)>0?Number(t.duration_ms):Jf,sign:1,goal:0,anim:null};td(l,0);for(let u of c)u.pivot.traverse(f=>{f.userData.bpDoor=l});return l}function td(t,e){for(let n of t.joints)n.pivot.quaternion.setFromAxisAngle(n.axis,tc(n.angles,e)),n.stretch&&n.stretch.group.scale.set(1,tc(n.stretch.scales,e),1),n.slide&&n.pivot.position.copy(n.slide.base).addScaledVector(n.slide.along,tc(n.slide.amounts,e))}function nd(t){return!!(t&&t.kind==="sliding"&&Array.isArray(t.start)&&Array.isArray(t.end)&&Array.isArray(t.panels)&&t.panels.length>0)}var bg=new k(1,0,0);function od(t){return!!(t&&t.kind==="sectional"&&["start","end","bottom","top","inward"].every(e=>Array.isArray(t[e]))&&Number(t.sections)>=1)}function xg(t,e,n){if(t<=e||n<=0)return{y:t,z:0,tilt:0};let o=Math.PI/2*n;if(t<=e+o){let r=(t-e)/n;return{y:e+n*Math.sin(r),z:n*(1-Math.cos(r)),tilt:r}}return{y:e+n,z:n+(t-e-o),tilt:Math.PI/2}}function wg(t,e){return t+Math.PI/2*Math.max(0,e)}function Eg(t,e){let n=t.parent;if(!n)return null;n.updateWorldMatrix(!0,!1),t.updateWorldMatrix(!0,!0);let o=_=>n.worldToLocal(new k(Number(_[0]),Number(_[1]),Number(_[2]))),r=o(e.start),i=o(e.end),s=o(e.bottom),c=o(e.top),l=o([Number(e.bottom[0])+Number(e.inward[0]),Number(e.bottom[1])+Number(e.inward[1]),Number(e.bottom[2])+Number(e.inward[2])]),u=i.clone().sub(r),f=c.clone().sub(s),p=f.length();if(u.lengthSq()<1e-12||p<1e-6)return null;u.normalize(),f.normalize();let h=l.sub(s);if(h.addScaledVector(f,-h.dot(f)).addScaledVector(u,-h.dot(u)),h.lengthSq()<1e-12)return null;h.normalize();let m=new k().crossVectors(f,h),y=new Tt().makeBasis(m,f,h),g=new je;g.name=t.name,g.position.copy(s),g.quaternion.setFromRotationMatrix(y),n.add(g),g.updateWorldMatrix(!0,!1),g.attach(t);let E=Math.max(1,Math.round(Number(e.sections))),x=p/E,T=Math.max(0,Number(e.bend)||0),S=[];for(let _=0;_<E;_++){let I=_===0?t:t.clone(!0),L=new je;L.name=`section:${e.id}:${_}`;let z=new je;z.position.y=-x/2,z.scale.y=1/E,L.add(z),g.add(L),z.add(I),S.push({pivot:L,s0:(_+.5)*x})}let M={id:e.id,kind:"sectional",pivot:g,host:g,sections:S,rise:p,bend:T,travel:wg(p,T),sign:1,goal:0,anim:null};return rd(M,0),g.traverse(_=>{_.userData.bpDoor=M}),M}function rd(t,e){for(let n of t.sections){let o=xg(n.s0+e*t.travel,t.rise,t.bend);n.pivot.position.set(0,o.y,o.z),n.pivot.rotation.set(o.tilt,0,0)}}function vg(t,e){let n=t.parent;if(!n)return null;n.updateWorldMatrix(!0,!1),t.updateWorldMatrix(!0,!0);let o=m=>n.worldToLocal(new k(Number(m[0]),Number(m[1]),Number(m[2]))),r=o(e.start),s=o(e.end).clone().sub(r);if(s.lengthSq()<1e-12)return null;let c=s.clone().normalize(),l=new mt().setFromUnitVectors(bg,c),u=new je;u.name=t.name,n.add(u);let f=e.panels.map((m,y)=>y===0?t:t.clone(!0)),p=[];e.panels.forEach((m,y)=>{let g=Array.isArray(m.span)?m.span.map(Number):[0,1],E=Array.isArray(m.slide)?m.slide:[0,0,0],x=o([Number(e.start[0])+Number(E[0]),Number(e.start[1])+Number(E[1]),Number(e.start[2])+Number(E[2])]).sub(r),T=new je;T.name=`slide:${e.id}:${y}`,u.add(T);let S=new je;S.position.copy(r),S.quaternion.copy(l),T.add(S),T.updateWorldMatrix(!0,!0);let M=f[y];M!==t&&(n.add(M),M.updateWorldMatrix(!0,!0)),S.attach(M),S.scale.x=Math.max(.001,g[1]-g[0]);let _=s.clone().multiplyScalar(g[0]);T.position.copy(_),p.push({pivot:T,base:_,slideLocal:x,span:g})});let h={id:e.id,kind:"sliding",pivot:u,host:u,panels:p,sign:1,goal:0,anim:null};return u.traverse(m=>{m.userData.bpDoor=h}),h}function fn(t,e){let n=t.anim;if(!n)return t.goal;let o=(e-n.t0)/(t.duration||Jf);return o>=1?(t.anim=null,t.goal=n.to,n.to):n.from+(n.to-n.from)*ag(o)}var Zf=new mt,vr=new k;function Mg(t,e){if(t.quaternion.identity(),Math.abs(e)<=1e-8)return;let n=t.parent;vr.set(0,1,0),n&&(n.updateWorldMatrix(!0,!1),n.getWorldQuaternion(Zf).invert(),vr.applyQuaternion(Zf)),!(vr.lengthSq()<1e-12)&&(vr.normalize(),t.rotateOnAxis(vr,e))}function Tg(t,e){let n=fn(t,e);if(t.joints)return td(t,n),n;if(t.sections)return rd(t,n),n;if(t.panels){for(let o of t.panels)o.pivot.position.copy(o.base).addScaledVector(o.slideLocal,n);return n}return t.slideLocal?(t.pivot.position.copy(t.slideLocal).multiplyScalar(n),n):(Mg(t.pivot,Bi(n,t.sign)),n)}function Sg(t,e){let n=fn(t,e),o=t.goal>.5?0:1;t.goal=o,t.anim={from:n,to:o,t0:e}}function Ag(t){let e=new Map(t.map(n=>[n.id,n]));for(let n of t){if(!n.parentId)continue;let o=e.get(n.parentId);!o||o===n||(n.parent=o,o.children=o.children||[],o.children.includes(n)||o.children.push(n))}}function _g(t){let e=new Map(t.map(o=>[o.id,o])),n=[];for(let o of t){let r=o.ridesId?e.get(o.ridesId):null;if(!r||r===o||!r.pivot||!o.pivot){n.push(o);continue}r.pivot.updateWorldMatrix(!0,!1),r.pivot.attach(o.pivot);let i=s=>{s.userData.bpDoor=r};o.pivot.traverse(i),r.riders=r.riders||[],r.riders.push(o.id)}return n}function id(t,e){let n=[],o=(s,c)=>{let l=fn(s,e);s.goal===c&&!s.anim&&Math.abs(l-c)<1e-6||(s.goal=c,s.anim={from:l,to:c,t0:e},n.push([s,l,c]))},r=t.parent;if(r)return r.goal>.5?(t.goal>.5?(t.coupled=!1,o(t,0)):o(t,1),n):id(r,e);let i=!(t.goal>.5);o(t,i?1:0);for(let s of t.children||[])i?s.coupled&&o(s,1):(o(s,0),s.coupled=s.coupledDefault);return n}function Rg(t,e){let n=fn(t,e);return n<=.001?!1:(t.goal>.5&&(t.goal=0,t.anim={from:n,to:0,t0:e}),!0)}var Oi=new k,kg=new St({side:Mt,transparent:!0,opacity:0,depthWrite:!1});function Pg(t){let e=[];if(t.updateWorldMatrix(!0,!0),t.traverse(E=>{E.isMesh&&E.geometry?.getAttribute?.("position")&&e.push(E)}),!e.length)return null;let n=new k,o=new k,r=new k;if(e[0].updateWorldMatrix(!0,!1),e[0].matrixWorld.extractBasis(n,o,r),n.lengthSq()<1e-12||o.lengthSq()<1e-12||r.lengthSq()<1e-12)return null;n.normalize(),o.normalize(),r.normalize();let i=1/0,s=1/0,c=1/0,l=-1/0,u=-1/0,f=-1/0;for(let E of e){let x=E.geometry;x.boundingBox||x.computeBoundingBox();let T=x.boundingBox,S=[T.min.x,T.max.x],M=[T.min.y,T.max.y],_=[T.min.z,T.max.z];for(let I of S)for(let L of M)for(let z of _){Oi.set(I,L,z).applyMatrix4(E.matrixWorld);let P=Oi.dot(n),V=Oi.dot(o),C=Oi.dot(r);P<i&&(i=P),V<s&&(s=V),C<c&&(c=C),P>l&&(l=P),V>u&&(u=V),C>f&&(f=C)}}let p=[(l-i)/2,(u-s)/2,(f-c)/2];if(p.some(E=>!(E>1e-6)))return null;let h=(i+l)/2,m=(s+u)/2,y=(c+f)/2;return{center:new k(n.x*h+o.x*m+r.x*y,n.y*h+o.y*m+r.y*y,n.z*h+o.z*m+r.z*y),axes:[n,o,r],half:p}}function Cg(t,e){let n=new ai(t.half[0]*2,t.half[1]*2,t.half[2]*2),o=new We(n,kg);return o.name=e||"opening",o.matrix.makeBasis(t.axes[0],t.axes[1],t.axes[2]),o.matrix.setPosition(t.center),o.matrixAutoUpdate=!1,o.matrixWorld.copy(o.matrix),o.matrixWorldNeedsUpdate=!1,o.visible=!1,o.frustumCulled=!1,o.userData.bpHitProxy=!0,o.raycast=()=>{},o}function Dg(t,e){let n=t.origin,o=t.direction,r=0,i=1/0;for(let s=0;s<3;s++){let c=e.axes[s],l=c.x*(e.center.x-n.x)+c.y*(e.center.y-n.y)+c.z*(e.center.z-n.z),u=c.x*o.x+c.y*o.y+c.z*o.z,f=e.half[s];if(Math.abs(u)>1e-8){let p=(l+f)/u,h=(l-f)/u;if(p>h){let m=p;p=h,h=m}if(p>r&&(r=p),h<i&&(i=h),r>i)return null}else if(-l-f>0||-l+f<0)return null}return i<0?null:{tEnter:r,tExit:i}}function Ig(t){if(!t.length)return null;let e=t[0];for(let n of t)n.tEnter>e.tEnter&&(e=n);return e.binding}function Yf(t){let e=t;for(;e;){if(e.userData?.bpDoor&&!fi(e))return e.userData.bpDoor;e=e.parent}return null}function Lg(t){for(let e=t;e;e=e.parent)if(!e.visible)return!1;return!0}function Qf(t){return Gn(t.object)}function Hg(t){t.proxy?.geometry?.dispose?.(),t.proxy=null,t.obb=null}function sd(t){let e=Array.isArray(t.records)?t.records:[],n=t.canvas,o=t.isBlocked||(()=>!1),r=[],i=new Io,s=new et,c=null,l=0,u=null;function f(){u&&clearTimeout(u),u=null}function p(P,V,C){try{t.onToggle?.(P,{from:V,to:C})}catch(U){console.warn("door onToggle",U)}}let h=mu();h.register({id:"door",priority:100,claim(P,V){let C=Yf(P.object);if(!C||C.host?.userData?.bpIfcHidden)return null;let U=V.now??performance.now(),v=fn(C,U)>Kf,B=()=>{let H=V.now??performance.now();if(C.kind==="drawer"&&(C.parent||C.children?.length)){for(let[Y,me,F]of id(C,H))p(Y,me,F);return}let O=fn(C,H);Sg(C,H),p(C,O,C.goal)};return{onTap:B,actions:[{id:"door",labelKey:v?"ui.close":"ui.open",run:B}]}},targets(){let P=[];for(let V of r){let C=V.host;if(!C||C.userData?.bpIfcHidden||!Lg(C))continue;let U=new Ze().setFromObject(C);if(U.isEmpty())continue;let v=U.getCenter(new k);P.push({center:v,group:`door:${V.id}`,hit:{object:C,point:v},owns:B=>Yf(B)===V})}return P}});function m(P){let V=[],C=Number.isFinite(P.maxT)?P.maxT:1/0;for(let U of r){if(!U.obb||U.host?.userData?.bpIfcHidden||fn(U,P.now)<=Kf)continue;let v=Dg(P.raycaster.ray,U.obb);!v||v.tEnter>C||V.push({binding:U,tEnter:v.tEnter})}return Ig(V)}h.register({id:"opening",priority:10,probe:(P,V)=>!!m(V),fallback(P,V){let C=m(V);if(!C)return!1;let U=fn(C,V.now);return Rg(C,V.now)?(p(C,U,0),!0):!1}});function y(P){for(let v of r)Hg(v);if(r.length=0,!P||!e.length)return 0;P.updateWorldMatrix(!0,!0);let C=ug(P,e).map(v=>({host:v,center:dg(v)}));for(let v of fg(C,e)){let B=pg(v.entry.host,v.record);if(!B)continue;let H=B.kind==="drawer"?null:Pg(B.host);B.obb=H,B.proxy=H?Cg(H,`opening:${B.id}`):null,r.push(B)}Ag(r);{let v=_g(r);r.length=0,r.push(...v)}let U=new Set;for(let v of e){if(!nc(v))continue;let B=yg(v,mg(C,v,U));B&&r.push(B)}return r.length}function g(P){let V=!1;for(let C of r){let U=!!C.anim;!U&&C.shown===C.goal||(Tg(C,P),C.shown=C.anim?null:C.goal,U&&(V=!0))}return V}function E(P){if(!(P.button!==void 0&&P.button!==0)){if(l+=1,l>1){c=null;return}if(c={id:P.pointerId,x:P.clientX,y:P.clientY,moved:0,pointers:1,modifiers:P.altKey||P.ctrlKey||P.metaKey||P.shiftKey,consumed:!1,hold:!1},f(),!o()&&t.onHoldStart){let V=t.onHoldStart({clientX:P.clientX,clientY:P.clientY,pointerId:P.pointerId});if(V&&(c.hold=!0,V.suppressLongPress)){c.consumed=!0;return}}u=setTimeout(()=>{u=null,!(!c||c.consumed||Hi({dt:500,dx:c.moved,dy:0,pointers:l,button:0,blocked:o(),modifiers:c.modifiers,released:!1})!=="longpress")&&(c.consumed=!0,t.onLongPress?.({clientX:c.x,clientY:c.y,pointerId:c.id}))},500)}}function x(P){if(!c||P.pointerId!==c.id)return;let V=Math.hypot(P.clientX-c.x,P.clientY-c.y);V>c.moved&&(c.moved=V),c.moved>Ni&&f()}function T(P){if(l=Math.max(0,l-1),f(),!c||P.pointerId!==c.id)return;let V=c;if(c=null,V.hold){t.onHoldEnd?.({clientX:P.clientX,clientY:P.clientY,pointerId:P.pointerId});return}if(V.consumed)return;let C=Math.max(V.moved,Math.hypot(P.clientX-V.x,P.clientY-V.y));cg({dx:C,dy:0,pointers:l>0?2:1,button:P.button,blocked:o(),modifiers:P.altKey||P.ctrlKey||P.metaKey||P.shiftKey})==="tap"&&I(P)}function S(P){l=Math.max(0,l-1),f();let V=c;c=null,V?.hold&&t.onHoldEnd?.({clientX:V.x,clientY:V.y,pointerId:V.id,cancelled:!0})}function M(){let P=t.getRoot?.()||r[0]?.pivot?.parent||null;for(;P?.parent;)P=P.parent;return P}function _(P){let V=t.getCamera();if(!V)return null;let C=n.getBoundingClientRect(),U=C.width||n.clientWidth||1,v=C.height||n.clientHeight||1;s.x=(P.clientX-C.left)/U*2-1,s.y=-((P.clientY-C.top)/v)*2+1,i.setFromCamera(s,V);let B=M();return{camera:V,top:B,hits:B?i.intersectObject(B,!0):[],tapCtx:{raycaster:i,now:performance.now(),camera:V,root:B,tap:{x:P.clientX-C.left,y:P.clientY-C.top},size:{w:U,h:v}}}}function I(P){let V=_(P);V?.top&&h.dispatch(V.hits,V.tapCtx,Qf)}function L(P){let V=_(P);return V?.top?h.resolve(V.hits,V.tapCtx,Qf):null}n.addEventListener("pointerdown",E,!0),n.addEventListener("pointermove",x,!0),n.addEventListener("pointerup",T,!0),n.addEventListener("pointercancel",S,!0),n.addEventListener("contextmenu",P=>P.preventDefault());function z(P,V){I({clientX:P,clientY:V})}return{bind:y,step:g,bindings:r,taps:h,pickAt:z,resolveAt:L}}function ad(t){return t/25.4*72}function oc(t,e){let n=URL.createObjectURL(t),o=document.createElement("a");o.href=n,o.download=e,document.body.appendChild(o),o.click(),o.remove(),setTimeout(()=>URL.revokeObjectURL(n),3e4)}function Og(t){let e=document.createElement("canvas");e.width=t.width,e.height=t.height;let n=e.getContext("2d");return n?(n.drawImage(t,0,0),new Promise((o,r)=>{e.toBlob(i=>{i?o(i):r(new Error("PNG capture failed"))},"image/png")})):Promise.reject(new Error("2D canvas unavailable"))}async function Ng(t){let e=await createImageBitmap(t),n=document.createElement("canvas");n.width=e.width,n.height=e.height;let o=n.getContext("2d",{willReadFrequently:!0});if(!o)throw new Error("2D canvas unavailable");return o.drawImage(e,0,0),e.close?.(),o.getImageData(0,0,n.width,n.height)}async function Bg(t){if(typeof CompressionStream>"u")return{bytes:t,filter:""};let e=new Blob([t]).stream().pipeThrough(new CompressionStream("deflate"));return{bytes:new Uint8Array(await new Response(e).arrayBuffer()),filter:"/Filter /FlateDecode "}}function Tr(t){return typeof t=="string"?new TextEncoder().encode(t):t}async function zg(t){let e=t.width,n=t.height,o=t.data,r=new Uint8Array(e*n*3);for(let M=0,_=0;M<o.length;M+=4,_+=3){let I=o[M+3]/255;r[_]=Math.round(o[M]*I+255*(1-I)),r[_+1]=Math.round(o[M+1]*I+255*(1-I)),r[_+2]=Math.round(o[M+2]*I+255*(1-I))}let{bytes:i,filter:s}=await Bg(r),c=ad(420),l=ad(297),u=`q
${c.toFixed(3)} 0 0 ${l.toFixed(3)} 0 0 cm
/Im0 Do
Q
`,f=new TextEncoder().encode(u),p=[],h=0;function m(M){p.push(M),h+=M.length}let y=[0];function g(M,_){y[M]=h,m(Tr(`${M} 0 obj
`));for(let I of _)m(Tr(I));m(Tr(`
endobj
`))}m(Tr(`%PDF-1.4
`)),g(1,["<< /Type /Catalog /Pages 2 0 R >>"]),g(2,["<< /Type /Pages /Kids [3 0 R] /Count 1 >>"]),g(3,[`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${c.toFixed(3)} ${l.toFixed(3)}] `,"/Contents 4 0 R /Resources << /XObject << /Im0 5 0 R >> >> >>"]),g(4,[`<< /Length ${f.length} >>
stream
`,f,`
endstream`]),g(5,[`<< /Type /XObject /Subtype /Image /Width ${e} /Height ${n} `,`/ColorSpace /DeviceRGB /BitsPerComponent 8 ${s}/Length ${i.length} >>
stream
`,i,`
endstream`]);let E=h,x=`xref
0 6
0000000000 65535 f 
`;for(let M=1;M<=5;M++)x+=`${String(y[M]).padStart(10,"0")} 00000 n 
`;x+=`trailer
<< /Size 6 /Root 1 0 R >>
startxref
${E}
%%EOF
`,m(Tr(x));let T=new Uint8Array(h),S=0;for(let M of p)T.set(M,S),S+=M.length;return new Blob([T],{type:"application/pdf"})}async function cd(t){let e=await Og(t),n=await Ng(e),o=await zg(n);return{png:e,pdf:o}}var Fg=[{type:"IfcLightFixture",id:"light",priority:60,labelKey:(t,e)=>e.isOn?.(t)?"ui.turnOff":"ui.turnOn",run:(t,e,n,o)=>o.onLight?.(t,e,n)},{type:"IfcSwitchingDevice",id:"switch",priority:70,labelKey:()=>"ui.press",run:(t,e,n,o)=>o.onSwitch?.(t,e,n),actions:(t,e,n,o)=>o.switchActions?.(t,e,n)},{type:"IfcActuator",id:"cover",priority:55,liveOnly:!0,labelKey:(t,e)=>e.isOpen?.(t)?"ui.close":"ui.open",run:(t,e,n,o)=>o.onCover?.(t,e,n),actions:(t,e,n,o)=>o.coverActions?.(t,e,n)},{type:"IfcWindow",id:"window",priority:50,labelKey:(t,e)=>e.isOpen?.(t)?"ui.close":"ui.open",run:(t,e,n,o)=>o.onWindow?.(t,e,n),accepts:(t,e,n)=>n.windowAccepts?n.windowAccepts(t,e):!0}];function ld(t,e){for(let n of Fg)t.register({id:n.id,priority:n.priority,claim(o,r){let i=e.elementOf?.(o.object);if(!i||i.type!==n.type||n.liveOnly&&!e.isLive?.(i)||n.accepts&&!n.accepts(i,o,e))return null;let s=()=>n.run(i,o,r,e),c=n.actions?.(i,o,r,e);return{onTap:s,actions:Array.isArray(c)&&c.length?c:[{id:n.id,labelKey:n.labelKey(i,e),run:s}]}},targets(o){let r=e.targetsFor?.(n.type,o);return Array.isArray(r)?n.liveOnly?r.filter(i=>e.isLive?.(i.element)):r:[]}})}var Vg=700,Ug=36,Bo=36;function Wg(t,e=!1){let n=Math.min(Math.max(t,0),1),o=n<.2?1:1-(n-.2)/.8;if(e)return{opacity:o,rise:0,scale:1};let r=1-(1-n)*(1-n),i=n<.15?.7+.3*n/.15:1;return{opacity:o,rise:Ug*r,scale:i}}function ud(t,e){let n=e.x-t.x,o=e.y-t.y;return Math.hypot(n,o)<1e-6?null:Math.atan2(o,n)*180/Math.PI}function Gg(t){return t==="down"?90:-90}function fd(t,e,n){let o=t[0]-e[0],r=t[2]-e[2],i=Math.cos(n),s=Math.sin(n);return[e[0]+i*o+s*r,t[1],e[2]-s*o+i*r]}function jg(t,e,n){let o=ud(t,e);if(o==null)return null;let r=e.x-t.x,i=e.y-t.y,s=(t.x+e.x)/2,c=(t.y+e.y)/2,u=r*(n.y-c)-i*(n.x-s)>=0?1:-1;return{angle:o+45*u,bend:u}}function qg(t=Vg){let e=[],n=1;return{items:e,add(o,r){let i={id:n++,t0:o,data:r};return e.push(i),i},step(o){let r=[],i=[];for(let s=e.length-1;s>=0;s-=1)(o-e[s].t0)/t>=1&&i.push(...e.splice(s,1));for(let s of e)r.push({item:s,t:(o-s.t0)/t});return{alive:r,expired:i}}}}var $g="http://www.w3.org/2000/svg",rc='fill="#16181d" stroke="#fff" stroke-width="2.2" stroke-linejoin="round" paint-order="stroke"',Kg={arrow:`<path ${rc} d="M4 12.5 H17 V6 L29 16 L17 26 V19.5 H4 Z"/>`,hinge:`<path fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" d="M5 27 A15 15 0 0 1 18 13"/><path fill="none" stroke="#16181d" stroke-width="4.4" stroke-linecap="round" d="M5 27 A15 15 0 0 1 18 13"/><path ${rc} d="M17 5.5 L28 13 L17 20.5 Z"/>`,ring:`<circle cx="16" cy="16" r="9" fill="none" stroke="#fff" stroke-width="6"/><circle cx="16" cy="16" r="9" fill="none" stroke="#16181d" stroke-width="3"/><circle cx="16" cy="16" r="3" ${rc}/>`},Xn=null;function Xg(t=globalThis){try{let e=t.navigator;if(e&&typeof e.vibrate=="function"&&e.vibrate(10))return"vibrate";let n=t.document,o=t.matchMedia?.("(pointer: coarse)")?.matches;if(!n||!o)return"none";if(!Xn){Xn=n.createElement("label"),Xn.setAttribute("aria-hidden","true"),Xn.style.display="none";let r=n.createElement("input");r.type="checkbox",r.setAttribute("switch",""),Xn.appendChild(r)}return n.head.appendChild(Xn),Xn.click(),Xn.remove(),"ios-switch"}catch{return"none"}}function dd(t){let e=t.document||globalThis.document,n=t.now||(()=>performance.now()),o=t.requestFrame||(x=>globalThis.requestAnimationFrame(x)),r=t.reducedMotion||(()=>!!globalThis.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches),i=t.haptics||(()=>Xg()),s=qg(),c=new k,l=null,u=!1;function f(){return l||(l=e.createElement("div"),l.className="bp-feedback",l.setAttribute("aria-hidden","true"),Object.assign(l.style,{position:"fixed",left:"0",top:"0",width:"0",height:"0",pointerEvents:"none",zIndex:"40"}),e.body.appendChild(l),l)}function p(x){let T=t.getCamera();if(!T||(Array.isArray(x)?c.set(x[0],x[1],x[2]):c.copy(x),T.updateMatrixWorld?.(),c.project(T),!Number.isFinite(c.x)||c.z>1||c.z<-1))return null;let S=t.canvas.getBoundingClientRect();return{x:S.left+(c.x+1)/2*S.width,y:S.top+(1-c.y)/2*S.height}}function h(x,T){let S=p(x),M=Array.isArray(x)?new k(...x):x.clone(),_=Array.isArray(T)?new k(...T):T.clone(),I=_.length();if(I<1e-9)return null;let L=p(M.add(_.multiplyScalar(.1/I)));return!S||!L?null:ud(S,L)}function m(x){if(x.haptic!==!1)try{i()}catch{}try{return y(x)}catch(T){return console.warn("feedback",T),null}}function y(x){if(!e?.body||!x?.worldPos)return null;let T="arrow",S=-90,M=1;if(x.kind==="switch"||x.kind==="lift")S=Gg(x.direction||"up");else if(x.kind==="slide"){let P=x.worldDir?h(x.worldPos,x.worldDir):null;if(P==null)return null;S=P}else if(x.kind==="hinge"){let P=p(x.worldPos),V=x.to?p(x.to):null,C=x.hinge?p(x.hinge):null,U=P&&V&&C?jg(P,V,C):null;if(!U)return null;T="hinge",S=U.angle,M=U.bend}else x.kind==="light"&&(T="ring",S=0);let _=Array.isArray(x.worldPos)?new k(...x.worldPos):x.worldPos.clone();if(x.kind==="hinge"&&x.to){let P=Array.isArray(x.to)?new k(...x.to):x.to;_.lerp(P,.5)}let I=e.createElement("div");I.className=`bp-feedback-item bp-feedback-${x.kind}`,Object.assign(I.style,{position:"absolute",left:"0",top:"0",width:`${Bo}px`,height:`${Bo}px`,marginLeft:`${-Bo/2}px`,marginTop:`${-Bo/2}px`,willChange:"transform, opacity",filter:"drop-shadow(0 1px 2px rgba(0,0,0,.45))"});let L=e.createElementNS($g,"svg");L.setAttribute("viewBox","0 0 32 32"),L.setAttribute("width",String(Bo)),L.setAttribute("height",String(Bo)),L.style.overflow="visible",L.style.transform=`rotate(${S}deg) scale(1, ${M})`,L.innerHTML=Kg[T],I.appendChild(L),f().appendChild(I);let z=s.add(n(),{el:I,anchor:_,kind:x.kind});return g(z,0),u||(u=!0,o(E)),z}function g(x,T){let{el:S,anchor:M,kind:_}=x.data,I=p(M);if(!I){S.style.opacity="0";return}let L=Wg(T,r()),z=_==="light"?.8+.7*Math.min(Math.max(T,0),1):L.scale,P=_==="light"?0:L.rise;S.style.opacity=String(L.opacity),S.style.transform=`translate(${I.x.toFixed(1)}px, ${(I.y-P).toFixed(1)}px) scale(${z.toFixed(3)})`}function E(){let{alive:x,expired:T}=s.step(n());for(let S of T)S.data.el.remove();for(let{item:S,t:M}of x)g(S,M);x.length?o(E):u=!1}return{showFeedback:m,count:()=>s.items.length,tick:E}}var Zg=[{model:"kama-d100",mount:"ceiling",objectType:"Downlight",description:/\bD100\b/},{model:"jung-ls990",mount:"wall",objectType:"PushButton"},{model:"jung-ls995",mount:"wall",objectType:"DoublePushButton"},{model:"unifi-g6-turret",mount:"wall",objectType:"Camera",description:/G6 Turret/i}],Yg={"kama-d100":{threshold:30},"jung-ls990":{threshold:50,frontOutline:!0},"jung-ls995":{threshold:50,frontOutline:!0},"unifi-g6-turret":{threshold:45}};function Qg(t,e,n){let o=t.getAttribute("position");if(!o||!o.count)return new Float32Array(0);let r=t.getIndex(),i=r?r.count/3:o.count/3,s=Math.cos(n.threshold*Math.PI/180),c=Math.cos(Math.PI/4),l=[new k,new k,new k],u=new Ol,f=new k,p=new Map,h=[],m=g=>`${Math.round(g.x*2e4)},${Math.round(g.y*2e4)},${Math.round(g.z*2e4)}`,y=(g,E)=>h.push(g.x,g.y,g.z,E.x,E.y,E.z);for(let g=0;g<i;g++){for(let x=0;x<3;x++){let T=r?r.getX(g*3+x):g*3+x;l[x].fromBufferAttribute(o,T).applyMatrix4(e)}if(u.set(l[0],l[1],l[2]),u.getArea()<1e-12)continue;u.getNormal(f);let E=[m(l[0]),m(l[1]),m(l[2])];for(let x=0;x<3;x++){let T=E[x],S=E[(x+1)%3];if(T===S)continue;let M=p.get(`${S}_${T}`);if(M){p.delete(`${S}_${T}`);let _=f.dot(M.n)<=s,I=n.frontOutline&&f.z>=c!=M.n.z>=c;(_||I)&&y(M.a,M.b)}else p.set(`${T}_${S}`,{a:l[x].clone(),b:l[(x+1)%3].clone(),n:f.clone()})}}if(n.borders!==!1)for(let g of p.values())y(g.a,g.b);return new Float32Array(h)}function Jg(t,e){t.updateMatrixWorld(!0);let n=t.matrixWorld.clone().invert(),o=[],r=0;t.traverse(c=>{if(!c.isMesh||!c.geometry?.getAttribute?.("position"))return;let l=Qg(c.geometry,n.clone().multiply(c.matrixWorld),e);o.push(l),r+=l.length});let i=new Float32Array(r),s=0;for(let c of o)i.set(c,s),s+=c.length;return i}function e0(t,e){let n=new Float32Array(t.length),o=new k;for(let r=0;r<t.length;r+=3)o.set(t[r],t[r+1],t[r+2]).applyMatrix4(e),n[r]=o.x,n[r+1]=o.y,n[r+2]=o.z;return n}var ic=2.5*Math.PI/180,t0=220;function n0(t){if(!t)return null;for(let e of Zg)if(t.objectType===e.objectType&&!(e.description&&!e.description.test(String(t.description||""))))return e;return null}function o0(t){for(let e of t?.propertySets||[]){let n=e?.properties||{};if("RefDirectionX"in n||"RefDirectionY"in n){let o=Number(n.RefDirectionX)||0,r=Number(n.RefDirectionY)||0,i=Math.hypot(o,r);if(i>1e-9)return[o/i,r/i]}}return[1,0]}function r0(t,e,n){let o=n.getCenter(new k),r=n.getSize(new k),i,s,c=o.clone();if(t==="ceiling")i=new k(0,-1,0),s=new k(0,0,-1),c.y=n.max.y;else{i=new k(-e[1],0,-e[0]).normalize(),s=new k(0,1,0);let h=Math.abs(i.x)*r.x*.5+Math.abs(i.z)*r.z*.5;c.addScaledVector(i,-h)}let l=new k().crossVectors(s,i).normalize(),u=new k().crossVectors(i,l).normalize(),f=new Tt().makeBasis(l,u,i),p=new mt().setFromRotationMatrix(f);return{position:c,quaternion:p,normal:i}}function pd(t){let e=String(t.baseUrl||"").replace(/\/?$/,"/"),n=new Map,o=new Map,r=new Map,i=[],s=new Map,c=new Map,l="solid",u=null,f=!!t.baseUrl,p=null,h={matched:0,placed:0,failed:[]};function m(C){return n.has(C)||n.set(C,new In().loadAsync(`${e}${C}.glb`).then(U=>U.scene).catch(U=>(console.warn(`Fixture model ${C} did not load; keeping the box`,U),h.failed.push(C),null))),n.get(C)}function y(){let C=new St({visible:!1});return C.userData.bpAssetHidden=!0,C.clippingPlanes=u&&u.length?u:null,C}function g(C,U,v){let B=t.meshesForElement(C).filter(te=>te.isMesh&&!te.userData.bpEditAddedId);if(!B.length)return;let H=B[0],O=new Ze;for(let te of B)te.updateWorldMatrix(!0,!1),te.geometry.boundingBox||te.geometry.computeBoundingBox(),O.union(te.geometry.boundingBox.clone().applyMatrix4(te.matrixWorld));if(O.isEmpty())return;let Y=r0(U.mount,o0(C),O),me=v.clone(!0),F=new je;F.name=`bpFixtureModel__${U.model}`,F.userData.bpFixtureModel=U.model,F.add(me);let X=new Tt().compose(Y.position,Y.quaternion,new k(1,1,1)),fe=H.matrixWorld.clone().invert().multiply(X);fe.decompose(F.position,F.quaternion,F.scale),c.has(U.model)||c.set(U.model,Jg(v,Yg[U.model]||{threshold:30})),H.userData.bpModelEdgePositions=e0(c.get(U.model),fe);let pe=[],ve=new Map;me.traverse(te=>{te.isMesh&&(te.raycast=()=>{},te.userData.bpHitProxy=!0,te.castShadow=!0,te.receiveShadow=!0,te.material=te.material.clone(),te.material.userData.bpFixtureBase={color:te.material.color?.getHex(),emissive:te.material.emissive?.getHex(),emissiveIntensity:te.material.emissiveIntensity}),String(te.name||"")==="diffuser"&&te.isMesh&&pe.push(te)});for(let te of["rocker","rocker-1","rocker-2"]){let Ae=me.getObjectByName(te);if(!Ae)continue;let re=Ae.parent;F.updateMatrixWorld(!0);let ee=new Ze().setFromObject(Ae),ge=re.worldToLocal(ee.getCenter(new k)),ae=new je;ae.name=`${te}__pivot`,ae.position.copy(ge),re.add(ae),Ae.position.sub(ge),ae.add(Ae),ve.set(te,ae)}H.add(F),o.set(C.globalId,{holder:F,meshes:B,diffusers:pe,rockers:ve,rule:U}),h.placed+=1}function E(){if(!f)return Promise.resolve(h);if(p)return p;let C=[];for(let v of t.elements()){let B=n0(v);!B||o.has(v.globalId)||C.push({element:v,rule:B})}h.matched=C.length;let U=[...new Set(C.map(v=>v.rule.model))];return p=Promise.all(U.map(v=>m(v).then(B=>[v,B]))).then(v=>{let B=new Map(v);for(let{element:H,rule:O}of C){let Y=B.get(O.model);Y&&g(H,O,Y)}for(let[H,O]of r)T(H,O);return x(l,u),t.onChange(),h}),p}function x(C,U){l=C,u=U;let v=f&&l!=="solid";for(let{holder:B,meshes:H}of o.values()){B.visible=v,B.traverse(O=>{O.isMesh&&(O.material.clippingPlanes=u&&u.length?u:null,O.material.clipShadows=!0,O.material.needsUpdate=!0)});for(let O of H){if(O.userData.bpModelReplaced=v,v){let Y=O.material;O.material=y(),Y&&!Array.isArray(Y)&&Y.userData?.bpAssetHidden&&Y.dispose()}for(let Y of O.children)Y.userData?.isSectionCap&&(Y.visible=!v)}}}function T(C,U){let v=o.get(C);if(v)for(let B of v.diffusers){let H=B.material,O=H.userData.bpFixtureBase||{};U&&U.on?(H.color.copy(U.color).lerp(new at(16777215),.35),H.emissive.copy(U.color),H.emissiveIntensity=.55+.4*U.level):(O.color!=null&&H.color.setHex(O.color),H.emissive.setHex(O.emissive??0),H.emissiveIntensity=O.emissiveIntensity??1)}}function S(C,U){C&&(U?r.set(C.globalId,U):r.delete(C.globalId),T(C.globalId,U))}function M(C,U){let v=C&&o.get(C.globalId);return!v||!v.holder.visible?null:v.rockers.get(U)||v.rockers.get("rocker")||null}function _(C,U){return`${C.globalId}\0${U}`}function I(C,U){let v=M(C,U.rocker);return v?(s.has(_(C,U.rocker))||i.push({pivot:v,sign:U.position==="down"?1:-1,t0:performance.now()}),!0):!1}function L(C,U,v){let B=M(C,U.rocker);if(!B)return!1;let H=_(C,U.rocker),O=U.position==="down"?1:-1;for(let Y=i.length-1;Y>=0;Y--)i[Y].pivot===B&&i.splice(Y,1);return v?(s.set(H,{pivot:B,sign:O}),B.rotation.x=O*ic):(s.delete(H),B.rotation.x=0),!0}function z(C){let U=s.size>0;for(let v of s.values())v.pivot.rotation.x=v.sign*ic;if(!i.length)return U;for(let v=i.length-1;v>=0;v--){let B=i[v];if([...s.values()].some(Y=>Y.pivot===B.pivot)){i.splice(v,1);continue}let H=(C-B.t0)/t0;if(H>=1){B.pivot.rotation.x=0,i.splice(v,1);continue}let O=H<.3?H/.3:1-(H-.3)/.7;B.pivot.rotation.x=B.sign*ic*O,U=!0}return U}function P(C){let U=C&&o.get(C.globalId);if(!U||!U.holder.visible)return[];let v=[];return U.holder.traverse(B=>{B.isMesh&&v.push(B)}),v}function V(C){let U=[];for(let v of C)for(let B of v.children||[])!B.userData?.bpFixtureModel||!B.visible||B.traverse(H=>{H.isMesh&&U.push(H)});return U}return{install:E,sync:x,setLightLook:S,press:I,setHeld:L,step:z,displayMeshesFor:P,displayMeshesForMeshes:V,get stats(){return{...h,placedIds:[...o.values()].map(C=>C.meshes[0]?.userData?.bpElementKey)}},get enabled(){return f},setEnabled(C){f=!!C&&!!t.baseUrl,x(l,u),t.onChange()},placedFor:C=>o.get(C?.globalId)||null,poseOf(C){for(let U of o.values()){if(U.meshes[0]?.userData?.bpElementKey!==C)continue;U.holder.updateWorldMatrix(!0,!1);let v=new k().setFromMatrixPosition(U.holder.matrixWorld),B=new k(0,0,1).transformDirection(U.holder.matrixWorld);return{model:U.rule.model,position:v.toArray(),normal:B.toArray(),visible:U.holder.visible}}return null}}}var i0=new Set(["IfcGroup","IfcSystem","IfcZone","IfcDistributionSystem","IfcDistributionCircuit","IfcBuildingSystem","IfcStructuralAnalysisModel"]);function en(t){return i0.has(t?.type)}function zi(t,e){return e?Array.isArray(t.groups)?t.groups.includes(e):en(t.elements?.[e]):!1}function md(t){let e=t&&t.elements&&typeof t.elements=="object"?t.elements:{},n=Array.isArray(t?.roots)?t.roots.filter(r=>e[r]):[],o=Array.isArray(t?.groups)?t.groups.filter(r=>e[r]):Object.values(e).filter(en).map(r=>r.globalId);return{elements:e,roots:n,groups:o}}function Fi(t,e){let n=[];for(let o of Object.values(t.elements)){if(!o)continue;let r=o.parentId||null;(r===e||!r&&o.containerId===e)&&n.push(o)}return n.sort((o,r)=>{let i=(o.order??0)-(r.order??0);return i||String(o.name||"").localeCompare(String(r.name||""))}),n.map(o=>o.globalId)}function sc(t,e){let n=[],o=new Set,r=e||null;for(;r&&t.elements[r]&&!o.has(r);){o.add(r),n.push(r);let i=t.elements[r];r=i.parentId||i.containerId||null}return n.reverse(),n}function ac(t,e){return sc(t,e).slice(0,-1)}function cc(t,e){let n=[],o=new Set,r=(i,s)=>{if(!(!i||o.has(i)||!t.elements[i])&&(o.add(i),n.push({id:i,depth:s}),!!e.has(i)))for(let c of Fi(t,i))r(c,s+1)};for(let i of t.roots)r(i,0);return n}function Vi(t,e){let n=t.elements[e];if(n&&Array.isArray(n.childGroupIds))return bd(t,n.childGroupIds.filter(r=>t.elements[r]));let o=[];for(let r of Object.values(t.elements)){if(!en(r))continue;(r.parentGroupIds||r.groups||[]).includes(e)&&o.push(r)}return o.sort(yd),o.map(r=>r.globalId)}function s0(t){let n=(Array.isArray(t.groups)?t.groups.filter(o=>t.elements[o]):Object.values(t.elements).filter(en).map(o=>o.globalId)).filter(o=>{let r=t.elements[o];return!(r.parentGroupIds||r.groups||[]).some(s=>zi(t,s))});return bd(t,n)}function a0(t,e){let n=[],o=new Set,r=e||null;for(;r&&t.elements[r]&&!o.has(r);){o.add(r),n.push(r);let i=t.elements[r];r=(i.parentGroupIds||i.groups||[]).find(c=>zi(t,c))||null}return n.reverse(),n}function gd(t,e){return a0(t,e).slice(0,-1)}function lc(t,e){let n=[],o=new Set,r=(i,s)=>{if(!(!i||o.has(i)||!t.elements[i])&&(o.add(i),n.push({id:i,depth:s}),!!e.has(i)))for(let c of Vi(t,i))r(c,s+1)};for(let i of s0(t))r(i,0);return n}function yd(t,e){let n=i=>{let s=i?.id||"";return s==="GRP-FURNITURE"?0:s==="GRP-ELECTRICAL"?1:10},o=n(t)-n(e);if(o)return o;let r=(t.order??0)-(e.order??0);return r||String(t.name||"").localeCompare(String(e.name||""))}function bd(t,e){let n=[],o=new Set;for(let r of e)!r||o.has(r)||!t.elements[r]||(o.add(r),n.push(r));return n.sort((r,i)=>yd(t.elements[r],t.elements[i])),n}function xd(t){return Math.min(Math.max(0,t),4)*12}function wd(t,e,n,o,r=44,i=4){if(o<=0)return{start:0,end:0};let s=t-n,c=Math.max(0,Math.floor(s/r)-i),l=Math.min(o,Math.ceil((s+e)/r)+i);return{start:c,end:Math.max(c,l)}}var hd=new WeakMap;function c0(t,e){let n=t.elements[e];if(n&&(Array.isArray(n.memberIds)||Array.isArray(n.childGroupIds)))return[...n.childGroupIds||[],...n.memberIds||[]].filter(i=>i&&t.elements[i]);let o=hd.get(t.elements);if(!o){o=new Map;for(let r of Object.values(t.elements))for(let i of r?.groups||[])o.has(i)||o.set(i,[]),o.get(i).push(r.globalId);hd.set(t.elements,o)}return o.get(e)||[]}function Zn(t,e){let n=[],o=[e],r=new Set;for(;o.length;){let i=o.pop();if(!(!i||r.has(i)||!t.elements[i])){r.add(i),n.push(i);for(let s of Fi(t,i))o.push(s);for(let s of c0(t,i))o.push(s)}}return n}function Ed(t,e){let n=null,o=null,r=new Set,i=t.elements[e]?.containerId||t.elements[e]?.parentId||null;for(;i&&t.elements[i]&&!r.has(i);){r.add(i);let s=t.elements[i];s.type==="IfcSpace"&&!o&&(o=s),s.type==="IfcBuildingStorey"&&!n&&(n=s),i=s.containerId||s.parentId||null}return{storey:n,space:o}}function vd(t){if(!t)return[];let e=[];t.description&&e.push(String(t.description)),t.role&&e.push(`Role: ${t.role}`),t.objectType&&t.objectType!==t.role&&e.push(`Object type: ${t.objectType}`),t.predefinedType&&t.predefinedType!==t.role&&e.push(`Predefined type: ${t.predefinedType}`),t.tag&&e.push(`Tag: ${t.tag}`);for(let n of t.circuits||[])e.push(`Circuit: ${n}`);for(let n of t.cables||[])e.push(`Cable: ${n}`);for(let n of t.propertySets||[]){let o=Object.entries(n.properties||{}).filter(([r])=>r!=="id");if(o.length){e.push(String(n.name||"Pset"));for(let[r,i]of o)e.push(`${r}: ${Md(i)}`)}}return e}function Md(t){if(typeof t=="number"){if(!Number.isFinite(t))return"";let e=Math.round(t*1e3)/1e3;return String(e)}return typeof t=="boolean"?t?"true":"false":t==null?"":String(t)}function Td(t,e){return t&&t===e?"frame":"pulse"}function Sd(t){return t?(t.dimensions||[]).filter(e=>e&&e.value!=null&&e.value!=="").map(e=>`${e.name}: ${Md(e.value)}`):[]}function Ad(t,e={}){let n=new Set,o=i=>!!e.isLocked?.(i);function r(){return Object.keys(t.elements)}return{isHidden(i){let s=t.elements[i];if(en(s)){let c=Zn(t,i).filter(l=>l!==i&&!en(t.elements[l]));return c.length?c.every(l=>n.has(l)):n.has(i)}return n.has(i)},anyHidden(){return n.size>0},hiddenIds(){return[...n]},hide(i){for(let s of Zn(t,i))o(s)||(!en(t.elements[s])||s===i)&&n.add(s)},unhide(i){for(let s of Zn(t,i))n.delete(s)},hideOthers(i){let s=new Set(Zn(t,i));for(let c of r())s.has(c)||en(t.elements[c])||o(c)||n.add(c)},unhideOthers(i){let s=new Set(Zn(t,i));for(let c of r())s.has(c)||en(t.elements[c])||n.delete(c)},showAll(){n.clear()},restore(i){for(let s of i||[])t.elements[s]&&n.add(s)}}}function _d(t){let e=document.getElementById("sheet-scroll");if(!e)return{reveal(){},open(){},inspect(){},refresh(){}};let n=document.createElement("div");for(n.id="sheet-main";e.firstChild;)n.append(e.firstChild);let o=document.createElement("button");o.type="button",o.className="ifc-entry",o.dataset.noSheetDrag="true";let r=document.createElement("span");r.dataset.i18n="ui.inspector",r.textContent=t.t("ui.inspector");let i=document.createElement("span");i.className="ifc-entry-chevron",i.setAttribute("aria-hidden","true"),i.textContent="\u203A",o.append(r,i),n.append(o);let s=document.createElement("div");s.id="sheet-inspector",s.hidden=!0,s.dataset.noSheetDrag="true";let c=document.createElement("div");c.className="ifc-toolbar";let l=document.createElement("button");l.type="button",l.className="ifc-back",l.dataset.noSheetDrag="true";let u=document.createElement("button");u.type="button",u.className="ifc-show-all",u.hidden=!0,u.dataset.noSheetDrag="true",c.append(l,u);let f=document.createElement("div");f.className="seg ifc-tabs",f.dataset.noSheetDrag="true";let p=document.createElement("button");p.type="button";let h=document.createElement("button");h.type="button",f.append(p,h);let m=document.createElement("div");m.className="ifc-crumbs",m.dataset.noSheetDrag="true";let y=document.createElement("div");y.className="ifc-tree";let g=document.createElement("div");g.className="ifc-panes";let E=document.createElement("div");E.className="ifc-panes-track";let x=me(),T=me();E.append(x.root,T.root),g.append(E),y.append(g);let S=document.createElement("div");S.className="ifc-info",S.hidden=!0;let M=document.createElement("div");M.className="ifc-head",M.append(c,f,m),s.append(M,y,S),e.append(n,s);let _=document.createElement("div");_.id="ifc-row-menu",_.hidden=!0,_.className="ifc-menu",document.body.append(_);let I=new Set,L=new Set,z="spatial",P=null,V=null,C=null,U=0,v=null,B=[],H=!1,O="",Y={spatial:0,groups:0};function me(){let R=document.createElement("div");R.className="ifc-pane";let Q=document.createElement("div");Q.className="ifc-list";let Z=document.createElement("div");Z.className="ifc-list-spacer";let $=document.createElement("div");return $.className="ifc-list-window",Q.append(Z,$),R.append(Q),{root:R,list:Q,spacer:Z,windowEl:$}}function F(){s.hidden=!0,n.hidden=!1,K(),q()}function X(){n.hidden=!0,s.hidden=!1,ee(),requestAnimationFrame(()=>ee())}function fe(){t.openSheet(),X(),e.scrollTop=0}o.addEventListener("click",()=>fe()),l.addEventListener("click",()=>{if(v){de();return}F(),e.scrollTop=0}),u.addEventListener("click",()=>{t.visibility.showAll(),t.onVisibility(),ee()}),p.addEventListener("click",()=>pe("spatial")),h.addEventListener("click",()=>pe("groups"));function pe(R,{animate:Q=!0,keepScroll:Z=!1}={}){if(R!=="spatial"&&R!=="groups"||z===R)return;v||(Y[z]=e.scrollTop),z=R;let $=Q&&!v;$||E.classList.add("is-instant"),v?E.classList.toggle("is-groups",z==="groups"):(ee(),Z||(e.scrollTop=Y[R]||0),Se()),$||requestAnimationFrame(()=>E.classList.remove("is-instant"))}function ve(R){let Q=t.index.elements[R];return Q&&(Q.name||Q.id||Q.type)||R}function te(){return z==="groups"?V:P}function Ae(R){z==="groups"?V=R:P=R}function re(){if(m.replaceChildren(),z!=="spatial"||v){m.hidden=!0;return}let R=P?sc(t.index,P):[];if(!R.length){m.hidden=!0;return}m.hidden=!1,R.forEach((Q,Z)=>{if(Z){let le=document.createElement("span");le.className="ifc-crumb-sep",le.textContent="\u203A",m.append(le)}let $=document.createElement("button");$.type="button",$.className="ifc-crumb",$.textContent=ve(Q),$.addEventListener("click",()=>{P=Q;for(let le of ac(t.index,Q))I.add(le);ee(),be(Q)}),m.append($)})}function ee(){let R=!!v||H;if(R){let Q=B.length?B[B.length-1]:null;l.textContent=Q?`\u2039 ${ve(Q)}`:`\u2039 ${t.t("ui.inspector")}`}else l.textContent=`\u2039 ${t.t("ui.menu")}`;u.textContent=t.t("ui.showAll"),u.hidden=!t.visibility.anyHidden(),r.textContent=t.t("ui.inspector"),p.textContent=t.t("ui.spatial"),h.textContent=t.t("ui.groups"),p.classList.toggle("is-active",z==="spatial"),h.classList.toggle("is-active",z==="groups"),f.hidden=R,y.hidden=R,S.hidden=!R,E.classList.toggle("is-groups",z==="groups"),re(),R?ue():Se()}function ge(R){let Q=e.getBoundingClientRect();return R.getBoundingClientRect().top-Q.top+e.scrollTop}function ae(){let R=e.getBoundingClientRect();return M.getBoundingClientRect().bottom-R.top+6}function Ee(){return z==="groups"?T:x}function he(){return z==="groups"?lc(t.index,L):cc(t.index,I)}function se(R){return z==="groups"?Vi(t.index,R):Fi(t.index,R)}function He(R,Q,Z){if(R.spacer.style.height=`${Q.length*44}px`,!Z){R.windowEl.replaceChildren();return}let $=wd(e.scrollTop,e.clientHeight||320,ge(R.list),Q.length,44);R.windowEl.replaceChildren(),R.windowEl.style.transform=`translateY(${$.start*44}px)`;for(let le=$.start;le<$.end;le++)R.windowEl.append(ot(Q[le]))}function Se(){let R=cc(t.index,I),Q=lc(t.index,L),Z=z==="groups"?Q:R;g.style.height=`${Z.length*44}px`,He(x,R,z==="spatial"),He(T,Q,z==="groups")}function ot(R){let Q=t.index.elements[R.id],Z=se(R.id),$=document.createElement("div");if($.className="ifc-row",$.dataset.id=R.id,$.style.paddingLeft=`${xd(R.depth)+8}px`,$.style.height=`${44}px`,(R.id===C||R.id===te())&&$.classList.add("is-target"),t.visibility.isHidden(R.id)&&$.classList.add("is-hidden"),Z.length){let Me=document.createElement("button");Me.type="button",Me.className="ifc-disclosure";let ye=(z==="groups"?L:I).has(R.id);Me.textContent=ye?"\u25BE":"\u203A",Me.setAttribute("aria-expanded",ye?"true":"false"),Me.setAttribute("aria-label",ye?t.t("ui.collapse"):t.t("ui.expand")),Me.addEventListener("click",Fe=>{Fe.stopPropagation();let Qe=z==="groups"?L:I;Qe.has(R.id)?Qe.delete(R.id):Qe.add(R.id),ee()}),$.append(Me)}else{let Me=document.createElement("span");Me.className="ifc-disclosure-spacer",$.append(Me)}let le=document.createElement("span");le.className="ifc-row-text";let $e=document.createElement("span");$e.className="ifc-row-name",$e.textContent=ve(R.id);let Oe=document.createElement("span");if(Oe.className="ifc-row-meta",Oe.textContent=Q?.type||"",le.append($e,Oe),$.append(le),t.locks?.isLocked(R.id)){let Me=t.locks.isLockedSelf(R.id),ye=document.createElement("button");ye.type="button",ye.className=`ifc-row-lock${Me?" is-on":" is-inherited"}`,ye.textContent="\u{1F512}",ye.disabled=!Me,ye.setAttribute("aria-label",t.t(Me?"ui.unlock":"ui.lockedByGroup")),ye.title=t.t(Me?"ui.unlock":"ui.lockedByGroup");let Fe=!1,Qe=G=>{G.preventDefault(),G.stopPropagation(),!(!Me||Fe)&&(Fe=!0,t.locks?.toggle(R.id),ee())};ye.addEventListener("touchend",Qe),ye.addEventListener("click",Qe);for(let G of["pointerdown","touchstart"])ye.addEventListener(G,xe=>xe.stopPropagation(),{passive:!0});$.classList.add("is-locked"),$.append(ye)}return rt($,R.id),$}let De=0;function tt(R){let Q=performance.now();if(Q-De<40)return;De=Q;let Z=Td(te(),R);Ae(R),t.onFrame(R,{move:Z==="frame"}),j(R),re(),Se()}function ze(R){return R instanceof Element&&!!R.closest(".ifc-disclosure")}function rt(R,Q){let Z=null,$=0,le=()=>{$&&window.clearTimeout($),$=0},$e=(ye,Fe,Qe)=>{ze(Qe)||(le(),Z={x:ye,y:Fe,moved:0,consumed:!1},$=window.setTimeout(()=>{$=0,!(!Z||Z.consumed||Hi({dt:500,dx:Z.moved,dy:0,released:!1})!=="longpress")&&(Z.consumed=!0,Ve(Q,Z.x,Z.y))},500))},Oe=(ye,Fe)=>{if(!Z)return;let Qe=Math.hypot(ye-Z.x,Fe-Z.y);Qe>Z.moved&&(Z.moved=Qe),Z.moved>12&&le()},Me=(ye,Fe,Qe)=>{le();let G=Z;Z=null,!(!G||G.consumed||ze(Qe)||Math.max(G.moved,Math.hypot(ye-G.x,Fe-G.y))>12)&&tt(Q)};R.addEventListener("pointerdown",ye=>{ye.button!==void 0&&ye.button!==0||$e(ye.clientX,ye.clientY,ye.target)}),R.addEventListener("pointermove",ye=>Oe(ye.clientX,ye.clientY)),R.addEventListener("pointerup",ye=>{ye.pointerType!=="touch"&&Me(ye.clientX,ye.clientY,ye.target)}),R.addEventListener("pointercancel",()=>le()),R.addEventListener("touchend",ye=>{let Fe=ye.changedTouches[0];Fe&&Me(Fe.clientX,Fe.clientY,ye.target)},{passive:!0})}function j(R){C=R,U&&window.clearTimeout(U),U=window.setTimeout(()=>{C===R&&(C=null),v||Se()},1600),v||Se()}function be(R){let Z=he().findIndex(le=>le.id===R);if(Z<0)return;let $=ge(Ee().list)+Z*44;e.scrollTop=Math.max(0,$-ae()),Se()}let Te=!1;function Ve(R,Q,Z){_.replaceChildren(),_.hidden=!1,Te=!1,N("ui.info",()=>ce(R,{fromMenu:!0}));let $=t.visibility.isHidden(R);if(N($?"ui.unhideThis":"ui.hideThis",()=>{$?t.visibility.unhide(R):t.visibility.hide(R),pt()}),N("ui.hideOthers",()=>{t.visibility.hideOthers(R),pt()}),N("ui.unhideOthers",()=>{t.visibility.unhideOthers(R),pt()}),t.locks&&(t.locks.isLockedSelf(R)||!t.locks.isLocked(R))){let le=t.locks.isLockedSelf(R);N(le?"ui.unlock":"ui.lock",()=>{t.locks?.toggle(R),K(),ee()})}Ye(_,Q,Z)}function pt(){t.onVisibility(),K(),ee()}function N(R,Q){let Z=document.createElement("button");Z.type="button",Z.className="ifc-menu-btn",Z.textContent=t.t(R);let $=!1,le=$e=>{$e.preventDefault(),$e.stopPropagation(),!$&&($=!0,Q())};Z.addEventListener("touchend",le),Z.addEventListener("click",le),_.append(Z)}function K(){_.hidden=!0,_.replaceChildren()}function q(){let R=!!v||H;v=null,B=[],H=!1,O="",S.replaceChildren(),R&&t.onLeaveInfo?.()}function de(){if(B.length){v=B.pop(),oe(v,{switchTab:!0,openInfo:!1,animate:!0});let R=t.index.elements[v];t.onInspectElement?.(R||null),ee();return}q(),ee(),requestAnimationFrame(()=>{let R=te();R&&be(R)})}function ce(R,Q={}){t.index.elements[R]&&(K(),H=!1,O="",Q.push&&v&&v!==R?B.push(v):Q.fromMenu&&(B=[]),v=R,oe(R,{switchTab:!0,openInfo:!1,animate:!0}),t.openSheet(),X(),t.onInspectElement?.(t.index.elements[R]),ee())}function oe(R,Q={}){if(!t.index.elements[R])return;let Z=zi(t.index,R),$=Z?"groups":"spatial";if(Q.switchTab!==!1&&z!==$&&pe($,{animate:Q.animate!==!1,keepScroll:!0}),Z){for(let le of gd(t.index,R))L.add(le);V=R}else{for(let le of ac(t.index,R))I.add(le);P=R}if(C=R,Q.openInfo){ce(R,{push:!0});return}v||(ee(),requestAnimationFrame(()=>be(R)))}function ue(){S.replaceChildren();let R=v?t.index.elements[v]:null;if(!R){Pe(t.t("ui.noIfc"),O||"");return}let Q=document.createElement("button");Q.type="button",Q.className="ifc-info-swap";let Z=document.createElement("div");Z.className="ifc-kicker";let $=document.createElement("div");$.className="ifc-name";let le=R.name||R.id||"",$e=R.globalId||"",Oe=!1,Me=0,ye=()=>{Z.hidden=!Oe,Z.textContent=Oe?t.t("ui.globalId"):"",$.textContent=Oe?$e:le,$.className=Oe?"ifc-gid":"ifc-name",Q.setAttribute("aria-label",Oe?le:t.t("ui.globalId"))},Fe=gt=>{gt.preventDefault(),gt.stopPropagation();let Lt=performance.now();Lt-Me<80||(Me=Lt,Oe=!Oe,ye())};ye(),Q.append(Z,$),Q.addEventListener("touchend",Fe),Q.addEventListener("click",Fe);let Qe=document.createElement("div");Qe.className="ifc-info-title",Qe.append(Q),S.append(Qe),Pe(t.t("ui.type"),R.type||"");let G=Ed(t.index,R.globalId);G.storey&&Pe(t.t("ui.storey"),G.storey.name||G.storey.id),G.space&&Pe(t.t("ui.space"),G.space.name||G.space.id);let xe=Sd(R);xe.length&&It(t.t("ui.dimensions"),xe);let Wt=vd(R);Wt.length&&It(t.t("ui.note"),Wt);let Ke=t.liveLines?.(R)||[];if(Ke.length&&It(t.t("home.live"),Ke),R.type==="IfcSwitchingDevice"&&t.switchPanel){let gt=document.createElement("div");gt.className="bp-switch-host",S.append(gt),t.switchPanel(gt,R)}en(R)?(wt(t.t("ui.parentGroups"),R.parentGroupIds||R.groups||[]),wt(t.t("ui.childGroups"),R.childGroupIds||Vi(t.index,R.globalId)),wt(t.t("ui.childElements"),R.memberIds||[])):wt(t.t("ui.groups"),R.groups||[]);let pn=t.actionsFor?.(R)||[];_e(pn),_e(ne(R.globalId))}function ne(R){if(!R||!t.index.elements[R])return[];let Q=t.visibility.isHidden(R);return[{id:"frame",labelKey:"ui.frame",run:()=>t.onFrame(R,{move:!0})},{id:"hide",labelKey:Q?"ui.unhideThis":"ui.hideThis",run:()=>{Q?t.visibility.unhide(R):t.visibility.hide(R)}},{id:"hideOthers",labelKey:"ui.hideOthers",run:()=>t.visibility.hideOthers(R)},{id:"unhideOthers",labelKey:"ui.unhideOthers",run:()=>t.visibility.unhideOthers(R)}]}function _e(R){if(!R.length)return;let Q=document.createElement("div");Q.className="ifc-actions";for(let Z of R){let $=document.createElement("button");if($.type="button",$.className="ifc-action",$.textContent=Z.label||t.t(Z.labelKey),Z.holdable&&Z.onHoldStart&&Z.onHoldEnd){let le=!1,$e=Me=>{Me.preventDefault(),Me.stopPropagation(),!le&&(le=!0,Z.onHoldStart())},Oe=Me=>{Me.preventDefault(),Me.stopPropagation(),le&&(le=!1,Z.onHoldEnd(),t.onVisibility(),ee())};$.addEventListener("pointerdown",$e),$.addEventListener("pointerup",Oe),$.addEventListener("pointercancel",Oe),$.addEventListener("pointerleave",Oe)}else $.addEventListener("click",le=>{le.preventDefault(),le.stopPropagation(),Z.run(),t.onVisibility(),ee()});Q.append($)}S.append(Q)}function Pe(R,Q){let Z=document.createElement("div");Z.className="ifc-line";let $=document.createElement("div");$.className="ifc-kicker",$.textContent=R;let le=document.createElement("div");le.className="ifc-value",le.textContent=Q,Z.append($,le),S.append(Z)}function It(R,Q){let Z=document.createElement("div");Z.className="ifc-line";let $=document.createElement("div");$.className="ifc-kicker",$.textContent=R;let le=document.createElement("div");le.className="ifc-note",le.textContent=Q.join(`
`),Z.append($,le),S.append(Z)}function wt(R,Q){let Z=(Q||[]).filter($e=>t.index.elements[$e]);if(!Z.length)return;let $=document.createElement("div");$.className="ifc-info-section";let le=document.createElement("div");le.className="ifc-kicker",le.textContent=R,$.append(le);for(let $e of Z){let Oe=document.createElement("button");Oe.type="button",Oe.className="ifc-info-link";let Me=document.createElement("span");Me.className="ifc-row-name",Me.textContent=ve($e);let ye=document.createElement("span");ye.className="ifc-row-meta",ye.textContent=t.index.elements[$e]?.type||"",Oe.append(Me,ye),Oe.addEventListener("click",Fe=>{Fe.preventDefault(),Fe.stopPropagation(),oe($e,{switchTab:!0,openInfo:!0,animate:!0})}),$.append(Oe)}S.append($)}function Ye(R,Q,Z){R.hidden=!1,R.style.left="0px",R.style.top="0px";let $=R.getBoundingClientRect(),le=8,$e=Math.max(le,window.innerWidth-$.width-le),Oe=Math.min(Math.max(le,Q),$e),Me=Z+8;Me+$.height>window.innerHeight-le&&(Me=Math.max(le,Z-$.height-8)),R.style.left=`${Oe}px`,R.style.top=`${Me}px`}function Et(R,Q={}){K();let Z=R?.globalId;Z&&t.index.elements[Z]?(H=!1,O="",B=[],v=Z,oe(Z,{switchTab:!0,openInfo:!1,animate:!1}),t.onFrame?.(Z,{move:!1}),t.onInspectElement?.(t.index.elements[Z])):(v=null,B=[],H=!0,O=Q.partName||"",t.onLeaveInfo?.()),t.openSheet(),X(),ee()}function it(R){t.index.elements[R]&&(q(),t.openSheet(),X(),oe(R,{switchTab:!0,openInfo:!1,animate:!1}))}e.addEventListener("scroll",()=>{!s.hidden&&!v&&!H&&Se()},{passive:!0});let qt=R=>R instanceof Node?!(!_.hidden&&_.contains(R)):!0;return document.addEventListener("pointerup",()=>{_.hidden||(Te=!0)},!0),document.addEventListener("pointerdown",R=>{let Q=R.target;!_.hidden&&Te&&qt(Q)&&K()},!0),{open:fe,refresh:ee,inspect:Et,reveal:it,isInspectorOpen:()=>!s.hidden}}var hc=.3,Cd=1.5,l0=.5,uc=new et,u0=new k,qi=new k,fc=new k,Ui=new k,Wi=new k,Fo=new k,Gi=new k,dc=new mt,Rd=new mt,ji=new mt,kd=new mt,pc=new ur,f0=new k(0,1,0),Pd=new Io;function d0(t,e,n=hc,o=Cd){let r=Number.isFinite(e)&&e>0?e:0,i=Number.isFinite(t)&&t>0?t:null;return i!=null&&i>=n?i:i!=null?Math.max(o,n):r>=n?r:Math.max(o,n)}function p0(t,e,n=hc,o=Cd){return Number.isFinite(t)&&t>.001?t:e>=n?null:Math.max(o,n)}function h0(t,e,n=hc,o=l0){return Number.isFinite(t)&&t>0?!(e>0)||e<n?!0:t<e*o:!1}function m0(t,e,n,o=1){let r=2*Math.PI*o/Math.max(1,n);return{theta:-t*r,phi:-e*r}}function g0(t,e,n,o,r){if(!o&&!r||(Wi.copy(t.position).sub(n),Wi.lengthSq()<1e-12))return!1;Fo.copy(t.up),Fo.lengthSq()<1e-12?Fo.set(0,1,0):Fo.normalize(),kd.setFromUnitVectors(Fo,f0),Ui.copy(Wi).applyQuaternion(kd),pc.setFromVector3(Ui);let i=1e-6;return r=Math.min(Math.PI-i,Math.max(i,pc.phi+r))-pc.phi,dc.setFromAxisAngle(Fo,o),Gi.set(1,0,0).applyQuaternion(t.quaternion).applyQuaternion(dc),Gi.lengthSq()<1e-12?!1:(Gi.normalize(),Rd.setFromAxisAngle(Gi,r),ji.copy(Rd).multiply(dc),Ui.copy(Wi).applyQuaternion(ji),t.position.copy(n).add(Ui),e.sub(n).applyQuaternion(ji).add(n),t.quaternion.premultiply(ji),!0)}function y0(t,e,n){return!(n>0)||(t.getWorldDirection(qi),fc.copy(t.position).addScaledVector(qi,n),fc.distanceToSquared(e)<1e-12)?!1:(e.copy(fc),!0)}function b0(t,e){let n=t.material,o=Array.isArray(n)?n:[n];for(let r of o){let i=r&&r.clippingPlanes;if(i){for(let s of i)if(s.distanceToPoint(e)<-1e-4)return!1}}return!0}function x0(t,e,n,o,r){if(!e||!n||e.isOrthographicCamera)return null;let i=t.getBoundingClientRect(),s=i.width||t.clientWidth||1,c=i.height||t.clientHeight||1;uc.x=(o-i.left)/s*2-1,uc.y=-((r-i.top)/c)*2+1,n.updateWorldMatrix(!0,!0),Pd.setFromCamera(uc,e);let l=Pd.intersectObject(n,!0);e.getWorldDirection(qi);for(let u of l){let f=u.object;if(!f.visible||fi(f))continue;let p=f.userData;if(p&&(p.isEdgeOverlay||p.isSectionCap||p.isPeeledEdgeBatch)||!b0(f,u.point))continue;let h=u.distance;if(!(h>1e-4))continue;let m=u0.copy(u.point).sub(e.position).dot(qi);if(m>1e-4)return{point:u.point.clone(),slant:h,depth:m}}return null}function w0(t){let{canvas:e,controls:n}=t,o=t.isBlocked||(()=>!1),r=new Map,i=null;function s(){return n.enabled!==!1&&!o()}function c(){let M=t.getCamera();return!!(M&&M.isPerspectiveCamera)}function l(M,_){return x0(e,t.getCamera(),t.getRoot(),M,_)}function u(M){let _=t.getCamera();!_||!c()||M==null||y0(_,n.target,M)}function f(M,_){let I=t.getCamera();if(!I||!c())return;let L=l(M,_),z=I.position.distanceTo(n.target);u(d0(L?L.slant:null,z))}function p(M,_){let I=t.getCamera();if(!I||!c())return;let L=l(M,_),z=I.position.distanceTo(n.target);u(p0(L?L.depth:null,z))}function h(){i=null,n.enableRotate=!0}function m(M){if(r.set(M.pointerId,{x:M.clientX,y:M.clientY}),!s()){h(),n.zoomToCursor=!1;return}if(!c()){h(),n.zoomToCursor=!1;return}if(r.size>=2){h(),n.zoomToCursor=!0;let V=y(M);f(V.x,V.y);return}let _=M.pointerType==="touch",I=M.button??0;if(!_&&I===2){h(),p(M.clientX,M.clientY);return}if(!_&&I===1){h(),f(M.clientX,M.clientY);return}if(!_&&I!==0)return;if(!_&&(M.shiftKey||M.ctrlKey||M.metaKey)){h(),p(M.clientX,M.clientY);return}let L=t.getCamera(),z=l(M.clientX,M.clientY),P=L?L.position.distanceTo(n.target):0;if(!z||!h0(z.slant,P)){h();return}n.enableRotate=!1,i={id:M.pointerId,x:M.clientX,y:M.clientY,lastX:M.clientX,lastY:M.clientY,point:z.point.clone(),dragging:!1},n.dispatchEvent({type:"start"})}function y(M){let _=M.clientX,I=M.clientY,L=1;for(let[z,P]of r)z!==M.pointerId&&(_+=P.x,I+=P.y,L+=1);return{x:_/L,y:I/L}}function g(M){let _=r.get(M.pointerId);if(_&&(_.x=M.clientX,_.y=M.clientY),!i||M.pointerId!==i.id||r.size!==1||!s())return;let I=t.getCamera();if(!I)return;let L=M.clientX-i.lastX,z=M.clientY-i.lastY;if(!i.dragging){if(Math.hypot(M.clientX-i.x,M.clientY-i.y)<=Ni)return;i.dragging=!0}if(!L&&!z)return;let P=m0(L,z,e.clientHeight||1,n.rotateSpeed);g0(I,n.target,i.point,P.theta,P.phi),I.lookAt(n.target),i.lastX=M.clientX,i.lastY=M.clientY}function E(M){r.delete(M.pointerId),i&&i.id===M.pointerId&&h(),r.size<2&&(n.zoomToCursor=!1),r.size===0&&(n.enableRotate=!0)}function x(M){E(M)}function T(M){if(!s()||!c()){n.zoomToCursor=!1;return}if(n.state!==-1||i&&i.dragging){n.zoomToCursor=!1;return}n.zoomToCursor=!0,f(M.clientX,M.clientY)}function S(){r.size<2&&(n.zoomToCursor=!1)}return{onPointerDown:m,onPointerMove:g,onPointerUp:E,onPointerCancel:x,onWheel:T,onWheelDone:S}}function Dd(t){let e=w0(t),n={capture:!0};return t.canvas.addEventListener("pointerdown",e.onPointerDown,n),t.canvas.addEventListener("pointermove",e.onPointerMove,n),t.canvas.addEventListener("pointerup",e.onPointerUp,n),t.canvas.addEventListener("pointercancel",e.onPointerCancel,n),t.canvas.addEventListener("wheel",e.onWheel,n),t.canvas.addEventListener("wheel",e.onWheelDone),e}function Id(t,e){let n=new Set,o=new Set,r=new Map;return t.traverse(i=>{let s=i;if(!s.isMesh)return;let l=(Array.isArray(s.material)?s.material:[s.material]).map(u=>{let f=String(u?.name||"").trim();if(!f)return u;r.has(f)||r.set(f,e(f));let p=r.get(f);return p?(n.add(f),p):(o.add(f),u)});s.material=Array.isArray(s.material)?l:l[0]}),{swapped:[...n],kept:[...o]}}function Ld(t,e){let n=null,o=0;for(let r of t){let i=_u(r.selector,e);i>o&&(n=r,o=i)}return n}function Hd(t){let e=[];for(let[n,o]of(Array.isArray(t)?t:[]).entries()){let r=o||{},i=[],s=Au(r.selector,i,`asset slot ${n}`);if(!s||!r.url){console.warn(`Realistic: asset slot ${n} ignored`,i.join("; ")||"missing url");continue}e.push({selector:s,url:String(r.url),fit:r.fit==="none"?"none":"contain"})}return e}function Od(t,e,n){let o=e[0].parent;if(!o)return null;let r=new Ze;for(let y of e)r.expandByObject(y);let i=r.getSize(new k);t.updateMatrixWorld(!0);let s=new Ze().setFromObject(t),c=s.getSize(new k),l=1;n==="contain"&&(l=Math.min(i.x/Math.max(c.x,1e-6),i.y/Math.max(c.y,1e-6),i.z/Math.max(c.z,1e-6)));let u=new je;u.name="bpAssetSlot",u.userData.bpAsset=!0,t.scale.multiplyScalar(l);let f=s.getCenter(new k).multiplyScalar(l);t.position.set(-f.x,-s.min.y*l,-f.z),u.add(t);let p=new k((r.min.x+r.max.x)/2,r.min.y,(r.min.z+r.max.z)/2);o.updateMatrixWorld(!0),u.position.copy(o.worldToLocal(p));let h=new mt,m=new k;return o.matrixWorld.decompose(new k,h,m),u.quaternion.copy(h).invert(),u.scale.set(1/m.x,1/m.y,1/m.z),u.traverse(y=>{y.isMesh&&(y.castShadow=!0,y.receiveShadow=!0,y.raycast=()=>{},y.userData.bpHitProxy=!0)}),o.add(u),u}var Nd={glazing:{color:"#dfe9ec",roughness:.05,metalness:0,transmission:.9},screen:{color:"#e6eef0",roughness:.05,metalness:0,transmission:.9},default:{color:"#d9d5ce",roughness:.8,metalness:0}},E0="floor-pu-living";function v0(){try{let t=new URLSearchParams(location.search).get("quality");if(t==="low"||t==="high")return t}catch{}try{let t=typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches,e=typeof navigator<"u"&&navigator.userAgent||"";if(t||/iPhone|iPad|iPod|Android/i.test(e))return"low"}catch{}return"high"}function M0(t){return t==="low"?{maxTexture:1024,anisotropy:4,shadowMap:1024,transmission:!1,transmissionScale:.5}:{maxTexture:2048,anisotropy:8,shadowMap:2048,transmission:!0,transmissionScale:1}}function Bd(t,e,n=!1){let o=t.geometry,r=o.getAttribute("position");if(!r)return null;o.getAttribute("normal")||o.computeVertexNormals();let i=o.getAttribute("normal"),s=new Tt().multiplyMatrices(e,t.matrixWorld),c=new ni().getNormalMatrix(s),l=new k,u=new k,f=new Float32Array(r.count*2),p=new k(1,1,1);if(n){let h=new Ze;for(let m=0;m<r.count;m++)h.expandByPoint(l.fromBufferAttribute(r,m).applyMatrix4(s));h.getSize(p)}for(let h=0;h<r.count;h++){l.fromBufferAttribute(r,h).applyMatrix4(s),u.fromBufferAttribute(i,h).applyMatrix3(c);let m=Math.abs(u.x),y=Math.abs(u.y),g=Math.abs(u.z),E,x,T,S;if(y>=m&&y>=g?(E=l.x,x=u.y>=0?-l.z:l.z,T=p.x,S=p.z):m>=g?(E=u.x>=0?-l.z:l.z,x=l.y,T=p.z,S=p.y):(E=u.z>=0?l.x:-l.x,x=l.y,T=p.x,S=p.y),n&&T>S*1.001){let M=E;E=-x,x=M}f[h*2]=E,f[h*2+1]=x}return new yt(f,2)}function T0(t,e){let n=t.image,o=n?.width||0,r=n?.height||0;if(!o||!r||Math.max(o,r)<=e)return;let i=e/Math.max(o,r),s=document.createElement("canvas");s.width=Math.max(1,Math.round(o*i)),s.height=Math.max(1,Math.round(r*i)),s.getContext("2d")?.drawImage(n,0,0,s.width,s.height),t.image=s}function S0(t){let e=new ci,n=Math.min(t.renderer.capabilities.getMaxAnisotropy?.()||1,t.budget.anisotropy),o=new Map,r=new Map,i=new Set,s=new Set,c=new Set;function l(g){o.clear();for(let E of g)o.set(E.id,E)}function u(g){if(i.has(g.id))return;i.add(g.id);let E=["color","normal","roughness","ao"];for(let x of E){let T=g.maps[x];if(!T)continue;let S=Pu(T,t.catalogueUrl);e.load(S,M=>{T0(M,t.budget.maxTexture),M.colorSpace=x==="color"?zt:Hl,M.wrapS=yn,M.wrapT=yn,M.anisotropy=n,M.repeat.set(1/g.tileSize[0],1/g.tileSize[1]),M.rotation=Cn.degToRad(g.rotationDeg||0),M.userData.bpShared=!0,M.needsUpdate=!0,r.has(g.id)||r.set(g.id,{}),r.get(g.id)[x]=M;for(let _ of c)_.userData.bpCatalogueId===g.id&&f(_,g);t.onTexture?.(g.id)},void 0,()=>{s.add(`${g.id}:${x} (${S})`),console.warn(`Realistic: texture ${S} for ${g.id} did not load; using base_color`)})}}function f(g,E){let x=r.get(E.id);if(!x)return;let T=g,S=!1;x.color&&T.map!==x.color&&(T.map=x.color,T.userData.bpLightBase==null&&T.color.set(16777215),S=!0),x.normal&&T.normalMap!==x.normal&&(T.normalMap=x.normal,T.normalScale.set(E.normalScale,E.normalScale),S=!0),x.roughness&&T.roughnessMap!==x.roughness&&(T.roughnessMap=x.roughness,T.roughness=1,S=!0),x.ao&&T.aoMap!==x.ao&&(T.aoMap=x.ao,T.aoMapIntensity=1,S=!0),S&&(T.needsUpdate=!0)}function p(g,E){let T=g.transmission>0||g.clearcoat>0||g.sheen>0||g.ior!=null?new bt:new Ot;T.color.set(g.baseColor),T.roughness=g.roughness,T.metalness=g.metalness,T instanceof bt&&(g.transmission>0&&E.transmission&&(T.transmission=g.transmission,T.thickness=g.thickness??.004),g.ior!=null&&(T.ior=g.ior),T.clearcoat=g.clearcoat,T.clearcoatRoughness=g.clearcoatRoughness,g.sheen>0&&(T.sheen=g.sheen,T.sheenRoughness=g.sheenRoughness,T.sheenColor.set(g.sheenColor||g.baseColor))),T.userData.bpCatalogueId=g.id,T.userData.bpRealistic=!0;let S=g.opacity;return g.transmission>0&&!E.transmission&&(S=Math.min(S,Math.max(.12,1-g.transmission*.85))),T.userData.presetOpacity=S,u(g),f(T,g),c.add(T),T}function h(g,E){let x=o.get(g);return x?p(x,E):null}function m(g){c.delete(g)}function y(g){let E=o.get(g.userData.bpCatalogueId);E&&f(g,E)}return{setEntries:l,create:p,bind:y,materialFor:h,release:m,entry:g=>o.get(g),failedTextures:()=>[...s]}}function A0(t){let{scene:e,renderer:n,budget:o}=t,r=new co(16774373,2);r.name="RealisticSun",r.castShadow=!0,r.shadow.mapSize.set(o.shadowMap,o.shadowMap),r.shadow.radius=3,r.shadow.blurSamples=12,r.shadow.bias=-4e-4,r.shadow.normalBias=.02,r.visible=!1;let i=new Jl(14674162,9076594,.3);i.name="RealisticSky",i.visible=!1,e.add(r,r.target,i);let s=new We(new Dn(1,1),new Ot({color:11051931,roughness:.95,metalness:0}));s.name="RealisticStageFloor",s.rotation.x=-Math.PI/2,s.receiveShadow=!0,s.visible=!1,s.raycast=()=>{},s.userData.bpHitProxy=!0,s.userData.bpStage=!0,e.add(s);let c=new Map(t.baseLights.map(h=>[h,h.intensity])),l=e.environmentIntensity??1,u=!1;function f(h){if(h.isEmpty())return;let m=h.getSize(new k),y=h.getCenter(new k),g=Math.max(m.x,m.y,m.z)*.5+.5,E=new k(-.55,1,.65).normalize();r.position.copy(y).addScaledVector(E,g*2.5),r.target.position.copy(y),r.target.updateMatrixWorld();let x=r.shadow.camera;x.left=-g,x.right=g,x.top=g,x.bottom=-g,x.near=.1,x.far=g*5,x.updateProjectionMatrix();let T=h.min.y<=0&&h.max.y>=0?0:h.min.y;s.position.set(y.x,T-.002,y.z),s.scale.set(Math.max(m.x,4)*3,Math.max(m.z,4)*3,1),n.shadowMap.needsUpdate=!0}function p(h){u=h,r.visible=h,i.visible=h,s.visible=h;for(let[m,y]of c)m.intensity=h?y*(m.isAmbientLight?0:.25):y;e.environmentIntensity=h?.5:l,n.shadowMap.enabled=h,n.shadowMap.type=vl,n.shadowMap.autoUpdate=!1,n.shadowMap.needsUpdate=!0,n.transmissionResolutionScale=o.transmissionScale}return{fit:f,setEnabled:p,markDirty(){u&&(n.shadowMap.needsUpdate=!0)},get enabled(){return u},floor:s,sun:r}}function zd(t){let e=v0(),n=M0(e),o={transmission:n.transmission},r=S0({renderer:t.renderer,budget:n,catalogueUrl:t.catalogueUrl||"",onTexture:()=>t.onChange()}),i=A0({scene:t.scene,renderer:t.renderer,budget:n,baseLights:t.baseLights}),s=null,c=[],l=[],u=[],f=new Map,p=new Set,h=Hd(t.assetSlots||[]),m=new St({visible:!1});m.userData.bpAssetHidden=!0;let y=new Map,g=new Map,E=new Set;function x(H){return y.has(H)||y.set(H,new In().loadAsync(H).then(O=>O.scene).catch(O=>(console.warn(`Realistic: asset ${H} did not load; keeping generated geometry`,O),null))),y.get(H)}function T(H){let O=r.materialFor(H,o);return O&&xr(O,null,0),O}function S(H,O,Y){if(g.has(H)){g.get(H).visible=Y.some(me=>me.visible);return}x(O.url).then(me=>{if(!me||g.has(H)||!i.enabled){if(!me)for(let fe of Y)E.delete(fe);me||t.onChange();return}let F=me.clone(!0);Id(F,T);let X=Od(F,Y,O.fit);X&&g.set(H,X),i.markDirty(),t.onChange()})}function M(){return s||(s=(t.catalogueText?Promise.resolve(t.catalogueText):t.catalogueUrl?fetch(t.catalogueUrl).then(O=>O.ok?O.text():""):Promise.resolve("")).catch(()=>"").then(async O=>{if(!O)return u.push(`no catalogue at ${t.catalogueUrl}; every surface uses its fallback colour`),[];let{parseCatalogue:Y}=await import("./chunks/catalogueYaml-GRG46MN7.js"),me=Y(O);l=me.errors,u=me.warnings;for(let F of l)console.warn(`Realistic catalogue: ${F}`);return c=me.entries,r.setEntries(c),c}),s)}function _(H){let O=f.get(H);return O||(O={part:H.userData.bpPart||"part",element:H.userData.bpElementKey||null},f.set(H,O)),O}function I(H,O,Y,me){if(p.has(H)&&H.geometry.userData.bpWorldUvAlign===me)return;let F=H.geometry,X=Y.get(F)||F.userData.bpWorldUvOwner;if(X&&X!==H&&(F=F.clone(),H.geometry=F,delete F.userData.bpWorldUv),Y.set(F,H),F.userData.bpWorldUvOwner=H,!F.userData.bpWorldUv||F.userData.bpWorldUvAlign!==me){let fe=Bd(H,O,me);if(!fe)return;"bpModelUv"in F.userData||(F.userData.bpModelUv=F.getAttribute("uv")||null),F.userData.bpWorldUv=fe,F.userData.bpWorldUvAlign=me}F.setAttribute("uv",F.userData.bpWorldUv),p.add(H)}function L(){for(let H of p){let O=H.geometry;O.userData.bpModelUv?O.setAttribute("uv",O.userData.bpModelUv):O.deleteAttribute("uv")}p.clear()}function z(H){let O=Nd[H]||Nd.default;return{id:`uncatalogued:${H}`,name:`${H} (not in catalogue)`,description:"",selectors:[],baseColor:O.color,roughness:O.roughness,metalness:O.metalness,transmission:O.transmission||0,opacity:1,ior:O.transmission?1.5:null,thickness:null,clearcoat:0,clearcoatRoughness:.1,sheen:0,sheenColor:null,sheenRoughness:.8,normalScale:1,maps:{},tileSize:[1,1],rotationDeg:0,directional:!1,status:"assumed",source:"",notes:"",pending:""}}function P(H,O,Y={}){i.enabled||i.setEnabled(!0);let me=Y.clippingPlanes??null,F=Y.edgeMode??"transparent";O.updateMatrixWorld(!0);let X=O.matrixWorld.clone().invert(),fe=new Map,pe=new Map;for(let[te,Ae]of H){let re=Ya[te]??0,ee=new Map;for(let he of Ae){let se=he;if(!se.isMesh)continue;let He=_(se),Se=h.length?Ld(h,He):null;if(Se&&He.element){E.add(se);let tt=`${He.part}__${He.element}`;pe.set(tt,{slot:Se,meshes:[...pe.get(tt)?.meshes||[],se]})}let ot=Ru(c,He),De=ot?ot.entry:z(te);ee.has(De.id)||ee.set(De.id,{entry:De,meshes:[]}),ee.get(De.id).meshes.push(se),I(se,X,fe,De.directional),se.castShadow=!0,se.receiveShadow=!0}let ge=new Set,ae=1,Ee=Y.opacityByLabel;Ee&&Ee.has(te)&&(ae=Number(Ee.get(te))||0);for(let{entry:he,meshes:se}of ee.values()){let He=r.create(he,o);xr(He,me,re);for(let Se of se){let ot=Array.isArray(Se.material)?Se.material:[Se.material];for(let De of ot)De&&ge.add(De);Se.material=He,Se.userData.opaqueRenderOrder=re,Se.renderOrder=re}un(se,ae,{edgeMode:F});for(let Se of se)E.has(Se)&&(Se.material=m)}ge.delete(m);for(let he of ge)r.release(he);Li(ge)}for(let te of g.values())te.visible=!1;for(let[te,{slot:Ae,meshes:re}]of pe)S(te,Ae,re);let ve=new Ze().setFromObject(O);i.fit(ve),U(X)}function V(){for(let H of E)for(let O of H.children)(O.userData?.isEdgeOverlay||O.userData?.isSectionCap)&&(O.visible=!1)}let C=null;function U(H){let O=i.floor,Y=r.entry(E0);if(!Y)return;let me={entry:Y};O.updateMatrixWorld(!0),O.geometry.setAttribute("uv",Bd(O,H)),C?.userData.bpCatalogueId!==me.entry.id&&(C&&(r.release(C),Li([C])),C=r.create(me.entry,o),xr(C,null,0),O.material=C)}function v(H){L();for(let O of g.values())O.visible=!1;for(let O of H.values())for(let Y of O)Y.castShadow=!1,Y.receiveShadow=!1;i.setEnabled(!1)}function B(H){let O=[];for(let me of H.values())for(let F of me)F.isMesh&&O.push(_(F));let Y=ku(c,O);return{tier:e,budget:n,entries:c.length,errors:l,warnings:u,unused:Y.unused,unresolved:[...new Set(Y.unresolved.map(me=>`${me.part}${me.element?`/${me.element}`:""}`))],ties:Y.ties.map(me=>({mesh:`${me.info.part}/${me.info.element}`,ids:me.ids})),failedTextures:r.failedTextures()}}return{load:M,apply:P,afterRefresh:V,leave:v,stage:i,registry:r,report:B,tier:e,budget:n,caps:o}}var _0=5e-5;function Ki(t){return!!(t&&t.userData&&t.userData.isSectionCap)}function mc(t){return t?Array.isArray(t)?t[0]||null:t:null}function Vd(t,e){let n;return t.isMeshPhysicalMaterial?n=new bt:t.isMeshStandardMaterial?n=new Ot:n=new St,t.color&&n.color&&n.color.copy(t.color),t.map&&"map"in n&&(n.map=t.map),typeof t.roughness=="number"&&"roughness"in n&&(n.roughness=t.roughness),typeof t.metalness=="number"&&"metalness"in n&&(n.metalness=t.metalness),typeof t.clearcoat=="number"&&"clearcoat"in n&&(n.clearcoat=t.clearcoat,n.clearcoatRoughness=t.clearcoatRoughness??.3),typeof t.envMapIntensity=="number"&&"envMapIntensity"in n&&(n.envMapIntensity=t.envMapIntensity),n.opacity=typeof t.opacity=="number"?t.opacity:1,n.transparent=!!t.transparent,n.depthWrite=t.depthWrite!==!1,n.depthTest=t.depthTest!==!1,n.side=Mt,n.forceSinglePass=!!t.forceSinglePass,n.toneMapped=t.toneMapped!==!1,n.polygonOffset=!!t.polygonOffset,n.polygonOffsetFactor=t.polygonOffsetFactor||0,n.polygonOffsetUnits=t.polygonOffsetUnits||0,n.clippingPlanes=e,n.clipIntersection=!1,Qa(n,t.userData?.layerDepthBias||0),yr(n),n.needsUpdate=!0,n}function $i(t){t.parent?.remove(t),t.geometry?.dispose?.();let e=t.material,n=Array.isArray(e)?e:[e];for(let o of n)o&&(o.map=null),o?.dispose?.()}function R0(t){let e="";for(let n of t)e+=`${n.normal.x.toFixed(5)},${n.normal.y.toFixed(5)},${n.normal.z.toFixed(5)},${n.constant.toFixed(5)};`;return e}function k0(t,e){if(!t)return null;for(let n of t.children)if(n.userData?.isSectionCap&&n.userData.capLabel===e)return n;return null}function Ud(t,e){let n=new Set;for(let o of t){let r=o.parent;if(!r||n.has(r))continue;n.add(r);let i=k0(r,e);if(i)return i}return null}function Fd(t,e,n){t.visible=!0;for(let o of t.children){if(!o.isMesh)continue;let r=mc(o.material);r&&(e.color&&r.color&&r.color.copy(e.color),r.opacity=typeof e.opacity=="number"?e.opacity:1,r.transparent=!!e.transparent,r.depthWrite=e.depthWrite!==!1,r.depthTest=e.depthTest!==!1,r.forceSinglePass=!!e.forceSinglePass,r.side=Mt,r.needsUpdate=!0,o.visible=!0,o.renderOrder=n)}}function P0(t,e,n,o){let r=e.filter(m=>m?.isMesh&&m.visible&&!Ki(m)&&m.geometry),i=Ud(e,t);if(!r.length||!n.length){i&&$i(i);return}let s=r[0],c=s.parent;if(!c)return;i&&i.parent!==c&&$i(i);let l=i&&i.parent===c?i:new je;for(let m of[...l.children])$i(m);l.parent||(l.name=`${t}__caps`,l.userData.isSectionCap=!0,l.userData.capLabel=t,c.add(l));let u=mc(s.material);if(!u)return;c.updateWorldMatrix(!0,!0);let f=new Tt().copy(c.matrixWorld).invert(),p=typeof s.userData.opaqueRenderOrder=="number"?s.userData.opaqueRenderOrder:s.renderOrder||0,h=n.map(()=>[]);for(let m of r){m.updateWorldMatrix(!0,!1);let y=Pi(n,m.matrixWorld),g=jf(m.geometry,y);for(let E=0;E<n.length;E++){let x=g[E]||[];for(let[T,S]of x)h[E].push([T.clone().applyMatrix4(m.matrixWorld),S.clone().applyMatrix4(m.matrixWorld)])}}for(let m=0;m<n.length;m++){let y=qf(h[m],n[m],p*_0);if(y.length<9)continue;for(let T=0;T<y.length;T+=3){let S=new k(y[T],y[T+1],y[T+2]).applyMatrix4(f);y[T]=S.x,y[T+1]=S.y,y[T+2]=S.z}let g=new Vt;g.setAttribute("position",new yt(y,3)),g.computeVertexNormals();let E=n.filter((T,S)=>S!==m),x=new We(g,Vd(u,E));x.name=`${t}__cap${m}`,x.userData.isSectionCap=!0,x.userData.capPlaneIndex=m,x.userData.capLabel=t,x.renderOrder=s.renderOrder,x.raycast=()=>{},l.add(x)}l.userData.bpCapSig=o,l.userData.bpCapMatUuid=u.uuid,l.visible=l.children.length>0}function Xi(t,e){let n=e||[],o=R0(n);for(let[r,i]of t){let s=(i||[]).filter(f=>f&&!Ki(f)&&!f.userData?.bpModelReplaced);if(!s.length)continue;let c=s.filter(f=>f.visible),l=Ud(s,r);if(!n.length||!c.length){l&&$i(l);continue}let u=mc(c[0].material);if(l&&l.userData.bpCapSig===o&&u&&l.userData.bpCapMatUuid===u.uuid&&l.children.length){Fd(l,u,c[0].renderOrder||0);continue}if(l&&l.userData.bpCapSig===o&&u&&l.children.length){for(let f of l.children){if(!f.isMesh)continue;let p=f.material,h=f.userData.capPlaneIndex,m=typeof h=="number"?n.filter((g,E)=>E!==h):n;f.material=Vd(u,m);let y=Array.isArray(p)?p:[p];for(let g of y)g&&(g.map=null),g?.dispose?.()}l.userData.bpCapMatUuid=u.uuid,Fd(l,u,c[0].renderOrder||0);continue}P0(r,s,n,o)}}var gc="scene";function Wd(){try{return(new URLSearchParams(location.search).get(gc)||"").trim()}catch{return""}}function yc(t){try{let e=new URL(location.href),n=t!=null?String(t).trim():"";n?e.searchParams.set(gc,n):e.searchParams.delete(gc);let o=`${e.pathname}${e.search}${e.hash}`,r=`${location.pathname}${location.search}${location.hash}`;o!==r&&history.replaceState(null,"",o)}catch{}}var dn="cables";function Gd(t){let e=Array.isArray(t)?t:[],n=!1,o=r=>r.map(i=>{if(!i||typeof i!="object")return i;let s=o(i.children||[]);return i.id==="electrical"&&!n?(n=!0,{...i,children:[...s,dn]}):{...i,children:s}});return o(e)}var bc=!0;function Sr(t,e,n){return e().then(n).catch(o=>console.error(`Viewer feature "${t}" did not load:`,o))}var C0="blueprints.visibility.";var D0=new Set([1,2]),Ar="ifc:";function wc(t){return`${C0}${String(t||"").trim()}`}function xc(t){return Array.isArray(t)?[...new Set(t.filter(e=>typeof e=="string"&&e))]:[]}function jd(t){let e=t&&typeof t=="object"?t:{},n={};if(e.opacity&&typeof e.opacity=="object")for(let[r,i]of Object.entries(e.opacity)){let s=Number(i);r&&Number.isFinite(s)&&(n[r]=Math.max(0,Math.min(1,s)))}let o={};if(e.groupSlider&&typeof e.groupSlider=="object")for(let[r,i]of Object.entries(e.groupSlider)){let s=Number(i);r&&Number.isFinite(s)&&(o[r]=Math.max(0,Math.min(1,s)))}return{v:2,opacity:n,groupSlider:o,detached:xc(e.detached),locks:Array.isArray(e.locks)?xc(e.locks):null,ifcHidden:xc(e.ifcHidden)}}function qd(t,e){if(!t||!e)return null;try{let n=t.getItem(wc(e));if(!n)return null;let o=JSON.parse(n);return!o||typeof o!="object"||!D0.has(o.v)?null:{...jd(o),fromVersion:o.v}}catch{return null}}function $d(t,e,n){if(!t||!e)return!1;try{return t.setItem(wc(e),JSON.stringify(jd(n))),!0}catch{return!1}}function Kd(t,e){if(!(!t||!e))try{t.removeItem(wc(e))}catch{}}function Zi(t){let e=[],n=o=>{for(let r of o||[])!r||r.type!=="group"||(r.locked&&e.push(r.id),n(r.children))};return n(t),e}function Yi(t,e){let n=new Set(e),o=new Map,r=(i,s)=>{for(let c of i||[]){if(!c)continue;let l=n.has(c.id);l?o.set(c.id,"self"):s&&o.set(c.id,"inherited"),c.type==="group"&&r(c.children,s||l)}};return r(t,!1),o}function Xd(t,e){let n=Yi(t,e),o=new Set,r=i=>{for(let s of i||[])s&&(s.type==="group"?r(s.children):n.has(s.id)&&o.add(s.id))};return r(t),o}function Zd(t,e,n){if(!n||!n.size)return!1;let o=new Set,r=[e];for(;r.length;){let i=r.pop();if(!i||o.has(i))continue;if(o.add(i),n.has(i))return!0;let s=t?.elements?.[i];if(s){s.parentId&&r.push(s.parentId),s.containerId&&r.push(s.containerId);for(let c of s.groups||[])r.push(c);for(let c of s.parentGroupIds||[])r.push(c)}}return!1}function Yd(t,e){try{let n=new URLSearchParams(t||"").get(e);if(n==="1")return!0;if(n==="0")return!1}catch{}return null}var I0=.8,L0=.4,Qd=.01,H0=1e-9;function Ec(t){let e=Array.isArray(t?.slide)?t.slide.map(Number):[];return e.length===3&&e.some(n=>Math.abs(n)>H0)}function vc(t){return t?t.operable===!1?!1:Array.isArray(t.panels)&&t.panels.some(Ec):!0}function O0(t,e){let n=Array.isArray(t?.panels)?t.panels:[],o=-1,r=1/0;return n.forEach((i,s)=>{if(!Array.isArray(i.min)||!Array.isArray(i.max))return;let c=!0,l=0;for(let u=0;u<3;u++){let f=Number(i.min[u])-Qd,p=Number(i.max[u])+Qd;(e[u]<f||e[u]>p)&&(c=!1);let h=(Number(i.min[u])+Number(i.max[u]))/2;l+=(e[u]-h)**2}c&&l<r&&(o=s,r=l)}),o}var Jd=new Ze,_r=new k;function N0(t){let e=t.geometry;return e&&!e.boundingBox&&e.computeBoundingBox?.(),t.updateWorldMatrix?.(!0,!1),e?.boundingBox?(Jd.copy(e.boundingBox).applyMatrix4(t.matrixWorld),Jd.getCenter(_r)):t.getWorldPosition(_r),[_r.x,_r.y,_r.z]}function ep(t=[]){let e=new Map;for(let m of Array.isArray(t)?t:[])m&&m.id&&e.set(String(m.id),m);let n=new Map;function o(m){let y=0;for(let E of m){let x=E.geometry;x&&!x.boundingBox&&x.computeBoundingBox?.(),x?.boundingBox&&(y=Math.max(y,x.boundingBox.max.x-x.boundingBox.min.x))}let g=(y||L0)*I0;return{record:null,moving:m.map(E=>({mesh:E,slideLocal:new k(g,0,0),panel:0})),fixed:new Set,panelOf:new Map(m.map(E=>[E,0]))}}function r(m,y){let g=[],E=new Set,x=new Map;for(let T of y){let S=N0(T),M=O0(m,S),_=M>=0?m.panels[M]:null;if(x.set(T,M),!_||!Ec(_)){E.add(T);continue}let I=_.slide.map(Number),L=T.parent,z=new k(I[0],I[1],I[2]);if(L){L.updateWorldMatrix(!0,!1);let P=L.worldToLocal(new k(S[0],S[1],S[2]));z=L.worldToLocal(new k(S[0]+I[0],S[1]+I[1],S[2]+I[2])).sub(P)}g.push({mesh:T,slideLocal:z,panel:M})}return{record:m,moving:g,fixed:E,panelOf:x}}function i(m,y){let g=n.get(m);if(g)return g;let E=e.get(String(m))||null,x=E?r(E,y):o(y);for(let{mesh:T}of x.moving)T.userData.bpSlideOrigin||(T.userData.bpSlideOrigin=T.position.clone());return g={...x,goal:0,anim:null,shown:0},n.set(m,g),g}function s(m){return e.get(String(m))||null}function c(m){return vc(s(m))}function l(m,y){if(!c(m))return[];let g=i(m,y),E=new Set(g.moving.map(x=>x.mesh));return y.filter(x=>E.has(x))}function u(m,y,g){let E=new Set(l(m,y));if(!E.size)return!1;if(!g)return!0;for(let x=g;x;x=x.parent)if(E.has(x))return!0;return!1}function f(m,y,g,E){if(!c(m))return!1;let x=i(m,y);if(!x.moving.length)return!1;let T=fn(x,E);return x.goal=g?1:0,x.anim={from:T,to:x.goal,t0:E},x.shown=null,!0}function p(m){let g=s(m)?.panels?.find(Ec);return g?g.slide.map(Number):null}function h(m){let y=!1;for(let g of n.values()){if(!g.anim&&g.shown===g.goal)continue;let E=fn(g,m);for(let{mesh:x,slideLocal:T}of g.moving)x.position.copy(x.userData.bpSlideOrigin).addScaledVector(T,E);g.shown=g.anim?null:g.goal,y=!0}return y}return{slide:f,step:h,slides:n,isOperable:c,operableMeshes:l,acceptsHit:u,slideOf:p,recordOf:s}}function Yb(t,e,n={}){let o,r,i,s,c,l,u,f,p,h,m,y,g,E,x,T,S,M,_,I,L,z,P,V,C,U,v,B,H,O,Y,me,F,X,fe,pe,ve,te,Ae,re,ee,ge,ae,Ee,he,se,He,Se,ot,De,tt,ze,rt,j,be,Te,Ve,pt,N,K,q,de,ce,oe,ue,ne,_e,Pe,It,wt,Ye,Et,it,qt,R,Q,Z,$,le,$e,Oe,Me,ye,Fe,Qe,G,xe,Wt,Ke,pn,gt,Lt,Sn,On,Vo,yo,Qi,Gt,Ji,Rr,kr,Pr,Uo,Nn,Mc,Cr,Dr,hn,$t,es,vt,ts,kt,ns,An,os,rs,nt,is,tn,Ht,lt,Bn,Ne,Ir,ss,Lr,Hr,bo,Wo,_n,as,cs,ht,mn,dt,ls,Je,we,Kt,ut,Go,nn,Tc,Yn,Xt,Sc,np,op,jo,Be,on,Zt,Rn,rn,zn,us,Ue,Fn,fs,Vn,Ac,Or,Nr,Qn,Jn;X=Array.isArray(n.scenes)?n.scenes:[],is=Array.isArray(n.partGroups)?n.partGroups:[],ge=Array.isArray(n.doors)?n.doors:[],Nr=Array.isArray(n.windows)?n.windows:[],$=md(n.ifc),Z=uu(Object.values($.elements||{}).map(a=>a?.id)),An=new Map,xe=()=>{},G=String(n.scene!=null?n.scene:Wd()).trim(),Su(),Gs(document),Bn=[],ut=null,Go=1842206,Wt=!0,$t=Of(),he=hf(),Ne=new Map,lt=new Map,tn=new Map,It=Array.isArray(n.cables?.routes)&&n.cables.routes.length>0,zn=null;try{zn=typeof localStorage<"u"?localStorage:null}catch{zn=null}if(Zt=String(n.modelId||"").trim(),Kt=Zt?qd(zn,Zt):null,yo=(a,d=!1,w=!1)=>{let b=Yd(typeof location<"u"?location.search:"",a);if(b!=null)return b;let A=w&&Kt?.fromVersion===1?void 0:Kt?.opacity?.[a];return A==null?d:A>.001},It){let a=yo(dn);lt.set(dn,a?1:0),tn.set(dn,1)}Gt=new Map,Qi=[];for(let a of Array.isArray(n.lazyLayers)?n.lazyLayers:[]){let d=String(a?.id||"").trim(),w=String(a?.url||"").trim();if(!d||!w||d===dn||Gt.has(d))continue;Gt.set(d,{url:w,state:"idle",promise:null});let b=yo(d,bc,!0);lt.set(d,b?1:0),tn.set(d,1),b&&Qi.push(d)}Ji=0,Ke=a=>a===dn||Gt.has(a),Vo=a=>Gt.has(a)&&bc?1:0,_e=new Map,te=new Set,Rr=new Map,ne=new Map,kr=new Map,ot=new Set,Ht=Kt?.locks?new Set(Kt.locks):null,hn=new Set,le=new Set,Dr=new Map,Y=null;function rp(){let a=window.devicePixelRatio||1,d=typeof matchMedia=="function"&&matchMedia("(pointer: coarse)").matches,w=Math.min(window.screen?.width||1e4,window.screen?.height||1e4);return Math.min(a,d&&w<=500?1.5:2)}function _c(a){let d=Number(a);jo=Number.isFinite(d)&&d>0?d:1,Jn.scale.set(1,jo,1)}function ip(){return dt||(dt=zd({renderer:Je,scene:ut,baseLights:[S,pn,tt],catalogueUrl:n.materialsUrl||null,catalogueText:n.materialsText||null,assetSlots:Array.isArray(n.fixtureAssets)?n.fixtureAssets:[],onChange:()=>{we?.traverse(a=>{if(!a.isMesh)return;let d=Array.isArray(a.material)?a.material:[a.material];for(let w of d)w?.userData?.bpOwned&&w.userData.bpCatalogueId&&dt?.registry.bind(w)}),Be=!0}}),dt)}function Rc(a){if(!a.isMesh)return;let d=lu(a);d.element&&(d.element=Z.get(d.element)||d.element),a.userData.bpPart=d.part,a.userData.bpElementKey=d.element,d.element&&(An.has(d.element)||An.set(d.element,[]),An.get(d.element).push(a));let w=d.part;if(Ne.has(w)||Ne.set(w,[]),Ne.get(w).push(a),a.material){let b=Array.isArray(a.material)?a.material:[a.material];for(let A of b)"side"in A&&(A.side=Mt)}}function sp(a){let d=a;for(;d&&!Ct(d.name||"").element;)d=d.parent;return d||a}function kc(a){let d=Gt.get(a);return d?(d.promise||(d.state="loading",d.promise=new In().loadAsync(d.url).then(w=>{if(!we)throw new Error("model not loaded");let b=w.scene;Oa(b,{isPrimitive:Na(w)}),Jn.add(b),b.updateMatrixWorld(!0);let A=[];b.traverse(D=>{Ct(D.name||"").element&&!Ct(D.parent?.name||"").element&&A.push(D)});for(let D of A){let W=Ct(D.name||"").element,J=Z.get(W)||W,ie=(An.get(J)||[]).find(Xe=>Xe.userData.bpPart!==a),Re=ie?sp(ie):we,qe=ie?ie.userData.bpDoor:null,st=qe?.kind==="drawer"?qe.pivot:null,Ie=st?st.position.clone():null;st&&(st.position.set(0,0,0),st.updateMatrixWorld(!0)),Re.attach(D),st&&Ie&&(st.position.copy(Ie),st.updateMatrixWorld(!0)),D.traverse(Xe=>{qe&&(Xe.userData.bpDoor=qe),Rc(Xe)})}Jn.remove(b),Ne.has(a)||Ne.set(a,[]),d.state="loaded",Ji+=1,Ao(),Vr(),Bt(),Ue?.markColliderStale(),dt?.stage.markDirty(),Be=!0}).catch(w=>{d.state="failed",d.promise=null,console.warn(`Layer ${a} did not load:`,w)})),d.promise):Promise.resolve()}function ap(a){let d=Ct(a.name||"").element;if(!d)return!1;let w=Z.get(d)||d,b=Nr.find(A=>String(A?.id??"")===w);return!!b&&vc(b)}function Bt(){we&&(z.setFromObject(we),z.getSize(nn),z.getCenter(O))}function Un(){let a=Math.max(1,t.clientWidth),d=Math.max(1,t.clientHeight);return a/d}function xo(a,d){let w=a*Math.PI/180;return 2*Math.atan(Math.tan(w/2)/Math.max(d,1e-6))}function Br(){let a=Un();_n.aspect=a,_n.fov=xo(Pe,a)*180/Math.PI,_n.updateProjectionMatrix()}function Pc(a,d){let w=Un(),b=Math.max(a,1e-6)*Math.tan(d/2),A=b*w;nt.left=-A,nt.right=A,nt.top=b,nt.bottom=-b,nt.updateProjectionMatrix()}function cp(){let a=Un(),w=Math.max(nt.top,1e-6)*a;nt.left=-w,nt.right=w,nt.updateProjectionMatrix()}function Cc(a,d){let w=Un(),b=Math.max(a,1e-6),D=Math.max(d,1e-6),W=D*w;W<b&&(W=b,D=W/Math.max(w,1e-6)),on=1,nt.left=-W,nt.right=W,nt.top=D,nt.bottom=-D,nt.updateProjectionMatrix(),qo()}function Dc(a){let d=Math.max(a,1e-4),w=g.copy(v.position).sub(F.target);w.lengthSq()<1e-12?w.set(0,0,1):w.normalize(),v.position.copy(F.target).addScaledVector(w,d)}function ds(a){a!==v&&(a.position.copy(v.position),a.quaternion.copy(v.quaternion),a.up.copy(v.up),a.near=v.near,a.far=v.far,v=a,F.object=v,F.update())}function lp(){let a=Math.abs(N)>.05||Math.abs(q)>.05||Math.abs(oe-1)>.001?oe:1;return on*a}function qo(){v.zoom=lp(),v.updateProjectionMatrix()}function up(){if(Xt||Yn||!v.isOrthographicCamera)return;let a=Math.abs(N)>.05||Math.abs(q)>.05||Math.abs(oe-1)>.001?oe:1;on=Math.max(v.zoom/Math.max(a,1e-6),1e-6)}function ps(){if(ht==="ortho")return;Sn=Pe;let a=v.position.distanceTo(F.target),d=xo(Pe,Un());Pc(a,d),on=1,gn(()=>{Xt=!0,ds(nt),ht="ortho",qo(),Xt=!1}),eo()}function $o(a){if(ht!=="ortho")return;let d=hs(a??Sn),w=Math.max(nt.top,1e-6)/Math.max(on,1e-6),b=xo(d,Un()),A=w/Math.max(Math.tan(b/2),1e-8);Pe=d,Sn=d,on=1,gn(()=>{Xt=!0,ds(_n),ht="perspective",Br(),Dc(A),qo(),sn(),F.update(),Xt=!1}),eo()}function zr(a,d={}){let w=hs(a);if(ht==="ortho"){$o(w);return}let b=Un(),A=xo(Pe,b),D=xo(w,b),W=v.position.distanceTo(F.target);Pe=w,Sn=w,gn(()=>{if(Br(),d.reframe!==!1){let J=Math.tan(A/2)/Math.max(Math.tan(D/2),1e-8);Dc(W*J),sn(),F.update()}qo()}),eo()}function Ic(){ht==="ortho"?$o(Sn):ps()}function hs(a){return Math.min(i,Math.max(s,a))}function Lc(){return ht==="ortho"?l:Pe}function fp(a){return a>i?"ISO":`${Math.round(a)}\xB0`}function eo(){rt&&(rt.value=Lc()),j&&(j.textContent=ht==="ortho"?"ISO":`${Math.round(Pe)}\xB0`),rt?.refresh()}function Hc(a){if(a>i){ht!=="ortho"?ps():eo();return}let d=hs(a);ht==="ortho"?$o(d):zr(d,{reframe:!0})}function Oc(){let a=document.getElementById("fov");if(!a)return;a.replaceChildren();let d=document.createElement("div");d.className="fov-row";let w=document.createElement("span");w.className="fov-label",w.textContent=Ce("ui.fov"),j=document.createElement("span"),j.className="fov-value",j.textContent=`${Math.round(Pe)}\xB0`,rt=Er({min:s,max:l,step:1,value:Lc(),ariaLabel:"Field of view",formatAriaValue:fp,onInput:W=>Hc(W),onChange:W=>Hc(W),onTap:()=>Ic()}),rt.el.classList.add("fov-range");let b=document.createElement("div");b.className="fov-detent",b.setAttribute("aria-hidden","true");let A=(i-s)/(l-s);b.style.left=`${A*100}%`,rt.el.querySelector(".coop-range-track")?.append(b),d.append(w,rt.el,j),a.append(d),eo()}function ms(){let a=document.getElementById("walk-height");if(!a)return;a.replaceChildren();let d=document.createElement("div");d.className="fov-row";let w=document.createElement("span");w.className="fov-label",w.textContent=Ce("ui.personHeight");let b=document.createElement("span");b.className="fov-value";let A=Ue?Ue.heightCm:qs(Number.NaN);b.textContent=`${A} cm`;let D=J=>{let ie=Ue?Ue.setHeight(J):qs(J);Vn&&Vn.value!==ie&&(Vn.value=ie),b.textContent=`${ie} cm`};Vn=Er({min:mi,max:js,step:1,value:A,ariaLabel:Ce("ui.personHeight"),formatAriaValue:J=>`${Math.round(J)} cm`,onInput:D,onChange:D}),Vn.el.classList.add("fov-range");let W=Vn.el.querySelector(".coop-range-track");for(let J of Cu){let ie=document.createElement("div");ie.className="fov-detent",ie.setAttribute("aria-hidden","true"),ie.style.left=`${(J-mi)/(js-mi)*100}%`,W?.append(ie)}d.append(w,Vn.el,b),a.append(d)}function sn(){let a=Math.max(nn.x,nn.y,nn.z,.01),d=v.position.distanceTo(F.target),w=Math.round(Math.min(Math.max(d/200,a/5e3,.001),d/10)*1e4)/1e4,b=Math.round(Math.max(d+a*4,a*8,10)*1e4)/1e4;v.near===w&&v.far===b||(v.near=w,v.far=b,v.updateProjectionMatrix())}function gn(a){Yn=!0;try{a()}finally{requestAnimationFrame(()=>{Yn=!1})}}function gs(){we&&(gn(()=>{Bt(),F.target.copy(O);let d=Math.max(nn.x,nn.y,nn.z,1)*1.85;v.position.set(O.x+d*.75,O.y+d*.55,O.z+d*.75),sn(),F.update()}),Wr(),wo())}function Nc(a){if(we){if(Ue?.active&&Ue.exit({keepCamera:!0}),T=null,M.clear(),_c(1),xp(),Mo(),To(),_n.up.set(0,1,0),nt.up.set(0,1,0),v.up.set(0,1,0),a==="iso"){gs();return}gn(()=>{Bt();let d=Math.max(nn.x,nn.y,nn.z,1),w=d*1.85,b=O;a==="front"?v.position.set(b.x,b.y,b.z+w):a==="top"?v.position.set(b.x,b.y+w,b.z+d*.01):a==="side"&&v.position.set(b.x-w,b.y,b.z),F.target.copy(b),sn(),F.update()}),Wr(),wo()}}function dp(){return Bt(),{min:[z.min.x,z.min.y,z.min.z],max:[z.max.x,z.max.y,z.max.z]}}function Bc(){return{v:1,mode:Ue?.active?"walk":"orbit",position:[v.position.x,v.position.y,v.position.z],target:[F.target.x,F.target.y,F.target.z],heightCm:Ue?.heightCm}}function Ko(){C&&clearTimeout(C),C=0,!(!Zt||V||!H||!we)&&rf(zn,Zt,Bc())}function wo(){!Zt||V||!H||(C&&clearTimeout(C),C=setTimeout(Ko,300))}function pp(){if(!Zt||!we)return;let a=of(zn,Zt,dp());if(a){V=!0;try{if(gn(()=>{v.position.set(a.position[0],a.position[1],a.position[2]),F.target.set(a.target[0],a.target[1],a.target[2]),v.lookAt(F.target),sn(),F.update()}),a.mode==="walk"&&!Ue)Wo=a;else if(a.mode==="walk"&&Ue){a.heightCm!=null&&Ue.setHeight(a.heightCm);let d=$s(Ue.heightCm),w=[a.position[0],a.position[1]-d,a.position[2]],b=Ks(v);Ue.enter({pose:{feet:w,yaw:b.yaw,pitch:b.pitch},lock:!1})}}finally{V=!1}}}function hp(a){let d=Math.min(1,Math.max(0,a));return d<.5?4*d*d*d:1-(-2*d+2)**3/2}function mp(a){let d=a.getSize(y),w=Math.max(d.x,d.y,d.z,.2),b=a.getCenter(new k),A=v.position.clone().sub(F.target);A.lengthSq()<1e-8?A.set(.75,.55,.75):A.normalize();let D;if(v.isOrthographicCamera)D=Math.max(v.position.distanceTo(F.target),w*1.4);else{let W=(v.fov||45)*Math.PI/180;D=Math.max(w*.62/Math.max(Math.tan(W/2),.001),w*1.25)}return{center:b,position:b.clone().addScaledVector(A,D),span:w}}function zc(a){P={t0:performance.now(),fromPos:v.position.clone(),toPos:a.position,fromTarget:F.target.clone(),toTarget:a.center,span:a.span},Be=!0}function gp(a){if(!P)return;let d=Math.min(1,(a-P.t0)/o),w=hp(d);v.position.lerpVectors(P.fromPos,P.toPos,w),F.target.lerpVectors(P.fromTarget,P.toTarget,w),v.isOrthographicCamera&&Cc(P.span*.62,P.span*.62),Yn=!0,F.update(),Bt(),sn(),Be=!0,d>=1&&(P=null,requestAnimationFrame(()=>{Yn=!1}),wo())}function Xo(a){if(!we||!a)return;Ue?.active&&Ue.exit({keepCamera:!0}),T=a,_c(a.verticalExaggeration);let d=jo;if(a.opacityDefault!=null||a.opacity&&typeof a.opacity=="object"){let D=a.opacityDefault!=null?Number(a.opacityDefault):1,W=a.opacity&&typeof a.opacity=="object"?a.opacity:{},J=Df(W,Bn);for(let ie of Ne.keys()){if(Gt.has(ie))continue;let Re=Object.prototype.hasOwnProperty.call(J,ie)?J[ie]:D;Zo(ie,Re,{skipUi:!0,skipClip:!0})}Bt(),Yo()}if(Object.prototype.hasOwnProperty.call(a,"cuts")){let D=Array.isArray(a.cuts)?a.cuts:[];pe.length=0;for(let W of D){let J=W?.normal;if(!Array.isArray(J)||J.length<3)continue;let ie=new k(Number(J[0])||0,Number(J[1])||0,Number(J[2])||0);if(ie.lengthSq()<1e-12)continue;ie.normalize();let Re=null,qe=Math.min(1,Math.max(0,Number(W.t)||0));if(Array.isArray(W.anchor)&&W.anchor.length>=3){Re=Ia(W.anchor),Re.y*=d;let{near:st,far:Ie}=il(ie),Xe=Re.dot(ie);qe=Math.min(1,Math.max(0,(Xe-st)/Math.max(Ie-st,1e-6)))}pe.push({id:os++,normal:ie,t:qe,anchor:Re,locked:!0,label:ol(ie)})}B=!1,er(),vo(),no(),Y?.refreshPartialHeight()}a.projection==="ortho"?ht!=="ortho"?ps():eo():a.hFovDeg!=null&&Number.isFinite(Number(a.hFovDeg))&&zr(Number(a.hFovDeg),{reframe:!1});let b=a.camera;b&&Array.isArray(b.target)&&Array.isArray(b.position)&&gn(()=>{Xt=!0;let D=new k(0,1,0);Array.isArray(b.up)&&b.up.length>=3&&(D.set(Number(b.up[0])||0,Number(b.up[1])||0,Number(b.up[2])||0),D.lengthSq()<1e-12?D.set(0,1,0):D.normalize()),_n.up.copy(D),nt.up.copy(D),v.up.copy(D),F.target.set(Number(b.target[0])||0,(Number(b.target[1])||0)*d,Number(b.target[2])||0),v.position.set(Number(b.position[0])||0,(Number(b.position[1])||0)*d,Number(b.position[2])||0),v.lookAt(F.target),ht==="ortho"&&Array.isArray(b.orthoFit)&&b.orthoFit.length>=2&&Cc(Number(b.orthoFit[0])||.1,(Number(b.orthoFit[1])||.1)*d),Bt(),sn(),F.update(),Xt=!1}),Wr(),wo();let A=a.edges;(A==="none"||A==="transparent"||A==="opaque")&&(he=A,to()),M.setSpec(a),Mo(),To()}function yp(a){let d=String(a||"").trim();if(!d)return null;for(let w of X)if(String(w?.id||"").trim()===d)return w;return null}function ys(){let a=x;a&&a.startsWith("scene:")?yc(a.slice(6)):yc(null)}function Fc(){return document.querySelectorAll("#cams button, #scenes button")}function Vc(){x!=null&&(x=null,Fc().forEach(a=>{a.classList.remove("is-active")}),ys())}function bp(){let a=document.getElementById("scenes");if(!a){let d=document.getElementById("cams");a=document.createElement("div"),a.id="scenes",a.className="scene-list",d?.insertAdjacentElement("afterend",a)}return a}function Uc(){let a=document.getElementById("cams");if(!a)return;a.replaceChildren();let d=bp();d.replaceChildren();function w(b,A,D,W){let J=document.createElement("button");J.type="button",J.dataset.preset=A,J.textContent=D,A===x&&J.classList.add("is-active"),J.addEventListener("click",()=>{x=A,Fc().forEach(ie=>{ie.classList.toggle("is-active",ie.dataset.preset===A)}),W(),ys()}),b.append(J)}for(let[b,A]of[["iso","ui.iso"],["front","ui.front"],["side","ui.side"],["top","ui.top"]])w(a,b,Ce(A),()=>Nc(b));for(let b of X){let A=String(b?.id||"").trim();if(!A)continue;let D=Ce(`scene.${A}`);w(d,`scene:${A}`,D,()=>Xo(b))}d.hidden=d.childElementCount===0}function xp(){for(let a of Ne.keys())Gt.has(a)||hn.has(a)||(lt.set(a,1),tn.set(a,1),un(Ne.get(a)||[],1,{edgeMode:he}));Eo(),Bt(),Yo()}function Zo(a,d,w={}){if(!w.force&&hn.has(a))return;let b=Math.max(0,Math.min(1,Number(d)||0));lt.set(a,b),b>0&&tn.set(a,b),w.detach&&te.add(a),b>0&&Gt.get(a)?.state==="idle"&&kc(a),un(Ne.get(a)||[],b,{edgeMode:he}),Eo(),!w.skipClip&&(Bt(),w.skipUi||Yo())}function wp(a,d,w){let b=Math.max(0,Math.min(1,Number(d)||0));w&&_e.set(w,b);for(let A of a)te.has(A)||hn.has(A)||(lt.set(A,b),b>0&&tn.set(A,b),un(Ne.get(A)||[],b,{edgeMode:he}));Eo(),Bt(),Yo()}function Ep(a,d,w){if(hn.has(a))return;te.delete(a);let b=w.filter(D=>!te.has(D)),A=Fr(d,b);lt.set(a,A),A>0&&tn.set(a,A),un(Ne.get(a)||[],A,{edgeMode:he}),Eo(),Bt(),Yo()}function vp(a){if(!a.length)return 1;let d=lt.get(a[0])??1;for(let w=1;w<a.length;w++){let b=lt.get(a[w])??1;if(Math.abs(b-d)>1e-4)return NaN}return d}function Fr(a,d){let w=d.filter(A=>!te.has(A)),b=vp(w.length?w:d);return Number.isNaN(b)?_e.get(a)??1:b}function Yo(){for(let[a,d]of Rr)d.value=(lt.get(a)??1)*100;for(let[a,d]of ne){let w=(d.el.dataset.leaves||"").split(",").map(b=>b.trim()).filter(Boolean);d.value=Fr(a,w)*100}for(let[a,d]of kr){let w=te.has(a);d.hidden=!w,d.setAttribute("aria-hidden",w?"false":"true")}}function Wc(){let a=new et;return Je.getDrawingBufferSize(a),{x:a.x,y:a.y}}function to(){if(Ne.size){if(he===po){xf(we);return}vf(Ne,!0,{clippingPlanes:kn(),resolution:Wc(),edgeMode:he})}}function Vr(){if(!Ne.size)return;let a=++es;if($t===mo){let d=ip();d.load().then(()=>{a!==es||$t!==mo||!we||(d.apply(Ne,we,{clippingPlanes:kn(),opacityByLabel:lt,edgeMode:he}),Gc())});return}dt?.stage.enabled&&dt.leave(Ne),Lf(Ne,$t,{isDark:Wt,clippingPlanes:kn(),opacityByLabel:lt,edgeMode:he}),Gc()}function Gc(){$t===mo?(Je.toneMapping=Jr,Je.toneMappingExposure=1):$t===br?(Je.toneMapping=Jr,Je.toneMappingExposure=1.05):(Je.toneMapping=Al,Je.toneMappingExposure=1),ze.sync($t,kn()),to(),Xi(Ne,kn()),$t===mo&&dt?.afterRefresh(),Vp(),Be=!0}function jc(){let a=document.getElementById("mats");if(a){a.replaceChildren();for(let[d,w]of[[Di,"ui.solid"],[br,"ui.shaded"],[mo,"ui.realistic"]]){let b=document.createElement("button");b.type="button",b.dataset.mode=d,b.textContent=Ce(w),d===$t&&b.classList.add("is-active"),b.addEventListener("click",()=>{$t=d,Nf(d),a.querySelectorAll("button").forEach(A=>{A.classList.toggle("is-active",A.dataset.mode===d)}),Vr()}),a.append(b)}}}function qc(){let a=document.getElementById("edges");if(a){a.replaceChildren();for(let[d,w]of[[po,"ui.edgesNone"],[ho,"ui.edgesTransparent"],[gr,"ui.edgesOpaque"]]){let b=document.createElement("button");b.type="button",b.dataset.edgeMode=d,b.textContent=Ce(w),d===he&&b.classList.add("is-active"),b.addEventListener("click",()=>{he=d,Ua(d),a.querySelectorAll("button").forEach(A=>{A.classList.toggle("is-active",A.dataset.edgeMode===d)}),to(),nl()}),a.append(b)}}}function $c(a,d,w,b){let A=document.createElement("div");A.className="part-opacity-wrap";let D,W=()=>{if(D.value/100>0)b(0);else{let ie=w();b(ie>0?ie:1)}};return D=Er({min:0,max:100,step:1,value:Math.round(d),ariaLabel:a,formatAriaValue:J=>`${Math.round(J)}%`,thumbScrubOnly:!0,onInput:J=>b(J/100),onChange:J=>b(J/100),onTap:W}),D.el.classList.add("part-opacity"),A.append(D.el),{wrap:A,range:D}}function Kc(){let a=document.getElementById("parts");if(!a)return;a.style.removeProperty("--part-name-col");let d=0;for(let w of a.querySelectorAll(".part-name")){if(w.closest(".part-children")?.hidden)continue;let A=w.style.width;w.style.width="max-content",d=Math.max(d,Math.ceil(w.getBoundingClientRect().width)),w.style.width=A}d>0&&a.style.setProperty("--part-name-col",`${d}px`)}function Xc(a,d,w,b=null){if(a.type==="leaf"){let Le=document.createElement("div");Le.className="part-row part-leaf",Le.style.setProperty("--part-depth",String(w)),Le.dataset.leaf=a.id;let Kr=document.createElement("span");Kr.className="part-disclosure-spacer",Kr.setAttribute("aria-hidden","true");let Xr=document.createElement("span");Xr.className="part-name",Xr.textContent=a.label;let{wrap:xl,range:wl}=$c(`${a.label} opacity`,(lt.get(a.id)??1)*100,()=>tn.get(a.id)??1,Zr=>{hn.has(a.id)||Zo(a.id,Zr,{detach:!!b})});wl.el.dataset.leaf=a.id,Rr.set(a.id,wl);let an=null;if(b){an=document.createElement("button"),an.type="button",an.className="part-sync",an.textContent=Ce("ui.sync"),an.setAttribute("aria-label",`${Ce("ui.sync")} ${a.label}`);let Zr=te.has(a.id);an.hidden=!Zr,an.setAttribute("aria-hidden",Zr?"false":"true"),an.addEventListener("click",uh=>{uh.stopPropagation(),Ep(a.id,b.groupId,b.leafIds)}),kr.set(a.id,an)}let El=Zc(a.id,a.label,Le);an?Le.append(Kr,Xr,xl,an,El):Le.append(Kr,Xr,xl,El),d.append(Le);return}let A=Ii(a).filter(Le=>!Ke(Le)),D=document.createElement("div");D.className="part-group",D.dataset.group=a.id;let W=document.createElement("div");W.className="part-row part-group-row",W.style.setProperty("--part-depth",String(w)),W.setAttribute("role","button"),W.tabIndex=0;let J=document.createElement("button");J.type="button",J.className="part-disclosure",J.setAttribute("aria-label",`Expand ${a.label}`),J.setAttribute("aria-expanded","false");let ie=document.createElement("span");ie.className="part-name",ie.textContent=a.label;let Re=Fr(a.id,A)||1;Re<=0&&(Re=1);let{wrap:qe,range:st}=$c(`${a.label} opacity`,Fr(a.id,A)*100,()=>Re,Le=>{Yi(Bn,Ht||[]).has(a.id)||(Le>0&&(Re=Le),wp(A,Le,a.id))});st.el.dataset.group=a.id,st.el.dataset.leaves=A.join(","),ne.set(a.id,st),qe.addEventListener("click",Le=>Le.stopPropagation()),qe.addEventListener("pointerdown",Le=>Le.stopPropagation());let Ie=document.createElement("div");Ie.className="part-children",Ie.hidden=!0;function Xe(Le){Le?ot.add(a.id):ot.delete(a.id),Ie.hidden=!Le,D.classList.toggle("is-expanded",Le),J.setAttribute("aria-expanded",Le?"true":"false"),J.setAttribute("aria-label",Le?`Collapse ${a.label}`:`Expand ${a.label}`),requestAnimationFrame(()=>Kc())}function Rs(){Xe(!ot.has(a.id))}J.addEventListener("click",Le=>{Le.stopPropagation(),Rs()}),W.addEventListener("click",Le=>{qe.contains(Le.target)||Rs()}),W.addEventListener("keydown",Le=>{(Le.key==="Enter"||Le.key===" ")&&(Le.preventDefault(),Rs())});let ch=Zc(a.id,a.label,W);W.append(J,ie,qe,ch),D.append(W,Ie),d.append(D);let lh={groupId:a.id,leafIds:A};for(let Le of a.children)Xc(Le,Ie,w+1,Ke(Le.id)?null:lh);Xe(ot.has(a.id))}function bs(){let a=document.getElementById("parts");if(!a)return;a.replaceChildren(),Rr.clear(),ne.clear(),kr.clear();for(let D of Ne.keys())lt.has(D)||(lt.set(D,1),un(Ne.get(D)||[],1,{edgeMode:he})),tn.has(D)||tn.set(D,1);let d=[...Gt.keys()].filter(D=>!Ne.has(D)),w=It?Ja([...Ne.keys(),...d,dn],Gd(is),Ce):Ja([...Ne.keys(),...d],is,Ce);Bn=w,Ht||(Ht=new Set(Zi(w))),xs(),Dr.clear();for(let D of w)Xc(D,a,0,null);let b=document.createElement("div");b.className="parts-footer";let A=document.createElement("button");A.type="button",A.id="parts-reset",A.className="parts-reset",A.textContent=Ce("ui.resetVisibility"),A.addEventListener("click",()=>el()),b.append(A),a.append(b),Yc(),requestAnimationFrame(()=>Kc())}function Zc(a,d,w){let b=document.createElement("button");return b.type="button",b.className="part-lock",b.dataset.lock=a,b.addEventListener("click",A=>{A.stopPropagation(),!b.disabled&&ws(a)}),b.addEventListener("pointerdown",A=>A.stopPropagation()),Dr.set(a,{row:w,btn:b,label:d}),b}function xs(){let a=Ht||new Set;hn=Xd(Bn,a),le=new Set([...a].filter(d=>d.startsWith(Ar)).map(d=>d.slice(Ar.length)))}function Yc(){let a=Yi(Bn,Ht||[]);for(let[d,{row:w,btn:b,label:A}]of Dr){let D=a.get(d)||null;w.classList.toggle("is-locked",!!D),w.classList.toggle("is-lock-inherited",D==="inherited"),b.classList.toggle("is-on",D==="self"),b.classList.toggle("is-inherited",D==="inherited"),b.disabled=D==="inherited",b.setAttribute("aria-pressed",D?"true":"false");let W=D==="inherited"?Ce("ui.lockedByGroup"):D?Ce("ui.unlock"):Ce("ui.lock");b.setAttribute("aria-label",`${W} ${A}`),b.title=W,b.innerHTML=D?h:m}}function ws(a){Ht||(Ht=new Set(Zi(Bn))),Ht.has(a)?Ht.delete(a):Ht.add(a),xs(),Yc(),Ao(),ye?.refresh(),Eo()}function Mp(a){if(!a||!hn.size)return!1;for(let d of An.get(a)||[])if(hn.has(d.userData.bpPart))return!0;return!1}function Ur(a){if(Zd($,a,le))return!0;let d=$.elements?.[a];return!!(d?.id&&Mp(d.id))}function Qc(){let a={};for(let[b,A]of lt)a[b]=Number(Number(A).toFixed(3));let d={};for(let[b,A]of _e)d[b]=Number(Number(A).toFixed(3));return{v:2,opacity:a,groupSlider:d,detached:[...te],locks:Ht?[...Ht]:null,ifcHidden:Qe?Qe.hiddenIds():[]}}function Jc(){rn&&clearTimeout(rn),rn=0,!(!Zt||Rn||!we)&&$d(zn,Zt,Qc())}function Eo(){!Zt||Rn||(rn&&clearTimeout(rn),rn=setTimeout(Jc,300))}function Tp(){if(Kt){Rn=!0;try{for(let a of Ne.keys()){if(Ke(a))continue;let d=Kt.opacity[a];d!=null&&Zo(a,d,{force:!0,skipUi:!0,skipClip:!0})}for(let a of Kt.detached)te.add(a);for(let[a,d]of Object.entries(Kt.groupSlider))_e.set(a,d)}finally{Rn=!1}}}function Sp(){if(Kt){Rn=!0;try{Qe&&Kt.ifcHidden.length&&Qe.restore(Kt.ifcHidden.filter(a=>$.elements?.[a]))}finally{Rn=!1}Ao(),ye?.refresh()}}function el(){rn&&clearTimeout(rn),rn=0,Kd(zn,Zt),Rn=!0;try{te.clear(),_e.clear(),Ht=new Set(Zi(Bn)),xs();let a=new Set([...Ne.keys(),...Gt.keys()]);It&&a.add(dn);for(let d of a)Zo(d,Ke(d)?Vo(d):1,{force:!0,skipUi:!0,skipClip:!0}),tn.set(d,1);Qe?.showAll()}finally{Rn=!1}Bt(),bs(),Ao(),ye?.refresh()}function tl(){for(let[a,d]of lt)if(a!==dn&&!(Gt.has(a)&&(d<=1e-4||Gt.get(a)?.state!=="loaded"))&&_f(d))return!0;return!1}function nl(){for(let[a,d]of Ne){let w=lt.get(a)??1;un(d,w,{edgeMode:he})}}function Ap(a=g){return a.copy(F.target).sub(v.position).normalize()}function ol(a){let d=Math.hypot(a.x,a.z),w=(Math.atan2(a.x,a.z)*180/Math.PI+360)%360,b=Math.atan2(a.y,d)*180/Math.PI,A=Math.abs(b).toFixed(0),D=b>=0?"\u2191":"\u2193";return`${w.toFixed(0)}\xB0 / ${A}\xB0${D}`}function Qo(){return pe.some(a=>!a.locked)}function Jo(){return pe.filter(a=>a.locked)}function vo(){Qo()||!(Jo().length===0||B)||pe.push({id:os++,normal:new k(0,0,1),t:0,locked:!1,label:Ce("ui.cut")})}function _p(a){let d=document.getElementById("cuts");if(!d)return;let w=d.querySelector(`[data-cut-id="${a.id}"]`);if(!w){no();return}let b=w.querySelector(".cut-label");if(b&&(b.textContent=a.locked?a.label:Ce("ui.cut")),a.locked&&!w.querySelector(".cut-remove")){let A=document.createElement("button");A.type="button",A.className="cut-remove",A.setAttribute("aria-label",Ce("ui.removeSection")),A.textContent="\xD7",A.addEventListener("click",()=>vs(a.id)),w.append(A)}}function rl(a){a.locked||(Ap(a.normal),a.locked=!0,a.label=ol(a.normal),B=!1,er(),_p(a))}function Wr(){Jo().length!==0&&(Qo()||(B=!0,!fe&&(vo(),no())))}function Rp(){B&&(Qo()||Jo().length!==0&&(vo(),no()))}function Es(a,d){let w=pe.find(b=>b.id===a);if(w){if(w.locked||rl(w),w.t=Math.min(1,Math.max(0,Number(d))),w.anchor=null,fe){al();return}er()}}function vs(a){let d=pe.findIndex(w=>w.id===a);d<0||(pe.splice(d,1),Jo().length===0?(B=!1,Qo()||vo()):B&&!Qo()&&vo(),er(),no(),Y?.refreshPartialHeight())}function il(a){if(Bt(),z.isEmpty())return{near:-1,far:1};let d=z.min,w=z.max,b=1/0,A=-1/0;for(let J=0;J<2;J++)for(let ie=0;ie<2;ie++)for(let Re=0;Re<2;Re++){y.set(J?w.x:d.x,ie?w.y:d.y,Re?w.z:d.z);let qe=y.dot(a);qe<b&&(b=qe),qe>A&&(A=qe)}let W=Math.max(A-b,1e-6)*.02;return{near:b-W,far:A+W}}function sl(a){if(a.anchor)return new cr().setFromNormalAndCoplanarPoint(a.normal,a.anchor);let{near:d,far:w}=il(a.normal),b=d+(w-d)*a.t;return E.copy(a.normal).multiplyScalar(b),new cr().setFromNormalAndCoplanarPoint(a.normal,E)}function al(){let a=kn();return we&&(we.traverse(d=>{if(!d.isMesh||!d.material||Dt(d)||Ki(d))return;let w=Array.isArray(d.material)?d.material:[d.material];for(let b of w){if(!b)continue;let A=b.clippingPlanes?b.clippingPlanes.length:0;b.clippingPlanes=a,b.clipIntersection=!1,A!==a.length&&(b.needsUpdate=!0)}}),Wa(we,a)),a}function er(){let a=al();we&&(Xi(Ne,a),he!==po?to():Wa(we,a))}function kn(){return pe.filter(a=>a.locked).map(a=>sl(a))}function no(){let a=document.getElementById("cuts");if(a){a.replaceChildren();for(let d of pe){let w=document.createElement("div");w.className="cut-row",w.dataset.cutId=String(d.id);let b=document.createElement("span");b.className="cut-label",b.textContent=d.locked?d.label:Ce("ui.cut");let A=()=>{fe&&(fe=!1,er(),Rp())},D=Er({min:0,max:1,step:.001,value:d.t,ariaLabel:d.locked?`Section ${d.label}`:"Section cut",onScrubStart:()=>{fe=!0,d.locked||rl(d)},onScrubEnd:A,onInput:W=>Es(d.id,W),onChange:W=>{Es(d.id,W),A()}});if(w.append(b,D.el),d.locked){let W=document.createElement("button");W.type="button",W.className="cut-remove",W.setAttribute("aria-label",Ce("ui.removeSection")),W.textContent="\xD7",W.addEventListener("click",()=>vs(d.id)),w.append(W)}a.append(w)}Y?.refreshPartialHeight()}}function kp(){let a=Math.max(1,t.clientWidth),d=Math.max(1,t.clientHeight);if(!Y)return{zoom:1,offX:0,offY:0,w:a,h:d};let{bottom:w,right:b}=se?.active?se.getSafeInsets():Y.getSafeInsets();if(w<=0&&b<=0)return{zoom:1,offX:0,offY:0,w:a,h:d};let A=Math.max(1,a-b),D=Math.max(1,d-w),W=Math.min(A/a,D/d),J=b/2,ie=w/2;return{zoom:W,offX:J,offY:ie,w:a,h:d}}function cl(a,d){gn(()=>{Xt=!0,Math.abs(N)>.05||Math.abs(q)>.05||Math.abs(oe-1)>.001?(v.zoom=on*oe,v.setViewOffset(a,d,N,q,a,d)):(v.clearViewOffset(),v.zoom=on,oe=1,N=0,q=0),v.updateProjectionMatrix(),Xt=!1})}function Ms(a=!0){let{zoom:d,offX:w,offY:b,w:A,h:D}=kp();if(ue=d,K=w,de=b,!a){oe=d,N=w,q=b,be=0,cl(A,D);return}pt=oe,Te=N,Ve=q,be=performance.now()}function Pp(a){if(!be)return;let d=Math.min(1,(a-be)/c),w=1-(1-d)**3;oe=pt+(ue-pt)*w,N=Te+(K-Te)*w,q=Ve+(de-Ve)*w;let b=Math.max(1,t.clientWidth),A=Math.max(1,t.clientHeight);cl(b,A),d>=1&&(be=0)}function Gr(){let a=Math.max(1,t.clientWidth),d=Math.max(1,t.clientHeight);Je.setSize(a,d,!1),ht==="perspective"?Br():cp(),Ms(!1);let w=Wc();wf(we,w.x,w.y)}function oo(){if(!Fn)return;Fn.hidden=!we;let a=!!Ue?.active;Fn.textContent=Ce("ui.walk"),Fn.classList.toggle("is-active",a),Fn.setAttribute("aria-pressed",a?"true":"false")}function Ts(){let a=document.getElementById("locale");if(a){a.replaceChildren();for(let[d,w]of[["cs","CS"],["en","EN"]]){let b=document.createElement("button");b.type="button",b.dataset.locale=d,b.textContent=w,d===pi()&&b.classList.add("is-active"),b.addEventListener("click",()=>{Tu(d)}),a.append(b)}}}function Cp(){Gs(document),I&&!L&&(I.textContent=Ce("ui.ar")),vt&&(vt.textContent=u()),oo(),Mo(),To(),M.relocalize();try{jc(),qc(),Uc(),Oc(),ms(),bs(),no(),Ts(),yl()}catch(a){console.error("relocalizeUi",a);try{Ts()}catch{}}Y?.refreshPartialHeight()}function Dp(){I&&(I.hidden=!1,L||(I.textContent=Ce("ui.ar")))}function Ip(){vt&&(vt.hidden=!1,vt.textContent=u())}function Mo(){ae&&(ae.hidden=!1,ae.disabled=!T||Ee,ae.textContent=Ce("ui.drawing"))}function To(){if(!gt)return;let a=!!T;gt.hidden=!a,gt.disabled=!a,gt.setAttribute("aria-pressed",Lt?"true":"false"),gt.classList.toggle("is-active",a&&Lt),gt.textContent=Ce("ui.labels")}function Lp(){try{let a=new URLSearchParams(window.location.search).get("m");if(a&&a.trim())return a.trim()}catch{}return"model"}function Hp(){let d=1,w=1.35;for(let b=0;b<6;b+=1){M.update();let A=M.glyphBoundsNdc();if(!A)return;let D=Math.max(-1+.04-A.minX,A.maxX-(1-.04),-1+.04-A.minY,A.maxY-(1-.04),0);if(D<.012||d>=w-.01)return;let W=Math.min(w/d,Math.max(1.05,1+D*1.6));d*=W,v.isOrthographicCamera?(nt.left*=W,nt.right*=W,nt.top*=W,nt.bottom*=W,nt.updateProjectionMatrix()):(g.copy(v.position).sub(F.target).multiplyScalar(W),v.position.copy(F.target).add(g),sn())}}function ll(){be=0,oe=1,N=0,q=0,ue=1,K=0,de=0,v.clearViewOffset(),v.zoom=on,v.updateProjectionMatrix()}async function ul(){if(Ee||!we||!T)return null;Ee=!0,Mo(),Ir=!0;let a=T,d=he,w=ut.background,b=Je.getPixelRatio(),A=t.style.width,D=t.style.height,W=Y?.getDetent?.()??null,J=kt?.isActive()??!1,ie=M.isVisible();try{J&&kt?.setActive(!1),M.setVisible(!0),Y?.setDetent("closed"),t.style.width=`${2400}px`,t.style.height=`${1697}px`,Je.setPixelRatio(1),Gr(),ll(),he=gr,to(),ut.background=new at(16777215),M.setInk("plate"),Xo(a),ll(),Hp(),M.update(),ve.render(ut,v,we,tl,{quality:"high"});let{png:Re,pdf:qe}=await cd(t),st=`${Lp()}_${String(a.id||"scene")}`;return{png:Re,pdf:qe,stem:st}}finally{t.style.width=A,t.style.height=D,Je.setPixelRatio(b),he=d,ut.background=w,M.setInk("viewer"),M.setVisible(ie),W&&Y?.setDetent(W),Gr(),to(),a&&Xo(a),J&&kt?.setActive(!0),Ir=!1,Ee=!1,Mo(),To(),requestAnimationFrame($r)}}function fl(){if(!we)return null;we.updateWorldMatrix(!0,!0);let a=Jo().map(A=>sl(A)),d=new je;if(d.name="ARContent",we.traverse(A=>{if(!A.isMesh||!A.visible||Dt(A))return;let D=$f(A,a);D&&d.add(D)}),!d.children.length)return null;d.updateMatrixWorld(!0);let w=La(d),b=new je;return b.name="ARExport",b.add(d),ef(d,w),b.userData.arPlacement=w,b}async function dl(){if(L||!we)return;L=!0;let a=I?.textContent||"AR";I&&(I.disabled=!0,I.textContent="\u2026");try{let d=fl();if(!d)throw new Error("Nothing visible to export. Show at least one part.");let{USDZExporter:w}=await import("./chunks/USDZExporter-6HWXBP27.js"),A=await new w().parseAsync(d,{quickLookCompatible:!0,includeAnchoringProperties:!0,ar:{anchoring:{type:"plane"},planeAnchoring:{alignment:"horizontal"}}}),D=new Blob([A],{type:"model/vnd.usdz+zip"}),W=URL.createObjectURL(D),J=document.createElement("a");J.rel="ar",J.href=W,J.download="view.usdz";let ie=document.createElement("img");ie.alt="AR",J.appendChild(ie),document.body.appendChild(J),J.click(),J.remove(),setTimeout(()=>URL.revokeObjectURL(W),6e4)}catch(d){bl(String(d?.message||d))}finally{L=!1,I&&(I.disabled=!1,I.textContent=a)}}function tr(a){let d=a;for(;d;){let w=d.userData?.bpElementKey||Ct(d.name||"").element;if(w){for(let b of Object.values($.elements))if(b.id===w)return b}d=d.parent}return null}function pl(a){return a?An.get(a)||[]:[]}function Pt(a){if(!a)return[];let d=pl(a.id);if(d.length)return d;let w=[];for(let b of Zn($,a.globalId)){let A=$.elements[b];A&&A!==a&&w.push(...pl(A.id))}return w}function So(a){let d=new Ze,w=new k;for(let b of a){let A=b.geometry;if(!A)continue;A.boundingBox||A.computeBoundingBox();let D=A.boundingBox;if(D){b.updateWorldMatrix(!0,!1);for(let W of[D.min.x,D.max.x])for(let J of[D.min.y,D.max.y])for(let ie of[D.min.z,D.max.z])w.set(W,J,ie).applyMatrix4(b.matrixWorld),d.expandByPoint(w)}}return d}function Op(a){let d=Pt($.elements[a]);d.length&&Ss(d),Be=!0}function Np(a){let d=$.elements[a],w=Pt(d);if(!w.length)return;let b=So(w);b.isEmpty()||(zc(mp(b)),Ss(w),Be=!0)}function Ss(a){mn&&hl(),a=[...a,...ze.displayMeshesForMeshes(a)];let d=[];for(let w of a){if(!w.isMesh||!w.material)continue;let b=Array.isArray(w.material)?w.material:[w.material],A=b.map(D=>{let W=D.clone();return W.emissive?(W.emissive.setHex(16756768),W.emissiveIntensity=0):W.color&&(W.userData.bpPulseBase=W.color.getHex()),d.push(W),W});w.userData.bpPulseMaterial=b,w.material=A.length===1?A[0]:A}mn={meshes:a,clones:d,t0:performance.now()}}function hl(){if(mn){for(let a of mn.meshes){let d=a.userData.bpPulseMaterial;d&&(a.material=d.length===1?d[0]:d),delete a.userData.bpPulseMaterial}for(let a of mn.clones)a.dispose?.();mn=null}}function Bp(a){if(!mn)return;let d=(a-mn.t0)/900;if(d>=1){hl(),Be=!0;return}let w=Math.sin(Math.min(d,1)*Math.PI);for(let b of mn.clones)b.emissive?b.emissiveIntensity=.85*w:b.color&&b.userData.bpPulseBase!=null&&b.color.setHex(b.userData.bpPulseBase).offsetHSL(.08,.2,.18*w);Be=!0}function Ao(){let a=new Set;for(let d of Object.values($.elements))d.id&&Fe.isHidden(d.globalId)&&(Ur(d.globalId)||a.add(d.id));for(let[d,w]of An){let b=a.has(d);for(let A of w){A.userData.bpIfcHidden=b;for(let D of A.children||[])(D?.userData?.isEdgeOverlay||D?.userData?.isSectionCap)&&(D.visible=!b)}}for(let d of Ae.bindings)for(let w of d.hosts||[d.host]){let b=Ct(w?.name||"").element,A=!!(b&&a.has(b));w&&(w.userData.bpIfcHidden=A)}for(let[d,w]of Ne)un(w,lt.get(d)??1,{edgeMode:he});Be=!0,us+=1,Eo()}function zp(a){if(ee()||se?.blocksTaps())return;let d=v;if(!d||!we)return;let w=t.getBoundingClientRect(),b=w.width||t.clientWidth||1,A=w.height||t.clientHeight||1;$e.x=(a.clientX-w.left)/b*2-1,$e.y=-((a.clientY-w.top)/A)*2+1,Oe.setFromCamera($e,d);let D=Oe.intersectObject(we,!0).filter(Ie=>Gn(Ie.object)&&Us(Ie)),W=we;for(;W.parent;)W=W.parent;let J={raycaster:Oe,now:performance.now(),camera:d,root:W,tap:{x:a.clientX-w.left,y:a.clientY-w.top},size:{w:b,h:A}},ie=Ae.taps.resolve(D,J,Ie=>Gn(Ie.object));if(ie&&(ie.kind==="direct"||ie.kind==="extended")&&ie.hit?.object){let Ie=ie.hit.object,Xe=Ie.userData?.bpPart||Ct(Ie.name||"").part;Me.inspect(tr(Ie),{partName:Xe});return}let Re=D[0];if(!Re)return;let qe=tr(Re.object),st=Re.object.userData?.bpPart||Ct(Re.object.name||"").part;Me.inspect(qe,{partName:st})}Nn=a=>a&&Ye?Ye.device(a.globalId):void 0;function Fp(a,d){let b=(Array.isArray(a.material)?a.material:[a.material]).map(A=>{if(!A)return A;if(A.userData.bpOwned)return d(A);let D=A.clone();return D.userData.bpOwned=!0,d(D)});a.material=b.length===1?b[0]:b}function jr(a,d){let w="restore"in d&&d.restore,b=!w&&!!d.on;Uo.set(a.globalId,b),w?Pr.delete(a.globalId):Pr.set(a.globalId,d);let A=w?1:Math.min(Math.max(d.level??1,0),1),D=new at(w?0:d.color);b&&D.lerp(new at(Ws),.35*(1-A));for(let W of Pt(a))Fp(W,J=>(J.color&&(J.userData.bpLightBase==null&&(J.userData.bpLightBase=J.color.getHex()),w?J.color.setHex(J.userData.bpLightBase):J.color.copy(D)),J.emissive&&(b?(J.emissive.copy(D),J.emissiveIntensity=.3+.35*A):(J.emissive.setHex(0),J.emissiveIntensity=0)),J));ze.setLightLook(a,w?null:{on:b,color:D.clone(),level:A}),Be=!0}function ml(a){let d=!Uo.get(a.globalId);jr(a,d?f:p)}function Vp(){for(let[a,d]of[...Pr]){let w=$.elements[a];w&&jr(w,d)}}function qr(a){a?.ok||(console.warn("Home command failed",a),qt=`${Ce("home.failed")}${a?.status?` (${a.status})`:""}${a?.error?`: ${a.error}`:""}`,nr(),window.setTimeout(()=>{qt="",nr()},4e3))}function Up(a){if(qp(a),Nn(a)?.deviceType!=="ColorTemperatureLight"){ml(a);return}Ye.command(a.globalId,{type:"toggle"}).then(qr)}function Wp(a,d){let w=Pt(a);if(!d?.point||!w.length)return{dy:1,side:-1};let A=So(w).getCenter(new k),D=new k().setFromMatrixColumn(v.matrixWorld,0),W=d.point.clone().sub(A);return{dy:W.y,side:W.dot(D)}}function Gp(a){let d=Se.get(a);return d||(d=Object.values($.elements).filter(w=>w.type===a),Se.set(a,d)),d}function jp(a,d){let w=d?.camera||v,b=new k().setFromMatrixColumn(w.matrixWorld,0),A=[];for(let D of Gp(a)){if(Fe.isHidden(D.globalId))continue;let W=Pt(D).filter(Ie=>{if(!Gn(Ie))return!1;for(let Xe=Ie;Xe;Xe=Xe.parent)if(!Xe.visible)return!1;return!0});if(a==="IfcWindow"){let Ie=new Set(Qn.operableMeshes(D.id,Pt(D)));for(let Xe=W.length-1;Xe>=0;Xe--)Ie.has(W[Xe])||W.splice(Xe,1)}if(!W.length)continue;let J=So(W);if(J.isEmpty())continue;let ie=new Set(W),Re=Ie=>{for(let Xe=Ie;Xe;Xe=Xe.parent)if(ie.has(Xe))return!0;return tr(Ie)===D},qe=W[0],st=a==="IfcSwitchingDevice"?hu(J,di(D),b).map(Ie=>Ie.center):[J.getCenter(new k)];for(let Ie of st)A.push({element:D,center:Ie,group:D.globalId,hit:{object:qe,point:Ie},owns:Re})}return A}function As(a,d,w=!0){let b=Pt(a);if(!b.length)return;let A=So(b),D=A.getCenter(new k),W=A.getSize(new k),J=d.position==="down"?-1:1;D.y+=J*W.y/4;let ie=di(a);if(ie.length>1){let Re=new k().setFromMatrixColumn(v.matrixWorld,0);if(Re.y=0,Re.lengthSq()>1e-9){Re.normalize();let qe=d.rocker===ie[0]?-1:1;D.addScaledVector(Re,qe*Math.max(W.x,W.z)/4)}}ze.press(a,d)&&(Be=!0),De.showFeedback({worldPos:D,kind:"switch",direction:d.position,haptic:w})}function qp(a){let d=Pt(a);d.length&&De.showFeedback({worldPos:So(d).getCenter(new k),kind:"light"})}function $p(a,d){if(!a?.host||d.from===d.to)return;let w=new Ze().setFromObject(a.host);if(w.isEmpty())return;let b=w.getCenter(new k),A=d.to>d.from;if(a.sections||a.joints){De.showFeedback({worldPos:b,kind:"lift",direction:A?"up":"down"});return}if(a.panels){let ie=a.pivot.parent;if(!ie)return;ie.updateWorldMatrix(!0,!1),a.panels.forEach((Re,qe)=>{let st=new Ze().setFromObject(Re.pivot);if(st.isEmpty())return;let Ie=Re.slideLocal.clone().transformDirection(ie.matrixWorld);A||Ie.negate();let Xe=st.getCenter(new k);De.showFeedback({worldPos:Xe,kind:"slide",worldDir:Ie,haptic:qe===0})});return}if(a.slideLocal){let ie=a.pivot.parent;if(!ie)return;ie.updateWorldMatrix(!0,!1);let Re=a.slideLocal.clone().transformDirection(ie.matrixWorld);A||Re.negate(),De.showFeedback({worldPos:b,kind:"slide",worldDir:Re});return}let D=a.pivot.getWorldPosition(new k),W=Bi(d.to,a.sign)-Bi(d.from,a.sign),J=fd(b.toArray(),D.toArray(),W);De.showFeedback({worldPos:b,kind:"hinge",hinge:D,to:J})}function Kp(a,d){let w=Pt(a),b=Qn.operableMeshes(a.id,w),A=b[0];if(!A?.parent)return;let D=Qn.slideOf(a.id),W;D?(W=new k(D[0],D[1],D[2]).normalize(),d||W.negate()):(A.parent.updateWorldMatrix(!0,!1),W=new k(d?1:-1,0,0).transformDirection(A.parent.matrixWorld)),De.showFeedback({worldPos:So(b).getCenter(new k),kind:"slide",worldDir:W})}function Xp(a,d){return a?Qn.acceptsHit(a.id,Pt(a),d):!1}function gl(a,d){As(a,d),_s(a),Cr.set(a.globalId,performance.now()),Ye.press(a.globalId,d).then(qr)}function Zp(a,d){let w=Nn(a),b=Eu(a,Wp(a,d));if(w?.deviceType!=="GenericSwitch"||!Ye.simulation()){As(a,b),_s(a);return}gl(a,b)}function Yp(a){if(Nn(a)?.deviceType!=="GenericSwitch"||!Ye.simulation())return null;let w=di(a),b=[];return w.forEach((A,D)=>{for(let W of["up","down"]){let J=Ce(W==="up"?"home.up":"home.down");b.push({id:`switch-${A}-${W}`,labelKey:W==="up"?"home.up":"home.down",label:w.length>1?`${D+1} ${J}`:J,run:()=>gl(a,{rocker:A,position:W,kind:"short"})})}}),b}function Qp(a){let d=Nn(a);if(d?.deviceType!=="WindowCovering")return;let w=d.state?.windowCovering?.targetPositionLiftPercent100ths,b=w!=null&&w<5e3;Ye.command(a.globalId,{type:b?"coverClose":"coverOpen"}).then(qr)}function Jp(a){return Nn(a)?.deviceType!=="WindowCovering"?null:[["coverOpen","ui.open"],["coverClose","ui.close"],["coverStop","home.stop"]].map(([w,b])=>({id:w,labelKey:b,run:()=>Ye.command(a.globalId,{type:w}).then(qr)}))}function _s(a){if(!ze.placedFor(a)?.holder.visible){for(let d of Pt(a)){if(d.userData.bpPressing)continue;d.userData.bpPressing=!0;let w=d.position.y;d.position.y=w-.004,window.setTimeout(()=>{d.position.y=w,d.userData.bpPressing=!1,Be=!0},160)}Be=!0}}function eh(a){let d=!Or.get(a.globalId);Qn.slide(a.id,Pt(a),d,performance.now())&&(Kp(a,d),Or.set(a.globalId,d),Be=!0)}function th(a){if(!a)return[];let d={now:performance.now()},w=b=>Gn(b.object);for(let b of Pt(a)){let D=Ae.taps.resolve([{object:b}],d,w)?.claim?.actions;if(Array.isArray(D)&&D.length)return D.slice()}return[]}function nh(a){let d=$.elements[a.globalId];d&&a.deviceType==="ColorTemperatureLight"&&jr(d,wu(a))}function oh(){for(let a of[...Uo.keys()]){let d=$.elements[a];d&&jr(d,{restore:!0})}}function nr(){if(!Q)return;let a=Ye?Ye.status():"off",d=a==="live"?Ye.simulation()?"home.statusLive":"home.statusLiveNoSim":a==="connecting"?"home.statusConnecting":a==="unreachable"?"home.statusUnreachable":"home.statusOff";Q.textContent=qt||Ce(d),Q.dataset.status=a,Q.title=a==="off"?"":it.baseUrl}function yl(){if(!Et)return;let a=document.getElementById("section-home");if(!a){let b=document.getElementById("section-locale");if(!b?.parentNode)return;a=document.createElement("section"),a.className="sheet-section",a.id="section-home",b.parentNode.insertBefore(a,b)}a.replaceChildren();let d=document.createElement("h2");d.className="sheet-title",d.textContent=Ce("home.title");let w=document.createElement("div");w.className="seg",w.id="home-mode",w.setAttribute("role","group"),w.setAttribute("aria-label",Ce("home.title"));for(let[b,A]of[["live","home.live"],["off","home.off"]]){let D=document.createElement("button");D.type="button",D.dataset.homeMode=b,D.textContent=Ce(A),b===R&&D.classList.add("is-active"),D.addEventListener("click",()=>rh(b)),w.append(D)}Q=document.createElement("p"),Q.className="home-status",Q.setAttribute("aria-live","polite"),Q.style.cssText="margin:0.5rem 0 0;font-size:0.76rem;line-height:1.35;color:var(--fg-secondary)",a.append(d,w,Q),nr()}function rh(a){R=a,bu(typeof localStorage<"u"?localStorage:null,a),document.querySelectorAll("#home-mode button").forEach(d=>{d.classList.toggle("is-active",d.dataset.homeMode===a)}),Ye&&(a==="live"?Ye.start():(Ye.stop(),oh()),nr())}rs=()=>{bo=!1};function ih(){let a=v.view;return[v.position.x,v.position.y,v.position.z,v.quaternion.x,v.quaternion.y,v.quaternion.z,v.quaternion.w,v.zoom,v.near,v.far,v.fov||0,v.left,v.right,v.top,v.bottom,F.target.x,F.target.y,F.target.z,t.width,t.height,a&&a.enabled?1:0,a?a.offsetX:0,a?a.offsetY:0,a?a.fullWidth:0,a?a.fullHeight:0,ht==="ortho"?1:0]}function sh(){let a=ih(),d=U,w=!d||d.length!==a.length;if(!w&&d){for(let b=0;b<a.length;b++)if(a[b]!==d[b]){w=!0;break}}return w&&(U=a),w}function ah(){let a=[$t,he,pi(),Lt?"1":"0",String(Go),`edit${se?se.revision():0}`,`lazy${Ji}`],d=ut?.background;d&&d.isColor&&a.push(d.getHexString());for(let[b,A]of lt)a.push(b,Number(A).toFixed(3));for(let b of pe)a.push(String(b.id),b.locked?"1":"0",Number(b.t).toFixed(4));let w=Fe.hiddenIds();return a.push(w.length?w.slice().sort().join(","):"-"),a.push(`x${us}`),a.join("|")}function $r(){if(Ir)return;let a=performance.now();if(Ae.step(a)&&(Be=!0,dt?.stage.markDirty()),Qn.step(a)&&(Be=!0,dt?.stage.markDirty()),Bp(a),ze.step(a)&&(Be=!0,dt?.stage.markDirty()),gp(a),Pp(a),Ue?.active){let qe=performance.now();Ue.update(a)&&(Be=!0),fs=performance.now()-qe}F.update(),we&&sn(),ss||(Lr.copy(v.position),Hr.copy(F.target),ss=!0);let d=v.position.distanceToSquared(Lr)>1e-8||F.target.distanceToSquared(Hr)>1e-8;Lr.copy(v.position),Hr.copy(F.target);let w=ah(),b=w!==me;b&&Ue?.markColliderStale(),b&&dt?.stage.markDirty();let A=sh();if(b&&(wt=!0),On=!bo&&!d&&!b&&!fe&&!be&&!wt?"high":"fast",!Be&&!b&&!A&&!(On!==ls)&&!wt){requestAnimationFrame($r);return}Be=!1,me=w,ls=On,b||(wt=!1),kt?.update(),M.update();let J=performance.now(),ie=ve.render(ut,v,we,tl,{quality:On,batchKey:w,deferPrime:b||fe});cs&&!ie&&nl(),cs=ie,se?.renderOverlay(Je,v);let Re=performance.now();ce.frames+=1,ce.renderMs+=Re-J,ce.walkMs+=Ue?.active?fs:0,ce.totalMs+=Re-a,requestAnimationFrame($r)}Y=af(a=>{Wt=a,Go=a?1842206:15263981,ut&&(ut.background=new at(Go)),document.documentElement.style.colorScheme=a?"dark":"light",Ne.size&&Vr()}),Je=new cu({canvas:t,antialias:!0,alpha:!1,powerPreference:"high-performance",preserveDrawingBuffer:!0,logarithmicDepthBuffer:!0}),Je.setPixelRatio(rp()),Je.outputColorSpace=zt,Je.toneMapping=Jr,Je.toneMappingExposure=1.05,Je.localClippingEnabled=!0,ve=kf(Je),ut=new Yt,ut.background=new at(Go),jo=1,Jn=new je,Jn.name="VerticalExaggeration",ut.add(Jn),s=30,i=120,r=75,l=125,ht="perspective",Pe=r,Sn=r,on=1,Xt=!1,_n=new li(45,1,.01,1e6),nt=new Co(-1,1,1,-1,.01,1e6),v=_n,F=new yi(v,t),F.enableDamping=!1,F.screenSpacePanning=!0,ee=()=>!1,se=null,re=null,Ae=sd({canvas:t,getCamera:()=>v,getRoot:()=>we,records:ge,isBlocked:()=>ee()||!!se?.blocksTaps(),onLongPress:a=>xe(a),onToggle:(a,d)=>$p(a,d),onHoldStart:a=>re?.onHoldStart?.(a)||!1,onHoldEnd:a=>re?.onHoldEnd?.(a)}),De=dd({canvas:t,getCamera:()=>v}),window.blueprintsFeedback=De,ze=pd({baseUrl:n.fixtureModelsUrl||"",elements:()=>Object.values($.elements||{}),meshesForElement:a=>Pt(a),onChange:()=>{we&&(ze.sync($t,kn()),to(),Xi(Ne,kn()),Be=!0,dt?.stage.markDirty())}}),Uo=new Map,Or=new Map,Qn=ep(Nr),f={on:!0,level:1,color:xu(3e3)},p={on:!1,level:1,color:Ws},Pr=new Map,Ye=null,ld(Ae.taps,{elementOf:a=>tr(a),isOn:a=>!!Uo.get(a.globalId),isOpen:a=>{let d=Nn(a);if(d?.deviceType==="WindowCovering"){let w=d.state?.windowCovering?.targetPositionLiftPercent100ths;return w!=null&&w<5e3}return!!Or.get(a.globalId)},isLive:a=>!!Nn(a),onLight:a=>Up(a),onSwitch:(a,d)=>Zp(a,d),switchActions:a=>Yp(a),onCover:a=>Qp(a),coverActions:a=>Jp(a),onWindow:a=>eh(a),windowAccepts:(a,d)=>Xp(a,d?.object),targetsFor:(a,d)=>jp(a,d)}),M=Qu({scene:ut,getCamera:()=>v,getCanvas:()=>t,getLocale:pi,getVisibleWidthM:()=>{if(!v.isOrthographicCamera)return null;let a=Math.max(v.zoom,1e-6);return(v.right-v.left)/a},getTarget:()=>F.target,getExaggeration:()=>jo}),rt=null,j=null,S=new tu(16777215,.45),ut.add(S),pn=new co(16777215,1.15),pn.position.set(.6,1,.4),ut.add(pn),tt=new co(16777215,.4),tt.position.set(-.5,.2,-.6),ut.add(tt),as=new au(Je),ut.environment=as.fromScene(new bi,.04).texture,as.dispose(),dt=null,window.blueprintsRealistic={report:()=>dt?dt.report(Ne):null,renderer:Je,lights:()=>Object.values($.elements).filter(a=>{let d=a?Pt(a):[];return d.length>0&&d.every(w=>w.userData.bpPart==="light")}).map(a=>({globalId:a.globalId,name:a.name})),toggleLight:a=>{let d=$.elements[a];d&&ml(d)},get controller(){return dt}},we=null,Ue=null,Wo=null,Dd({canvas:t,controls:F,getCamera:()=>v,getRoot:()=>we,isBlocked:()=>ee()||F.enabled===!1}),z=new Ze,nn=new k,O=new k,g=new k,E=new k,y=new k,pe=[],os=1,B=!1,Yn=!1,fe=!1,ns={before:0,after:0},Mc=new In,Mc.parse(e,"",a=>{we=a.scene,ns=Oa(we,{isPrimitive:Na(a),keepSeparate:ap}),Jn.add(we),Ae.bind(we),we.traverse(Rc),gs(),jc(),qc(),Tp(),bs(),Ts();let d=yp(G);d&&(x=`scene:${String(d.id).trim()}`),Uc(),Oc(),ms(),vo(),no(),Vr(),ze.install();for(let w of Qi)kc(w);Sp(),H=!0,d?Xo(d):pp(),ys(),Y?.refreshPartialHeight(),Dp(),Ip(),oo(),Mo(),To(),se?.showButton(se.hasFixtures())},a=>{bl(String(a?.message||a))});function bl(a){let d=document.getElementById("err");d&&(d.style.display="block",d.textContent=a)}return Vn=null,Br(),es=0,h='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M7 10V7a5 5 0 0 1 10 0v3h1a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h1zm2 0h6V7a3 3 0 0 0-6 0v3z"/></svg>',m='<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="M8 11V7a4 4 0 0 1 7.75-1.4"/><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/></svg>',ye=null,Qe=null,us=0,rn=0,Rn=!1,C=0,V=!1,H=!1,typeof window<"u"&&window.addEventListener("pagehide",()=>{rn&&Jc(),Ko()}),x="iso",T=null,Ir=!1,bo=!1,Lr=new k,Hr=new k,ss=!1,t.addEventListener("pointerdown",()=>{bo=!0},{capture:!0}),window.addEventListener("pointerup",rs,{capture:!0}),window.addEventListener("pointercancel",rs,{capture:!0}),F.addEventListener("start",()=>{Vc(),bo=!0}),F.addEventListener("change",()=>{up()}),F.addEventListener("end",()=>{bo=!1,!Yn&&(Wr(),Ko())}),oe=1,N=0,q=0,ue=1,K=0,de=0,pt=1,Te=0,Ve=0,be=0,c=280,Gr(),window.addEventListener("resize",Gr),Y?.onDetentChange(()=>{Ms(!0)}),I=document.getElementById("ar"),vt=document.getElementById("measure"),Fn=document.getElementById("walk"),L=!1,u=()=>Ce("ui.measure"),hi(()=>Cp()),ae=document.getElementById("drawing"),gt=document.getElementById("labels"),Lt=!0,Ee=!1,window.blueprintCaptureDrawing=async()=>{let a=await ul();return a?{png:a.png,pdf:a.pdf,stem:a.stem}:null},window.blueprintSetView=(a={})=>{if(!we||!a)return!1;let d=a.projection==="ortho"?"ortho":"perspective",w=Number.isFinite(Number(a.hFovDeg))?Number(a.hFovDeg):Pe;return d==="perspective"&&ht==="ortho"&&$o(w),d==="perspective"&&zr(w,{reframe:!1}),gn(()=>{Xt=!0;let b=new k(0,1,0);if(Array.isArray(a.up)&&a.up.length>=3&&(b.set(Number(a.up[0])||0,Number(a.up[1])||0,Number(a.up[2])||0),b.lengthSq()>1e-12?b.normalize():b.set(0,1,0)),_n.up.copy(b),nt.up.copy(b),v.up.copy(b),Array.isArray(a.target)&&F.target.set(Number(a.target[0])||0,Number(a.target[1])||0,Number(a.target[2])||0),Array.isArray(a.position)&&v.position.set(Number(a.position[0])||0,Number(a.position[1])||0,Number(a.position[2])||0),v.lookAt(F.target),d==="ortho"){let A=v.position.distanceTo(F.target),D=xo(w,Un());Pc(A,D),on=1,ht!=="ortho"&&(ds(nt),ht="ortho"),qo(),eo()}Bt(),sn(),F.update(),Xt=!1}),Be=!0,!0},gt&&gt.addEventListener("click",()=>{Lt=!Lt,M.setVisible(Lt),To()}),ae&&ae.addEventListener("click",()=>{(async()=>{let a=await ul();a&&(oc(a.png,`${a.stem}.png`),oc(a.pdf,`${a.stem}.pdf`))})()}),kt=null,ts=Promise.resolve(),ut&&(ts=Sr("measure",()=>import("./chunks/measure-AP4S4VSV.js"),({createMeasureTool:a})=>{kt=a({scene:ut,canvas:t,getCamera:()=>v,controls:F,getRoot:()=>we,getClipPlanes:()=>kn(),onLiveLength:d=>{vt&&(d?(vt.textContent=d,vt.classList.add("is-live")):(vt.textContent=u(),vt.classList.remove("is-live")))},onActiveChange:d=>{Be=!0,vt&&(vt.classList.toggle("is-active",d),vt.setAttribute("aria-pressed",d?"true":"false"),d||(vt.textContent=u(),vt.classList.remove("is-live")))}}),Be=!0})),vt&&vt.addEventListener("click",()=>{kt&&(se?.active&&se.setActive(!1),kt.setActive(!kt.isActive()))}),Tc=new Set(Nr.map(a=>String(a?.id??""))),Ac=Sr("walk",()=>import("./chunks/walkMode-M4I22U3U.js"),({createWalkMode:a})=>{if(Ue=a({canvas:t,scene:ut,getRoot:()=>we,getCamera:()=>v,isDynamic:d=>!!d.userData.bpDoor||Tc.has(String(d.userData.bpElementKey??"")),pickAt:(d,w)=>Ae.pickAt(d,w),onBeforeEnter:()=>{kt?.isActive()&&kt.setActive(!1),ht==="ortho"&&$o(Sn),P=null,Vc()},onEnter:()=>{F.enabled=!1,oo(),dt?.stage.markDirty(),wo()},onExit:d=>{F.enabled=!0,d&&gn(()=>{v.position.copy(d.position),F.target.copy(d.target),sn(),F.update()}),oo(),dt?.stage.markDirty(),Ko()},onCamera:d=>F.target.copy(d),onChange:()=>{Be=!0,wo()},t:Ce}),we&&ms(),oo(),Wo&&we){let d=Wo;Wo=null,V=!0;try{d.heightCm!=null&&Ue.setHeight(d.heightCm);let w=$s(Ue.heightCm),b=[d.position[0],d.position[1]-w,d.position[2]],A=Ks(v);Ue.enter({pose:{feet:b,yaw:A.yaw,pitch:A.pitch},lock:!1})}finally{V=!1}}Be=!0}),ee=()=>!!kt?.isActive()||!!Ue?.blocksPointerTaps(),Fn&&Fn.addEventListener("click",()=>{se?.active&&se.setActive(!1),Ue?.toggle({lock:!0}),oo()}),I&&I.addEventListener("click",()=>{dl()}),_={scene:ut,fixtureModels:ze,get camera(){return v},controls:F,parts:Ne,partOpacity:lt,get mergeStats(){return{...ns}},get rendererInfo(){return{render:{...Je.info.render},memory:{...Je.info.memory},programs:Je.info.programs?.length||0,pixelRatio:Je.getPixelRatio()}},cuts:pe,scenes:X,setPartOpacity:Zo,setCameraPreset:Nc,applyScene:Xo,setHFov:zr,toggleFovIso:Ic,get projection(){return ht},get hFovDeg(){return Pe},setCutT:Es,removeCut:vs,frameIso:gs,openArQuickLook:dl,buildArExportScene:fl,getPeelQuality:()=>On,get walk(){return Ue},cameraState:{state:()=>Bc(),flush:()=>Ko()},visibility:{state:()=>Qc(),reset:()=>el(),toggleLock:a=>ws(a),lockedLeaves:()=>[...hn],elementLocked:a=>Ur(a),hideOthers:a=>{Fe.hideOthers(a),Ao(),Me.refresh()},hiddenMeshCount:()=>{let a=0;for(let d of An.values())for(let w of d)w.userData.bpIfcHidden&&a++;return a}}},window.BlueprintsViewer=_,cs=!1,Be=!0,mn=null,Fe=Ad($,{isLocked:a=>Ur(a)}),Qe=Fe,Oe=new Io,$e=new et,Me=_d({index:$,visibility:Fe,t:Ce,openSheet(){let a=window.matchMedia("(min-width: 768px)").matches;Y?.setDetent(a?"open":"partial")},onFrame:(a,d)=>{d?.move?Np(a):Op(a)},onVisibility:()=>Ao(),locks:{isLocked:a=>Ur(a),isLockedSelf:a=>!!Ht?.has(Ar+a),toggle:a=>ws(Ar+a)},actionsFor:a=>th(a),liveLines:a=>{let d=Ye?.lastKnown(a.globalId);return d?vu(d,Ce):[]},onInspectElement:a=>Sc?.onInspectElement?.(a),onLeaveInfo:()=>Sc?.onLeaveInfo?.(),switchPanel:(a,d)=>np?.render?.(a,d)}),ye=Me,o=480,P=null,Se=new Map,Cr=new Map,xe=zp,it=yu({search:typeof location<"u"?location.search:"",storage:typeof localStorage<"u"?localStorage:null}),Et=gu($),R=it.mode,qt="",Q=null,Et&&(Ye=Mu({baseUrl:it.baseUrl,onStatus:()=>{nr(),Be=!0},onDevice:a=>nh(a),onSwitch:a=>{if(a.event!=="initialPress")return;let d=$.elements[a.globalId],w=performance.now()-(Cr.get(a.globalId)??-1/0)<3e3;Cr.delete(a.globalId),d&&!w&&((a.position==="up"||a.position==="down")&&As(d,{rocker:a.rocker,position:a.position},!1),_s(d))}}),yl(),R==="live"&&Ye.start(),window.blueprintsHome=Ye,op=Sr("switchMachine",()=>import("./chunks/switchMachine-XCS3JSTO.js"),a=>a.mountSwitchMachine(ctx))),hi(()=>Me.refresh()),U=null,me=null,On="fast",ls=null,wt=!1,t.addEventListener("pointermove",()=>{kt?.isActive()&&(Be=!0)}),t.addEventListener("pointerup",()=>{kt?.isActive()&&(Be=!0)}),fs=0,ce={frames:0,totalMs:0,renderMs:0,walkMs:0,reset(){this.frames=0,this.totalMs=0,this.renderMs=0,this.walkMs=0}},_.frameStats=ce,He=Sr("edit",()=>import("./chunks/editMode-ZPHFUNKM.js"),({createEditMode:a})=>{se=a({canvas:t,renderer:Je,controls:F,getCamera:()=>v,getRoot:()=>we,index:$,modelId:String(n.modelId||""),meshesForElement:Pt,elementFromMesh:tr,isSceneSolid:Gn,isRenderedHit:Us,isOpaque:d=>fu(d),centerOccluded:pu,projectTarget:du,flyTo:d=>zc(d),pulse:d=>Ss(d),markDirty:()=>{Be=!0,dt?.stage.markDirty()},beforeEnter:()=>{Ue?.active&&Ue.exit(),kt?.isActive()&&kt.setActive(!1),oo()},onLayout:()=>Ms(!0),t:Ce,cablesLayer:()=>It&&(lt.get(dn)??0)>.001,cables:n.cables&&typeof n.cables=="object"?n.cables:null}),we&&se.showButton(se.hasFixtures()),Be=!0}),hi(()=>se?.refreshLocale()),Object.defineProperty(_,"edit",{get:()=>se,enumerable:!0,configurable:!0}),_.featuresReady=Promise.all([He,ts,Ac]).then(()=>{}),$r(),_}export{Yb as mountViewer};
