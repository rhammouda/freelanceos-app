// Compiles a dart2wasm-generated main module from `source` which can then
// instantiatable via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(
      await WebAssembly.compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm modules from `bytes` which is then
// instantiatable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string']};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

// DEPRECATED: Please use `compile` or `compileStreaming` to get a compiled app,
// use `instantiate` method to get an instantiated app and then call
// `invokeMain` to invoke the main function.
export async function instantiate(modulePromise, importObjectPromise) {
  var moduleOrCompiledApp = await modulePromise;
  if (!(moduleOrCompiledApp instanceof CompiledApp)) {
    moduleOrCompiledApp = new CompiledApp(moduleOrCompiledApp);
  }
  const instantiatedApp = await moduleOrCompiledApp.instantiate(await importObjectPromise);
  return instantiatedApp.instantiatedModule;
}

// DEPRECATED: Please use `compile` or `compileStreaming` to get a compiled app,
// use `instantiate` method to get an instantiated app and then call
// `invokeMain` to invoke the main function.
export const invoke = (moduleInstance, ...args) => {
  moduleInstance.exports.$invokeMain(args);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredWasm` is a JS function that takes a module name matching a
  //   wasm file produced by the dart2wasm compiler and returns the bytes to
  //   load the module. These bytes can be in either a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  // `loadDynamicModule` is a JS function that takes two string names matching,
  //   in order, a wasm file produced by the dart2wasm compiler during dynamic
  //   module compilation and a corresponding js file produced by the same
  //   compilation. It should return a JS Array containing 2 elements. The first
  //   should be the bytes for the wasm module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The second
  //   should be the result of using the JS 'import' API on the js file path.
  async instantiate(additionalImports, {loadDeferredWasm, loadDynamicModule} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            _3: (o, t) => typeof o === t,
      _4: (o, c) => o instanceof c,
      _6: (o,s,v) => o[s] = v,
      _7: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._7(f,arguments.length,x0) }),
      _8: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._8(f,arguments.length,x0,x1) }),
      _9: (o, a) => o + a,
      _19: (o, a) => o == a,
      _36: () => new Array(),
      _37: x0 => new Array(x0),
      _39: x0 => x0.length,
      _41: (x0,x1) => x0[x1],
      _42: (x0,x1,x2) => { x0[x1] = x2 },
      _43: x0 => new Promise(x0),
      _45: (x0,x1,x2) => new DataView(x0,x1,x2),
      _47: x0 => new Int8Array(x0),
      _48: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      _49: x0 => new Uint8Array(x0),
      _51: x0 => new Uint8ClampedArray(x0),
      _53: x0 => new Int16Array(x0),
      _55: x0 => new Uint16Array(x0),
      _57: x0 => new Int32Array(x0),
      _59: x0 => new Uint32Array(x0),
      _61: x0 => new Float32Array(x0),
      _63: x0 => new Float64Array(x0),
      _65: (x0,x1,x2) => x0.call(x1,x2),
      _66: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._66(f,arguments.length,x0,x1) }),
      _67: (x0,x1) => x0.call(x1),
      _69: () => Symbol("jsBoxedDartObjectProperty"),
      _70: (decoder, codeUnits) => decoder.decode(codeUnits),
      _71: () => new TextDecoder("utf-8", {fatal: true}),
      _72: () => new TextDecoder("utf-8", {fatal: false}),
      _73: (s) => +s,
      _74: x0 => new Uint8Array(x0),
      _75: (x0,x1,x2) => x0.set(x1,x2),
      _76: (x0,x1) => x0.transferFromImageBitmap(x1),
      _77: x0 => x0.arrayBuffer(),
      _78: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._78(f,arguments.length,x0) }),
      _79: x0 => new window.FinalizationRegistry(x0),
      _80: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      _81: (x0,x1) => x0.unregister(x1),
      _82: (x0,x1,x2) => x0.slice(x1,x2),
      _83: (x0,x1) => x0.decode(x1),
      _84: (x0,x1) => x0.segment(x1),
      _85: () => new TextDecoder(),
      _87: x0 => x0.click(),
      _88: x0 => x0.buffer,
      _89: x0 => x0.wasmMemory,
      _90: () => globalThis.window._flutter_skwasmInstance,
      _91: x0 => x0.rasterStartMilliseconds,
      _92: x0 => x0.rasterEndMilliseconds,
      _93: x0 => x0.imageBitmaps,
      _120: x0 => x0.remove(),
      _121: (x0,x1) => x0.append(x1),
      _122: (x0,x1,x2) => x0.insertBefore(x1,x2),
      _123: (x0,x1) => x0.querySelector(x1),
      _125: (x0,x1) => x0.removeChild(x1),
      _203: x0 => x0.stopPropagation(),
      _204: x0 => x0.preventDefault(),
      _206: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      _251: x0 => x0.unlock(),
      _252: x0 => x0.getReader(),
      _253: (x0,x1,x2) => x0.addEventListener(x1,x2),
      _254: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      _255: (x0,x1) => x0.item(x1),
      _256: x0 => x0.next(),
      _257: x0 => x0.now(),
      _258: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._258(f,arguments.length,x0) }),
      _259: (x0,x1) => x0.addListener(x1),
      _260: (x0,x1) => x0.removeListener(x1),
      _261: (x0,x1) => x0.matchMedia(x1),
      _262: (x0,x1) => x0.revokeObjectURL(x1),
      _263: x0 => x0.close(),
      _264: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      _265: x0 => new window.ImageDecoder(x0),
      _266: x0 => ({frameIndex: x0}),
      _267: (x0,x1) => x0.decode(x1),
      _268: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._268(f,arguments.length,x0) }),
      _269: (x0,x1) => x0.getModifierState(x1),
      _270: (x0,x1) => x0.removeProperty(x1),
      _271: (x0,x1) => x0.prepend(x1),
      _272: x0 => x0.disconnect(),
      _273: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._273(f,arguments.length,x0) }),
      _274: (x0,x1) => x0.getAttribute(x1),
      _275: (x0,x1) => x0.contains(x1),
      _276: x0 => x0.blur(),
      _277: x0 => x0.hasFocus(),
      _278: (x0,x1) => x0.hasAttribute(x1),
      _279: (x0,x1) => x0.getModifierState(x1),
      _280: (x0,x1) => x0.appendChild(x1),
      _281: (x0,x1) => x0.createTextNode(x1),
      _282: (x0,x1) => x0.removeAttribute(x1),
      _283: x0 => x0.getBoundingClientRect(),
      _284: (x0,x1) => x0.observe(x1),
      _285: x0 => x0.disconnect(),
      _286: (x0,x1) => x0.closest(x1),
      _696: () => globalThis.window.flutterConfiguration,
      _697: x0 => x0.assetBase,
      _703: x0 => x0.debugShowSemanticsNodes,
      _704: x0 => x0.hostElement,
      _705: x0 => x0.multiViewEnabled,
      _706: x0 => x0.nonce,
      _708: x0 => x0.fontFallbackBaseUrl,
      _712: x0 => x0.console,
      _713: x0 => x0.devicePixelRatio,
      _714: x0 => x0.document,
      _715: x0 => x0.history,
      _716: x0 => x0.innerHeight,
      _717: x0 => x0.innerWidth,
      _718: x0 => x0.location,
      _719: x0 => x0.navigator,
      _720: x0 => x0.visualViewport,
      _721: x0 => x0.performance,
      _723: x0 => x0.URL,
      _725: (x0,x1) => x0.getComputedStyle(x1),
      _726: x0 => x0.screen,
      _727: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._727(f,arguments.length,x0) }),
      _728: (x0,x1) => x0.requestAnimationFrame(x1),
      _733: (x0,x1) => x0.warn(x1),
      _736: x0 => globalThis.parseFloat(x0),
      _737: () => globalThis.window,
      _738: () => globalThis.Intl,
      _739: () => globalThis.Symbol,
      _740: (x0,x1,x2,x3,x4) => globalThis.createImageBitmap(x0,x1,x2,x3,x4),
      _742: x0 => x0.clipboard,
      _743: x0 => x0.maxTouchPoints,
      _744: x0 => x0.vendor,
      _745: x0 => x0.language,
      _746: x0 => x0.platform,
      _747: x0 => x0.userAgent,
      _748: (x0,x1) => x0.vibrate(x1),
      _749: x0 => x0.languages,
      _750: x0 => x0.documentElement,
      _751: (x0,x1) => x0.querySelector(x1),
      _754: (x0,x1) => x0.createElement(x1),
      _757: (x0,x1) => x0.createEvent(x1),
      _758: x0 => x0.activeElement,
      _761: x0 => x0.head,
      _762: x0 => x0.body,
      _764: (x0,x1) => { x0.title = x1 },
      _767: x0 => x0.visibilityState,
      _768: () => globalThis.document,
      _769: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._769(f,arguments.length,x0) }),
      _770: (x0,x1) => x0.dispatchEvent(x1),
      _778: x0 => x0.target,
      _780: x0 => x0.timeStamp,
      _781: x0 => x0.type,
      _783: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      _790: x0 => x0.firstChild,
      _794: x0 => x0.parentElement,
      _796: (x0,x1) => { x0.textContent = x1 },
      _797: x0 => x0.parentNode,
      _799: x0 => x0.isConnected,
      _803: x0 => x0.firstElementChild,
      _805: x0 => x0.nextElementSibling,
      _806: x0 => x0.clientHeight,
      _807: x0 => x0.clientWidth,
      _808: x0 => x0.offsetHeight,
      _809: x0 => x0.offsetWidth,
      _810: x0 => x0.id,
      _811: (x0,x1) => { x0.id = x1 },
      _814: (x0,x1) => { x0.spellcheck = x1 },
      _815: x0 => x0.tagName,
      _816: x0 => x0.style,
      _818: (x0,x1) => x0.querySelectorAll(x1),
      _819: (x0,x1,x2) => x0.setAttribute(x1,x2),
      _820: x0 => x0.tabIndex,
      _821: (x0,x1) => { x0.tabIndex = x1 },
      _822: (x0,x1) => x0.focus(x1),
      _823: x0 => x0.scrollTop,
      _824: (x0,x1) => { x0.scrollTop = x1 },
      _825: x0 => x0.scrollLeft,
      _826: (x0,x1) => { x0.scrollLeft = x1 },
      _827: x0 => x0.classList,
      _829: (x0,x1) => { x0.className = x1 },
      _831: (x0,x1) => x0.getElementsByClassName(x1),
      _832: (x0,x1) => x0.attachShadow(x1),
      _835: x0 => x0.computedStyleMap(),
      _836: (x0,x1) => x0.get(x1),
      _842: (x0,x1) => x0.getPropertyValue(x1),
      _843: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      _844: x0 => x0.offsetLeft,
      _845: x0 => x0.offsetTop,
      _846: x0 => x0.offsetParent,
      _848: (x0,x1) => { x0.name = x1 },
      _849: x0 => x0.content,
      _850: (x0,x1) => { x0.content = x1 },
      _854: (x0,x1) => { x0.src = x1 },
      _855: x0 => x0.naturalWidth,
      _856: x0 => x0.naturalHeight,
      _860: (x0,x1) => { x0.crossOrigin = x1 },
      _862: (x0,x1) => { x0.decoding = x1 },
      _863: x0 => x0.decode(),
      _868: (x0,x1) => { x0.nonce = x1 },
      _873: (x0,x1) => { x0.width = x1 },
      _875: (x0,x1) => { x0.height = x1 },
      _878: (x0,x1) => x0.getContext(x1),
      _937: x0 => x0.width,
      _938: x0 => x0.height,
      _940: (x0,x1) => x0.fetch(x1),
      _941: x0 => x0.status,
      _943: x0 => x0.body,
      _944: x0 => x0.arrayBuffer(),
      _947: x0 => x0.read(),
      _948: x0 => x0.value,
      _949: x0 => x0.done,
      _951: x0 => x0.name,
      _952: x0 => x0.x,
      _953: x0 => x0.y,
      _956: x0 => x0.top,
      _957: x0 => x0.right,
      _958: x0 => x0.bottom,
      _959: x0 => x0.left,
      _971: x0 => x0.height,
      _972: x0 => x0.width,
      _973: x0 => x0.scale,
      _974: (x0,x1) => { x0.value = x1 },
      _977: (x0,x1) => { x0.placeholder = x1 },
      _979: (x0,x1) => { x0.name = x1 },
      _980: x0 => x0.selectionDirection,
      _981: x0 => x0.selectionStart,
      _982: x0 => x0.selectionEnd,
      _985: x0 => x0.value,
      _987: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      _988: x0 => x0.readText(),
      _989: (x0,x1) => x0.writeText(x1),
      _991: x0 => x0.altKey,
      _992: x0 => x0.code,
      _993: x0 => x0.ctrlKey,
      _994: x0 => x0.key,
      _995: x0 => x0.keyCode,
      _996: x0 => x0.location,
      _997: x0 => x0.metaKey,
      _998: x0 => x0.repeat,
      _999: x0 => x0.shiftKey,
      _1000: x0 => x0.isComposing,
      _1002: x0 => x0.state,
      _1003: (x0,x1) => x0.go(x1),
      _1005: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      _1006: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      _1007: x0 => x0.pathname,
      _1008: x0 => x0.search,
      _1009: x0 => x0.hash,
      _1013: x0 => x0.state,
      _1016: (x0,x1) => x0.createObjectURL(x1),
      _1018: x0 => new Blob(x0),
      _1020: x0 => new MutationObserver(x0),
      _1021: (x0,x1,x2) => x0.observe(x1,x2),
      _1022: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1022(f,arguments.length,x0,x1) }),
      _1025: x0 => x0.attributeName,
      _1026: x0 => x0.type,
      _1027: x0 => x0.matches,
      _1028: x0 => x0.matches,
      _1032: x0 => x0.relatedTarget,
      _1034: x0 => x0.clientX,
      _1035: x0 => x0.clientY,
      _1036: x0 => x0.offsetX,
      _1037: x0 => x0.offsetY,
      _1040: x0 => x0.button,
      _1041: x0 => x0.buttons,
      _1042: x0 => x0.ctrlKey,
      _1046: x0 => x0.pointerId,
      _1047: x0 => x0.pointerType,
      _1048: x0 => x0.pressure,
      _1049: x0 => x0.tiltX,
      _1050: x0 => x0.tiltY,
      _1051: x0 => x0.getCoalescedEvents(),
      _1054: x0 => x0.deltaX,
      _1055: x0 => x0.deltaY,
      _1056: x0 => x0.wheelDeltaX,
      _1057: x0 => x0.wheelDeltaY,
      _1058: x0 => x0.deltaMode,
      _1065: x0 => x0.changedTouches,
      _1068: x0 => x0.clientX,
      _1069: x0 => x0.clientY,
      _1072: x0 => x0.data,
      _1075: (x0,x1) => { x0.disabled = x1 },
      _1077: (x0,x1) => { x0.type = x1 },
      _1078: (x0,x1) => { x0.max = x1 },
      _1079: (x0,x1) => { x0.min = x1 },
      _1080: x0 => x0.value,
      _1081: (x0,x1) => { x0.value = x1 },
      _1082: x0 => x0.disabled,
      _1083: (x0,x1) => { x0.disabled = x1 },
      _1085: (x0,x1) => { x0.placeholder = x1 },
      _1087: (x0,x1) => { x0.name = x1 },
      _1089: (x0,x1) => { x0.autocomplete = x1 },
      _1090: x0 => x0.selectionDirection,
      _1092: x0 => x0.selectionStart,
      _1093: x0 => x0.selectionEnd,
      _1096: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      _1097: (x0,x1) => x0.add(x1),
      _1100: (x0,x1) => { x0.noValidate = x1 },
      _1101: (x0,x1) => { x0.method = x1 },
      _1102: (x0,x1) => { x0.action = x1 },
      _1103: (x0,x1) => new OffscreenCanvas(x0,x1),
      _1109: (x0,x1) => x0.getContext(x1),
      _1111: x0 => x0.convertToBlob(),
      _1128: x0 => x0.orientation,
      _1129: x0 => x0.width,
      _1130: x0 => x0.height,
      _1131: (x0,x1) => x0.lock(x1),
      _1150: x0 => new ResizeObserver(x0),
      _1153: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1153(f,arguments.length,x0,x1) }),
      _1161: x0 => x0.length,
      _1162: x0 => x0.iterator,
      _1163: x0 => x0.Segmenter,
      _1164: x0 => x0.v8BreakIterator,
      _1165: (x0,x1) => new Intl.Segmenter(x0,x1),
      _1166: x0 => x0.done,
      _1167: x0 => x0.value,
      _1168: x0 => x0.index,
      _1172: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      _1173: (x0,x1) => x0.adoptText(x1),
      _1174: x0 => x0.first(),
      _1175: x0 => x0.next(),
      _1176: x0 => x0.current(),
      _1182: x0 => x0.hostElement,
      _1183: x0 => x0.viewConstraints,
      _1186: x0 => x0.maxHeight,
      _1187: x0 => x0.maxWidth,
      _1188: x0 => x0.minHeight,
      _1189: x0 => x0.minWidth,
      _1190: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1190(f,arguments.length,x0) }),
      _1191: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1191(f,arguments.length,x0) }),
      _1192: (x0,x1) => ({addView: x0,removeView: x1}),
      _1193: x0 => x0.loader,
      _1194: () => globalThis._flutter,
      _1195: (x0,x1) => x0.didCreateEngineInitializer(x1),
      _1196: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1196(f,arguments.length,x0) }),
      _1197: f => finalizeWrapper(f, function() { return dartInstance.exports._1197(f,arguments.length) }),
      _1198: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      _1199: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1199(f,arguments.length,x0) }),
      _1200: x0 => ({runApp: x0}),
      _1201: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1201(f,arguments.length,x0,x1) }),
      _1202: x0 => x0.length,
      _1203: () => globalThis.window.ImageDecoder,
      _1204: x0 => x0.tracks,
      _1206: x0 => x0.completed,
      _1208: x0 => x0.image,
      _1214: x0 => x0.displayWidth,
      _1215: x0 => x0.displayHeight,
      _1216: x0 => x0.duration,
      _1219: x0 => x0.ready,
      _1220: x0 => x0.selectedTrack,
      _1221: x0 => x0.repetitionCount,
      _1222: x0 => x0.frameCount,
      _1277: x0 => x0.remove(),
      _1278: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1278(f,arguments.length,x0) }),
      _1279: x0 => ({createScriptURL: x0}),
      _1280: (x0,x1,x2) => x0.createPolicy(x1,x2),
      _1281: (x0,x1,x2) => x0.createScriptURL(x1,x2),
      _1282: x0 => x0.hasChildNodes(),
      _1283: (x0,x1,x2) => x0.insertBefore(x1,x2),
      _1284: (x0,x1) => x0.append(x1),
      _1285: (x0,x1) => x0.querySelectorAll(x1),
      _1286: (x0,x1) => x0.item(x1),
      _1287: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1287(f,arguments.length,x0,x1) }),
      _1288: x0 => globalThis.Sentry.init(x0),
      _1289: () => new Sentry.getClient(),
      _1290: x0 => x0.getOptions(),
      _1294: () => globalThis.Sentry.globalHandlersIntegration(),
      _1295: () => globalThis.Sentry.dedupeIntegration(),
      _1296: () => globalThis.Sentry.close(),
      _1297: (x0,x1) => x0.sendEnvelope(x1),
      _1300: () => globalThis.globalThis,
      _1301: x0 => x0.sdk,
      _1302: (x0,x1) => { x0.sdk = x1 },
      _1303: (x0,x1) => { x0.name = x1 },
      _1304: x0 => ({type: x0}),
      _1305: (x0,x1) => new Blob(x0,x1),
      _1306: x0 => globalThis.URL.createObjectURL(x0),
      _1307: (x0,x1) => x0.getElementById(x1),
      _1308: (x0,x1) => x0.createElement(x1),
      _1309: (x0,x1,x2) => x0.setAttribute(x1,x2),
      _1310: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      _1311: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1311(f,arguments.length,x0) }),
      _1312: (x0,x1,x2) => x0.addEventListener(x1,x2),
      _1313: x0 => x0.click(),
      _1314: () => ({}),
      _1315: x0 => globalThis.pdfjsLib.getDocument(x0),
      _1316: (x0,x1) => x0.getContext(x1),
      _1317: (x0,x1) => x0.getPage(x1),
      _1318: (x0,x1) => x0.getViewport(x1),
      _1319: (x0,x1) => x0.render(x1),
      _1320: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1320(f,arguments.length,x0) }),
      _1321: (x0,x1) => x0.toBlob(x1),
      _1322: () => new FileReader(),
      _1323: (x0,x1) => x0.readAsArrayBuffer(x1),
      _1324: x0 => x0.cleanup(),
      _1325: x0 => x0.destroy(),
      _1326: (x0,x1) => { x0.module = x1 },
      _1327: (x0,x1) => { x0.exports = x1 },
      _1328: x0 => globalThis.URL.revokeObjectURL(x0),
      _1329: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      _1330: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      _1331: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1331(f,arguments.length,x0) }),
      _1332: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      _1333: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1333(f,arguments.length,x0) }),
      _1334: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1334(f,arguments.length,x0) }),
      _1335: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1335(f,arguments.length,x0) }),
      _1336: (x0,x1) => x0.querySelector(x1),
      _1337: (x0,x1) => x0.replaceChildren(x1),
      _1339: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      _1340: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      _1342: (x0,x1) => x0.getAttribute(x1),
      _1346: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      _1356: (x0,x1) => x0.getItem(x1),
      _1357: (x0,x1,x2) => x0.setItem(x1,x2),
      _1358: (x0,x1) => x0.removeItem(x1),
      _1359: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1359(f,arguments.length,x0) }),
      _1360: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1360(f,arguments.length,x0) }),
      _1361: f => finalizeWrapper(f, function() { return dartInstance.exports._1361(f,arguments.length) }),
      _1362: f => finalizeWrapper(f, function() { return dartInstance.exports._1362(f,arguments.length) }),
      _1370: (x0,x1) => x0.item(x1),
      _1372: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1372(f,arguments.length,x0) }),
      _1373: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1373(f,arguments.length,x0) }),
      _1374: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1374(f,arguments.length,x0) }),
      _1375: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1375(f,arguments.length,x0) }),
      _1376: (x0,x1) => x0.removeChild(x1),
      _1379: (x0,x1) => x0.key(x1),
      _1394: Date.now,
      _1395: secondsSinceEpoch => {
        const date = new Date(secondsSinceEpoch * 1000);
        const match = /\((.*)\)/.exec(date.toString());
        if (match == null) {
            // This should never happen on any recent browser.
            return '';
        }
        return match[1];
      },
      _1396: s => new Date(s * 1000).getTimezoneOffset() * 60,
      _1397: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      _1398: () => {
        let stackString = new Error().stack.toString();
        let frames = stackString.split('\n');
        let drop = 2;
        if (frames[0] === 'Error') {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      _1399: () => typeof dartUseDateNowForTicks !== "undefined",
      _1400: () => 1000 * performance.now(),
      _1401: () => Date.now(),
      _1402: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      _1403: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      _1404: () => new WeakMap(),
      _1405: (map, o) => map.get(o),
      _1406: (map, o, v) => map.set(o, v),
      _1407: x0 => new WeakRef(x0),
      _1408: x0 => x0.deref(),
      _1409: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1409(f,arguments.length,x0) }),
      _1410: x0 => new FinalizationRegistry(x0),
      _1411: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      _1413: (x0,x1) => x0.unregister(x1),
      _1415: () => globalThis.WeakRef,
      _1416: () => globalThis.FinalizationRegistry,
      _1418: x0 => x0.call(),
      _1419: s => JSON.stringify(s),
      _1420: s => printToConsole(s),
      _1421: (o, p, r) => o.replaceAll(p, () => r),
      _1422: (o, p, r) => o.replace(p, () => r),
      _1423: Function.prototype.call.bind(String.prototype.toLowerCase),
      _1424: s => s.toUpperCase(),
      _1425: s => s.trim(),
      _1426: s => s.trimLeft(),
      _1427: s => s.trimRight(),
      _1428: (string, times) => string.repeat(times),
      _1429: Function.prototype.call.bind(String.prototype.indexOf),
      _1430: (s, p, i) => s.lastIndexOf(p, i),
      _1431: (string, token) => string.split(token),
      _1432: Object.is,
      _1433: o => o instanceof Array,
      _1434: (a, i) => a.push(i),
      _1438: a => a.pop(),
      _1439: (a, i) => a.splice(i, 1),
      _1440: (a, s) => a.join(s),
      _1441: (a, s, e) => a.slice(s, e),
      _1443: (a, b) => a == b ? 0 : (a > b ? 1 : -1),
      _1444: a => a.length,
      _1445: (a, l) => a.length = l,
      _1446: (a, i) => a[i],
      _1447: (a, i, v) => a[i] = v,
      _1449: o => {
        if (o instanceof ArrayBuffer) return 0;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 1;
        }
        return 2;
      },
      _1450: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      _1451: o => o instanceof DataView,
      _1452: o => o instanceof Uint8Array,
      _1453: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      _1454: o => o instanceof Int8Array,
      _1455: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      _1456: o => o instanceof Uint8ClampedArray,
      _1457: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      _1458: o => o instanceof Uint16Array,
      _1459: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      _1460: o => o instanceof Int16Array,
      _1461: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      _1462: o => o instanceof Uint32Array,
      _1463: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      _1464: o => o instanceof Int32Array,
      _1465: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      _1467: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      _1468: o => o instanceof Float32Array,
      _1469: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      _1470: o => o instanceof Float64Array,
      _1471: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      _1472: (t, s) => t.set(s),
      _1473: l => new DataView(new ArrayBuffer(l)),
      _1474: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      _1475: o => o.byteLength,
      _1476: o => o.buffer,
      _1477: o => o.byteOffset,
      _1478: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      _1479: (b, o) => new DataView(b, o),
      _1480: (b, o, l) => new DataView(b, o, l),
      _1481: Function.prototype.call.bind(DataView.prototype.getUint8),
      _1482: Function.prototype.call.bind(DataView.prototype.setUint8),
      _1483: Function.prototype.call.bind(DataView.prototype.getInt8),
      _1484: Function.prototype.call.bind(DataView.prototype.setInt8),
      _1485: Function.prototype.call.bind(DataView.prototype.getUint16),
      _1486: Function.prototype.call.bind(DataView.prototype.setUint16),
      _1487: Function.prototype.call.bind(DataView.prototype.getInt16),
      _1488: Function.prototype.call.bind(DataView.prototype.setInt16),
      _1489: Function.prototype.call.bind(DataView.prototype.getUint32),
      _1490: Function.prototype.call.bind(DataView.prototype.setUint32),
      _1491: Function.prototype.call.bind(DataView.prototype.getInt32),
      _1492: Function.prototype.call.bind(DataView.prototype.setInt32),
      _1495: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      _1496: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      _1497: Function.prototype.call.bind(DataView.prototype.getFloat32),
      _1498: Function.prototype.call.bind(DataView.prototype.setFloat32),
      _1499: Function.prototype.call.bind(DataView.prototype.getFloat64),
      _1500: Function.prototype.call.bind(DataView.prototype.setFloat64),
      _1501: x0 => new BroadcastChannel(x0),
      _1502: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1502(f,arguments.length,x0) }),
      _1503: (x0,x1) => x0.assign(x1),
      _1504: (x0,x1) => x0.replace(x1),
      _1505: x0 => x0.close(),
      _1506: x0 => x0.close(),
      _1507: (x0,x1,x2) => x0.open(x1,x2),
      _1522: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      _1523: (handle) => clearTimeout(handle),
      _1524: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      _1525: (handle) => clearInterval(handle),
      _1526: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      _1527: () => Date.now(),
      _1532: o => Object.keys(o),
      _1533: (x0,x1) => x0.postMessage(x1),
      _1535: x0 => new Worker(x0),
      _1537: x0 => x0.getDirectory(),
      _1538: x0 => ({create: x0}),
      _1539: (x0,x1,x2) => x0.getFileHandle(x1,x2),
      _1540: x0 => x0.createSyncAccessHandle(),
      _1541: x0 => x0.close(),
      _1544: x0 => x0.close(),
      _1547: (x0,x1,x2) => x0.open(x1,x2),
      _1551: (x0,x1,x2) => x0.getDirectoryHandle(x1,x2),
      _1556: x0 => ({create: x0}),
      _1561: (x0,x1) => new SharedWorker(x0,x1),
      _1562: x0 => x0.start(),
      _1563: (x0,x1,x2) => x0.postMessage(x1,x2),
      _1564: (x0,x1,x2) => x0.postMessage(x1,x2),
      _1565: x0 => x0.close(),
      _1566: x0 => x0.terminate(),
      _1567: () => new MessageChannel(),
      _1569: x0 => x0.arrayBuffer(),
      _1572: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1572(f,arguments.length,x0) }),
      _1573: x0 => x0.continue(),
      _1574: () => globalThis.indexedDB,
      _1576: x0 => x0.sqlite3_initialize,
      _1578: (x0,x1,x2,x3,x4) => x0.sqlite3_open_v2(x1,x2,x3,x4),
      _1579: (x0,x1) => x0.sqlite3_close_v2(x1),
      _1580: (x0,x1,x2) => x0.sqlite3_extended_result_codes(x1,x2),
      _1581: (x0,x1) => x0.sqlite3_extended_errcode(x1),
      _1582: (x0,x1) => x0.sqlite3_errmsg(x1),
      _1583: (x0,x1) => x0.sqlite3_errstr(x1),
      _1584: x0 => x0.sqlite3_error_offset,
      _1588: (x0,x1) => x0.sqlite3_last_insert_rowid(x1),
      _1589: (x0,x1) => x0.sqlite3_changes(x1),
      _1590: (x0,x1,x2,x3,x4,x5) => x0.sqlite3_exec(x1,x2,x3,x4,x5),
      _1593: (x0,x1,x2,x3,x4,x5,x6) => x0.sqlite3_prepare_v3(x1,x2,x3,x4,x5,x6),
      _1594: (x0,x1) => x0.sqlite3_finalize(x1),
      _1595: (x0,x1) => x0.sqlite3_step(x1),
      _1596: (x0,x1) => x0.sqlite3_reset(x1),
      _1597: (x0,x1) => x0.sqlite3_stmt_isexplain(x1),
      _1599: (x0,x1) => x0.sqlite3_column_count(x1),
      _1600: (x0,x1) => x0.sqlite3_bind_parameter_count(x1),
      _1602: (x0,x1,x2) => x0.sqlite3_column_name(x1,x2),
      _1603: (x0,x1,x2,x3,x4,x5) => x0.sqlite3_bind_blob64(x1,x2,x3,x4,x5),
      _1604: (x0,x1,x2,x3) => x0.sqlite3_bind_double(x1,x2,x3),
      _1605: (x0,x1,x2,x3) => x0.sqlite3_bind_int64(x1,x2,x3),
      _1606: (x0,x1,x2) => x0.sqlite3_bind_null(x1,x2),
      _1607: (x0,x1,x2,x3,x4,x5) => x0.sqlite3_bind_text(x1,x2,x3,x4,x5),
      _1608: (x0,x1,x2) => x0.sqlite3_column_blob(x1,x2),
      _1609: (x0,x1,x2) => x0.sqlite3_column_double(x1,x2),
      _1610: (x0,x1,x2) => x0.sqlite3_column_int64(x1,x2),
      _1611: (x0,x1,x2) => x0.sqlite3_column_text(x1,x2),
      _1612: (x0,x1,x2) => x0.sqlite3_column_bytes(x1,x2),
      _1613: (x0,x1,x2) => x0.sqlite3_column_type(x1,x2),
      _1614: (x0,x1) => x0.sqlite3_value_blob(x1),
      _1615: (x0,x1) => x0.sqlite3_value_double(x1),
      _1616: (x0,x1) => x0.sqlite3_value_type(x1),
      _1617: (x0,x1) => x0.sqlite3_value_int64(x1),
      _1618: (x0,x1) => x0.sqlite3_value_text(x1),
      _1619: (x0,x1) => x0.sqlite3_value_bytes(x1),
      _1622: (x0,x1) => x0.sqlite3_user_data(x1),
      _1623: (x0,x1,x2,x3,x4) => x0.sqlite3_result_blob64(x1,x2,x3,x4),
      _1624: (x0,x1,x2) => x0.sqlite3_result_double(x1,x2),
      _1625: (x0,x1,x2,x3) => x0.sqlite3_result_error(x1,x2,x3),
      _1626: (x0,x1,x2) => x0.sqlite3_result_int64(x1,x2),
      _1627: (x0,x1) => x0.sqlite3_result_null(x1),
      _1628: (x0,x1,x2,x3,x4) => x0.sqlite3_result_text(x1,x2,x3,x4),
      _1629: x0 => x0.sqlite3_result_subtype,
      _1648: (x0,x1) => x0.dart_sqlite3_malloc(x1),
      _1649: (x0,x1) => x0.dart_sqlite3_free(x1),
      _1650: (x0,x1,x2,x3) => x0.dart_sqlite3_register_vfs(x1,x2,x3),
      _1651: (x0,x1,x2,x3,x4,x5) => x0.dart_sqlite3_create_scalar_function(x1,x2,x3,x4,x5),
      _1654: x0 => x0.dart_sqlite3_updates,
      _1655: x0 => x0.dart_sqlite3_commits,
      _1656: x0 => x0.dart_sqlite3_rollbacks,
      _1660: x0 => ({initial: x0}),
      _1661: x0 => new WebAssembly.Memory(x0),
      _1662: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1662(f,arguments.length,x0) }),
      _1663: f => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return dartInstance.exports._1663(f,arguments.length,x0,x1,x2,x3,x4) }),
      _1664: f => finalizeWrapper(f, function(x0,x1,x2) { return dartInstance.exports._1664(f,arguments.length,x0,x1,x2) }),
      _1665: f => finalizeWrapper(f, function(x0,x1,x2,x3) { return dartInstance.exports._1665(f,arguments.length,x0,x1,x2,x3) }),
      _1666: f => finalizeWrapper(f, function(x0,x1,x2,x3) { return dartInstance.exports._1666(f,arguments.length,x0,x1,x2,x3) }),
      _1667: f => finalizeWrapper(f, function(x0,x1,x2) { return dartInstance.exports._1667(f,arguments.length,x0,x1,x2) }),
      _1668: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1668(f,arguments.length,x0,x1) }),
      _1669: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1669(f,arguments.length,x0,x1) }),
      _1670: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1670(f,arguments.length,x0) }),
      _1671: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1671(f,arguments.length,x0) }),
      _1672: f => finalizeWrapper(f, function(x0,x1,x2,x3) { return dartInstance.exports._1672(f,arguments.length,x0,x1,x2,x3) }),
      _1673: f => finalizeWrapper(f, function(x0,x1,x2,x3) { return dartInstance.exports._1673(f,arguments.length,x0,x1,x2,x3) }),
      _1674: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1674(f,arguments.length,x0,x1) }),
      _1675: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1675(f,arguments.length,x0,x1) }),
      _1676: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1676(f,arguments.length,x0,x1) }),
      _1677: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1677(f,arguments.length,x0,x1) }),
      _1678: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1678(f,arguments.length,x0,x1) }),
      _1679: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1679(f,arguments.length,x0,x1) }),
      _1680: f => finalizeWrapper(f, function(x0,x1,x2) { return dartInstance.exports._1680(f,arguments.length,x0,x1,x2) }),
      _1681: f => finalizeWrapper(f, function(x0,x1,x2) { return dartInstance.exports._1681(f,arguments.length,x0,x1,x2) }),
      _1682: f => finalizeWrapper(f, function(x0,x1,x2) { return dartInstance.exports._1682(f,arguments.length,x0,x1,x2) }),
      _1683: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1683(f,arguments.length,x0) }),
      _1684: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1684(f,arguments.length,x0) }),
      _1685: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1685(f,arguments.length,x0) }),
      _1686: f => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return dartInstance.exports._1686(f,arguments.length,x0,x1,x2,x3,x4) }),
      _1687: f => finalizeWrapper(f, function(x0,x1,x2,x3,x4) { return dartInstance.exports._1687(f,arguments.length,x0,x1,x2,x3,x4) }),
      _1688: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1688(f,arguments.length,x0) }),
      _1689: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1689(f,arguments.length,x0) }),
      _1690: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1690(f,arguments.length,x0,x1) }),
      _1691: f => finalizeWrapper(f, function(x0,x1) { return dartInstance.exports._1691(f,arguments.length,x0,x1) }),
      _1692: f => finalizeWrapper(f, function(x0,x1,x2) { return dartInstance.exports._1692(f,arguments.length,x0,x1,x2) }),
      _1694: (x0,x1,x2,x3) => x0.call(x1,x2,x3),
      _1699: x0 => new URL(x0),
      _1700: (x0,x1) => new URL(x0,x1),
      _1701: (x0,x1) => globalThis.fetch(x0,x1),
      _1703: (x0,x1) => ({i: x0,p: x1}),
      _1704: (x0,x1) => ({c: x0,r: x1}),
      _1705: x0 => x0.i,
      _1706: x0 => x0.p,
      _1707: x0 => x0.c,
      _1708: x0 => x0.r,
      _1709: x0 => new SharedArrayBuffer(x0),
      _1710: x0 => ({at: x0}),
      _1711: x0 => x0.getSize(),
      _1712: (x0,x1) => x0.truncate(x1),
      _1713: x0 => x0.flush(),
      _1716: x0 => x0.synchronizationBuffer,
      _1717: x0 => x0.communicationBuffer,
      _1718: (x0,x1,x2,x3) => ({clientVersion: x0,root: x1,synchronizationBuffer: x2,communicationBuffer: x3}),
      _1719: (x0,x1) => globalThis.IDBKeyRange.bound(x0,x1),
      _1720: x0 => ({autoIncrement: x0}),
      _1721: (x0,x1,x2) => x0.createObjectStore(x1,x2),
      _1722: x0 => ({unique: x0}),
      _1723: (x0,x1,x2,x3) => x0.createIndex(x1,x2,x3),
      _1724: (x0,x1) => x0.createObjectStore(x1),
      _1725: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1725(f,arguments.length,x0) }),
      _1726: (x0,x1,x2) => x0.transaction(x1,x2),
      _1727: (x0,x1) => x0.objectStore(x1),
      _1729: (x0,x1) => x0.index(x1),
      _1730: x0 => x0.openKeyCursor(),
      _1731: (x0,x1) => x0.getKey(x1),
      _1732: (x0,x1) => ({name: x0,length: x1}),
      _1733: (x0,x1) => x0.put(x1),
      _1734: (x0,x1) => x0.get(x1),
      _1735: (x0,x1) => x0.openCursor(x1),
      _1736: x0 => globalThis.IDBKeyRange.only(x0),
      _1737: (x0,x1,x2) => x0.put(x1,x2),
      _1738: (x0,x1) => x0.update(x1),
      _1739: (x0,x1) => x0.delete(x1),
      _1740: x0 => x0.name,
      _1741: x0 => x0.length,
      _1745: x0 => globalThis.BigInt(x0),
      _1746: x0 => globalThis.Number(x0),
      _1753: () => globalThis.navigator,
      _1754: (x0,x1) => x0.read(x1),
      _1755: (x0,x1,x2) => x0.read(x1,x2),
      _1756: (x0,x1) => x0.write(x1),
      _1757: (x0,x1,x2) => x0.write(x1,x2),
      _1759: x0 => globalThis.Array.isArray(x0),
      _1760: (x0,x1) => x0.postMessage(x1),
      _1761: (x0,x1) => ({kind: x0,table: x1}),
      _1762: x0 => x0.kind,
      _1763: x0 => x0.table,
      _1764: () => new XMLHttpRequest(),
      _1765: (x0,x1,x2) => x0.open(x1,x2),
      _1766: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      _1767: x0 => x0.abort(),
      _1768: (x0,x1) => x0.send(x1),
      _1769: x0 => x0.send(),
      _1770: x0 => x0.getAllResponseHeaders(),
      _1771: x0 => x0.deviceMemory,
      _1772: () => new AbortController(),
      _1773: x0 => x0.abort(),
      _1774: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      _1775: (x0,x1) => globalThis.fetch(x0,x1),
      _1776: (x0,x1) => x0.get(x1),
      _1777: f => finalizeWrapper(f, function(x0,x1,x2) { return dartInstance.exports._1777(f,arguments.length,x0,x1,x2) }),
      _1778: (x0,x1) => x0.forEach(x1),
      _1779: x0 => x0.getReader(),
      _1780: x0 => x0.cancel(),
      _1781: x0 => x0.read(),
      _1782: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      _1784: (x0,x1) => x0.appendChild(x1),
      _1788: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1788(f,arguments.length,x0) }),
      _1789: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1789(f,arguments.length,x0) }),
      _1794: x0 => x0.exports,
      _1795: (x0,x1) => globalThis.WebAssembly.instantiateStreaming(x0,x1),
      _1796: x0 => x0.instance,
      _1798: x0 => x0.buffer,
      _1801: (x0,x1) => x0.matchMedia(x1),
      _1804: (x0,x1) => x0.debug(x1),
      _1805: x0 => x0.trustedTypes,
      _1806: (x0,x1) => { x0.src = x1 },
      _1807: (x0,x1) => x0.createScriptURL(x1),
      _1808: x0 => x0.nonce,
      _1809: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1809(f,arguments.length,x0) }),
      _1811: (x0,x1) => { x0.data = x1 },
      _1812: (x0,x1) => { x0.scale = x1 },
      _1813: (x0,x1) => { x0.canvasContext = x1 },
      _1814: (x0,x1) => { x0.viewport = x1 },
      _1815: (x0,x1) => { x0.cMapUrl = x1 },
      _1816: (x0,x1) => { x0.cMapPacked = x1 },
      _1817: x0 => x0.promise,
      _1818: x0 => x0.numPages,
      _1819: x0 => x0.width,
      _1820: x0 => x0.height,
      _1821: x0 => x0.promise,
      _1828: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      _1829: (x0,x1) => x0.exec(x1),
      _1830: (x0,x1) => x0.test(x1),
      _1831: x0 => x0.pop(),
      _1833: o => o === undefined,
      _1835: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      _1837: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      _1838: o => o instanceof RegExp,
      _1839: (l, r) => l === r,
      _1840: o => o,
      _1841: o => o,
      _1842: o => o,
      _1843: b => !!b,
      _1844: o => o.length,
      _1846: (o, i) => o[i],
      _1847: f => f.dartFunction,
      _1848: () => ({}),
      _1849: () => [],
      _1851: () => globalThis,
      _1852: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      _1853: (o, p) => p in o,
      _1854: (o, p) => o[p],
      _1855: (o, p, v) => o[p] = v,
      _1856: (o, m, a) => o[m].apply(o, a),
      _1858: o => String(o),
      _1859: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      _1860: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        return 18;
      },
      _1861: o => [o],
      _1862: (o0, o1) => [o0, o1],
      _1863: (o0, o1, o2) => [o0, o1, o2],
      _1864: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      _1865: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      _1866: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      _1867: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      _1868: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      _1869: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      _1870: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      _1871: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      _1872: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      _1873: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      _1874: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      _1875: x0 => new ArrayBuffer(x0),
      _1876: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      _1878: x0 => x0.index,
      _1879: x0 => x0.groups,
      _1880: x0 => x0.flags,
      _1881: x0 => x0.multiline,
      _1882: x0 => x0.ignoreCase,
      _1883: x0 => x0.unicode,
      _1884: x0 => x0.dotAll,
      _1885: (x0,x1) => { x0.lastIndex = x1 },
      _1886: (o, p) => p in o,
      _1887: (o, p) => o[p],
      _1888: (o, p, v) => o[p] = v,
      _1890: (x0,x1,x2) => globalThis.Atomics.wait(x0,x1,x2),
      _1892: (x0,x1,x2) => globalThis.Atomics.notify(x0,x1,x2),
      _1893: (x0,x1,x2) => globalThis.Atomics.store(x0,x1,x2),
      _1894: (x0,x1) => globalThis.Atomics.load(x0,x1),
      _1895: () => globalThis.Int32Array,
      _1897: () => globalThis.Uint8Array,
      _1899: () => globalThis.DataView,
      _1901: x0 => x0.byteLength,
      _1902: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1902(f,arguments.length,x0) }),
      _1903: x0 => x0.random(),
      _1904: (x0,x1) => x0.getRandomValues(x1),
      _1905: () => globalThis.crypto,
      _1906: () => globalThis.Math,
      _1907: Function.prototype.call.bind(Number.prototype.toString),
      _1908: Function.prototype.call.bind(BigInt.prototype.toString),
      _1909: Function.prototype.call.bind(Number.prototype.toString),
      _1910: (d, digits) => d.toFixed(digits),
      _1914: x0 => x0.preventDefault(),
      _1915: x0 => x0.clipboardData,
      _1916: (x0,x1) => x0.getData(x1),
      _1917: (x0,x1,x2) => x0.setData(x1,x2),
      _1918: (x0,x1) => globalThis.document.addEventListener(x0,x1),
      _1919: (x0,x1) => globalThis.document.removeEventListener(x0,x1),
      _1920: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1920(f,arguments.length,x0) }),
      _1921: f => finalizeWrapper(f, function(x0) { return dartInstance.exports._1921(f,arguments.length,x0) }),
      _2041: x0 => { globalThis.onGoogleLibraryLoad = x0 },
      _2042: f => finalizeWrapper(f, function() { return dartInstance.exports._2042(f,arguments.length) }),
      _2080: x0 => x0.readyState,
      _2082: (x0,x1) => { x0.timeout = x1 },
      _2083: x0 => x0.withCredentials,
      _2084: (x0,x1) => { x0.withCredentials = x1 },
      _2085: x0 => x0.upload,
      _2086: x0 => x0.responseURL,
      _2087: x0 => x0.status,
      _2088: x0 => x0.statusText,
      _2090: (x0,x1) => { x0.responseType = x1 },
      _2091: x0 => x0.response,
      _2103: x0 => x0.loaded,
      _2104: x0 => x0.total,
      _2144: (x0,x1) => { x0.hidden = x1 },
      _2151: (x0,x1) => { x0.draggable = x1 },
      _2167: x0 => x0.style,
      _2180: (x0,x1) => { x0.oncancel = x1 },
      _2186: (x0,x1) => { x0.onchange = x1 },
      _2226: (x0,x1) => { x0.onerror = x1 },
      _2366: (x0,x1) => { x0.nonce = x1 },
      _2524: (x0,x1) => { x0.target = x1 },
      _2526: (x0,x1) => { x0.download = x1 },
      _2551: (x0,x1) => { x0.href = x1 },
      _2599: (x0,x1) => { x0.src = x1 },
      _2610: x0 => x0.width,
      _2612: x0 => x0.height,
      _2644: (x0,x1) => { x0.src = x1 },
      _2655: (x0,x1) => { x0.width = x1 },
      _2657: (x0,x1) => { x0.height = x1 },
      _3096: (x0,x1) => { x0.accept = x1 },
      _3110: x0 => x0.files,
      _3136: (x0,x1) => { x0.multiple = x1 },
      _3154: (x0,x1) => { x0.type = x1 },
      _3404: (x0,x1) => { x0.src = x1 },
      _3406: (x0,x1) => { x0.type = x1 },
      _3410: (x0,x1) => { x0.async = x1 },
      _3412: (x0,x1) => { x0.defer = x1 },
      _3414: (x0,x1) => { x0.crossOrigin = x1 },
      _3418: (x0,x1) => { x0.integrity = x1 },
      _3448: x0 => x0.width,
      _3449: (x0,x1) => { x0.width = x1 },
      _3450: x0 => x0.height,
      _3451: (x0,x1) => { x0.height = x1 },
      _3872: () => globalThis.window,
      _3910: x0 => x0.document,
      _3913: x0 => x0.location,
      _3924: x0 => x0.closed,
      _3932: x0 => x0.navigator,
      _3936: x0 => x0.screen,
      _3943: x0 => x0.screenLeft,
      _3945: x0 => x0.screenTop,
      _3946: x0 => x0.outerWidth,
      _3947: x0 => x0.outerHeight,
      _3948: x0 => x0.devicePixelRatio,
      _4194: x0 => x0.trustedTypes,
      _4195: x0 => x0.sessionStorage,
      _4196: x0 => x0.localStorage,
      _4204: x0 => x0.origin,
      _4213: x0 => x0.pathname,
      _4316: x0 => x0.platform,
      _4319: x0 => x0.userAgent,
      _4320: x0 => x0.vendor,
      _4325: x0 => x0.onLine,
      _4332: x0 => x0.storage,
      _4370: x0 => x0.data,
      _4400: x0 => x0.port1,
      _4401: x0 => x0.port2,
      _4403: (x0,x1) => { x0.onmessage = x1 },
      _4413: (x0,x1) => { x0.onmessage = x1 },
      _4481: x0 => x0.port,
      _4516: x0 => x0.length,
      _6420: x0 => x0.type,
      _6421: x0 => x0.target,
      _6461: x0 => x0.signal,
      _6470: x0 => x0.length,
      _6510: x0 => x0.baseURI,
      _6516: x0 => x0.firstChild,
      _6527: () => globalThis.document,
      _6607: x0 => x0.body,
      _6609: x0 => x0.head,
      _6938: (x0,x1) => { x0.id = x1 },
      _6962: (x0,x1) => { x0.innerHTML = x1 },
      _6965: x0 => x0.children,
      _8284: x0 => x0.value,
      _8286: x0 => x0.done,
      _8445: x0 => x0.size,
      _8446: x0 => x0.type,
      _8453: x0 => x0.name,
      _8454: x0 => x0.lastModified,
      _8459: x0 => x0.length,
      _8464: x0 => x0.result,
      _8960: x0 => x0.url,
      _8962: x0 => x0.status,
      _8964: x0 => x0.statusText,
      _8965: x0 => x0.headers,
      _8966: x0 => x0.body,
      _9233: x0 => x0.type,
      _9248: x0 => x0.matches,
      _9259: x0 => x0.availWidth,
      _9260: x0 => x0.availHeight,
      _9265: x0 => x0.orientation,
      _10420: x0 => x0.result,
      _10421: x0 => x0.error,
      _10432: (x0,x1) => { x0.onupgradeneeded = x1 },
      _10434: x0 => x0.oldVersion,
      _10513: x0 => x0.key,
      _10514: x0 => x0.primaryKey,
      _10516: x0 => x0.value,
      _11354: (x0,x1) => { x0.display = x1 },
      _11574: (x0,x1) => { x0.left = x1 },
      _11844: (x0,x1) => { x0.position = x1 },
      _12136: (x0,x1) => { x0.top = x1 },
      _12182: (x0,x1) => { x0.visibility = x1 },
      _12576: x0 => x0.name,
      _13283: () => globalThis.console,
      _13306: () => globalThis.window.flutterCanvasKit,
      _13307: () => globalThis.window._flutter_skwasmInstance,
      _13308: x0 => { globalThis.freelanceosValiderTout = x0 },
      _13309: f => finalizeWrapper(f, function() { return dartInstance.exports._13309(f,arguments.length) }),

    };

    const baseImports = {
      dart2wasm: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      S: new Proxy({}, { get(_, prop) { return prop; } }),

    };

    const jsStringPolyfill = {
      "charCodeAt": (s, i) => s.charCodeAt(i),
      "compare": (s1, s2) => {
        if (s1 < s2) return -1;
        if (s1 > s2) return 1;
        return 0;
      },
      "concat": (s1, s2) => s1 + s2,
      "equals": (s1, s2) => s1 === s2,
      "fromCharCode": (i) => String.fromCharCode(i),
      "length": (s) => s.length,
      "substring": (s, a, b) => s.substring(a, b),
      "fromCharCodeArray": (a, start, end) => {
        if (end <= start) return '';

        const read = dartInstance.exports.$wasmI16ArrayGet;
        let result = '';
        let index = start;
        const chunkLength = Math.min(end - index, 500);
        let array = new Array(chunkLength);
        while (index < end) {
          const newChunkLength = Math.min(end - index, 500);
          for (let i = 0; i < newChunkLength; i++) {
            array[i] = read(a, index++);
          }
          if (newChunkLength < chunkLength) {
            array = array.slice(0, newChunkLength);
          }
          result += String.fromCharCode(...array);
        }
        return result;
      },
      "intoCharCodeArray": (s, a, start) => {
        if (s === '') return 0;

        const write = dartInstance.exports.$wasmI16ArraySet;
        for (var i = 0; i < s.length; ++i) {
          write(a, start++, s.charCodeAt(i));
        }
        return s.length;
      },
      "test": (s) => typeof s == "string",
    };


    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
      "wasm:js-string": jsStringPolyfill,
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
