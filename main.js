var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// node_modules/react/cjs/react.production.js
var require_react_production = __commonJS({
  "node_modules/react/cjs/react.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
    var REACT_PORTAL_TYPE = Symbol.for("react.portal");
    var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
    var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
    var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
    var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
    var REACT_CONTEXT_TYPE = Symbol.for("react.context");
    var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
    var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
    var REACT_MEMO_TYPE = Symbol.for("react.memo");
    var REACT_LAZY_TYPE = Symbol.for("react.lazy");
    var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
    var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
    var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
      maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
      return "function" === typeof maybeIterable ? maybeIterable : null;
    }
    var ReactNoopUpdateQueue = {
      isMounted: function() {
        return false;
      },
      enqueueForceUpdate: function() {
      },
      enqueueReplaceState: function() {
      },
      enqueueSetState: function() {
      }
    };
    var assign = Object.assign;
    var emptyObject = {};
    function Component(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    Component.prototype.isReactComponent = {};
    Component.prototype.setState = function(partialState, callback) {
      if ("object" !== typeof partialState && "function" !== typeof partialState && null != partialState)
        throw Error(
          "takes an object of state variables to update or a function which returns an object of state variables."
        );
      this.updater.enqueueSetState(this, partialState, callback, "setState");
    };
    Component.prototype.forceUpdate = function(callback) {
      this.updater.enqueueForceUpdate(this, callback, "forceUpdate");
    };
    function ComponentDummy() {
    }
    ComponentDummy.prototype = Component.prototype;
    function PureComponent(props, context, updater) {
      this.props = props;
      this.context = context;
      this.refs = emptyObject;
      this.updater = updater || ReactNoopUpdateQueue;
    }
    var pureComponentPrototype = PureComponent.prototype = new ComponentDummy();
    pureComponentPrototype.constructor = PureComponent;
    assign(pureComponentPrototype, Component.prototype);
    pureComponentPrototype.isPureReactComponent = true;
    var isArrayImpl = Array.isArray;
    function noop() {
    }
    var ReactSharedInternals = { H: null, A: null, T: null, S: null };
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    function ReactElement(type, key, props) {
      var refProp = props.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== refProp ? refProp : null,
        props
      };
    }
    function cloneAndReplaceKey(oldElement, newKey) {
      return ReactElement(oldElement.type, newKey, oldElement.props);
    }
    function isValidElement(object) {
      return "object" === typeof object && null !== object && object.$$typeof === REACT_ELEMENT_TYPE;
    }
    function escape(key) {
      var escaperLookup = { "=": "=0", ":": "=2" };
      return "$" + key.replace(/[=:]/g, function(match) {
        return escaperLookup[match];
      });
    }
    var userProvidedKeyEscapeRegex = /\/+/g;
    function getElementKey(element, index2) {
      return "object" === typeof element && null !== element && null != element.key ? escape("" + element.key) : index2.toString(36);
    }
    function resolveThenable(thenable) {
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          throw thenable.reason;
        default:
          switch ("string" === typeof thenable.status ? thenable.then(noop, noop) : (thenable.status = "pending", thenable.then(
            function(fulfilledValue) {
              "pending" === thenable.status && (thenable.status = "fulfilled", thenable.value = fulfilledValue);
            },
            function(error) {
              "pending" === thenable.status && (thenable.status = "rejected", thenable.reason = error);
            }
          )), thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenable.reason;
          }
      }
      throw thenable;
    }
    function mapIntoArray(children, array, escapedPrefix, nameSoFar, callback) {
      var type = typeof children;
      if ("undefined" === type || "boolean" === type) children = null;
      var invokeCallback = false;
      if (null === children) invokeCallback = true;
      else
        switch (type) {
          case "bigint":
          case "string":
          case "number":
            invokeCallback = true;
            break;
          case "object":
            switch (children.$$typeof) {
              case REACT_ELEMENT_TYPE:
              case REACT_PORTAL_TYPE:
                invokeCallback = true;
                break;
              case REACT_LAZY_TYPE:
                return invokeCallback = children._init, mapIntoArray(
                  invokeCallback(children._payload),
                  array,
                  escapedPrefix,
                  nameSoFar,
                  callback
                );
            }
        }
      if (invokeCallback)
        return callback = callback(children), invokeCallback = "" === nameSoFar ? "." + getElementKey(children, 0) : nameSoFar, isArrayImpl(callback) ? (escapedPrefix = "", null != invokeCallback && (escapedPrefix = invokeCallback.replace(userProvidedKeyEscapeRegex, "$&/") + "/"), mapIntoArray(callback, array, escapedPrefix, "", function(c) {
          return c;
        })) : null != callback && (isValidElement(callback) && (callback = cloneAndReplaceKey(
          callback,
          escapedPrefix + (null == callback.key || children && children.key === callback.key ? "" : ("" + callback.key).replace(
            userProvidedKeyEscapeRegex,
            "$&/"
          ) + "/") + invokeCallback
        )), array.push(callback)), 1;
      invokeCallback = 0;
      var nextNamePrefix = "" === nameSoFar ? "." : nameSoFar + ":";
      if (isArrayImpl(children))
        for (var i = 0; i < children.length; i++)
          nameSoFar = children[i], type = nextNamePrefix + getElementKey(nameSoFar, i), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if (i = getIteratorFn(children), "function" === typeof i)
        for (children = i.call(children), i = 0; !(nameSoFar = children.next()).done; )
          nameSoFar = nameSoFar.value, type = nextNamePrefix + getElementKey(nameSoFar, i++), invokeCallback += mapIntoArray(
            nameSoFar,
            array,
            escapedPrefix,
            type,
            callback
          );
      else if ("object" === type) {
        if ("function" === typeof children.then)
          return mapIntoArray(
            resolveThenable(children),
            array,
            escapedPrefix,
            nameSoFar,
            callback
          );
        array = String(children);
        throw Error(
          "Objects are not valid as a React child (found: " + ("[object Object]" === array ? "object with keys {" + Object.keys(children).join(", ") + "}" : array) + "). If you meant to render a collection of children, use an array instead."
        );
      }
      return invokeCallback;
    }
    function mapChildren(children, func, context) {
      if (null == children) return children;
      var result = [], count2 = 0;
      mapIntoArray(children, result, "", "", function(child) {
        return func.call(context, child, count2++);
      });
      return result;
    }
    function lazyInitializer(payload) {
      if (-1 === payload._status) {
        var ctor = payload._result, thenable = ctor();
        thenable.then(
          function(moduleObject) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 1, payload._result = moduleObject, void 0 === thenable.status && (thenable.status = "fulfilled", thenable.value = moduleObject);
          },
          function(error) {
            if (0 === payload._status || -1 === payload._status)
              payload._status = 2, payload._result = error, void 0 === thenable.status && (thenable.status = "rejected", thenable.reason = error);
          }
        );
        -1 === payload._status && (payload._status = 0, payload._result = thenable);
      }
      if (1 === payload._status) return payload._result.default;
      throw payload._result;
    }
    var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
      if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
        var event = new window.ErrorEvent("error", {
          bubbles: true,
          cancelable: true,
          message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event)) return;
      } else if ("object" === typeof process && "function" === typeof process.emit) {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    };
    function startTransition(scope) {
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      currentTransition.types = null !== prevTransition ? prevTransition.types : null;
      ReactSharedInternals.T = currentTransition;
      try {
        var returnValue = scope(), onStartTransitionFinish = ReactSharedInternals.S;
        null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
        "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && returnValue.then(noop, reportGlobalError);
      } catch (error) {
        reportGlobalError(error);
      } finally {
        null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    }
    function addTransitionType(type) {
      var transition = ReactSharedInternals.T;
      if (null !== transition) {
        var transitionTypes = transition.types;
        null === transitionTypes ? transition.types = [type] : -1 === transitionTypes.indexOf(type) && transitionTypes.push(type);
      } else startTransition(addTransitionType.bind(null, type));
    }
    var Children = {
      map: mapChildren,
      forEach: function(children, forEachFunc, forEachContext) {
        mapChildren(
          children,
          function() {
            forEachFunc.apply(this, arguments);
          },
          forEachContext
        );
      },
      count: function(children) {
        var n = 0;
        mapChildren(children, function() {
          n++;
        });
        return n;
      },
      toArray: function(children) {
        return mapChildren(children, function(child) {
          return child;
        }) || [];
      },
      only: function(children) {
        if (!isValidElement(children))
          throw Error(
            "React.Children.only expected to receive a single React element child."
          );
        return children;
      }
    };
    exports.Activity = REACT_ACTIVITY_TYPE;
    exports.Children = Children;
    exports.Component = Component;
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.Profiler = REACT_PROFILER_TYPE;
    exports.PureComponent = PureComponent;
    exports.StrictMode = REACT_STRICT_MODE_TYPE;
    exports.Suspense = REACT_SUSPENSE_TYPE;
    exports.ViewTransition = REACT_VIEW_TRANSITION_TYPE;
    exports.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = ReactSharedInternals;
    exports.__COMPILER_RUNTIME = {
      __proto__: null,
      c: function(size) {
        return ReactSharedInternals.H.useMemoCache(size);
      }
    };
    exports.addTransitionType = addTransitionType;
    exports.cache = function(fn) {
      return function() {
        return fn.apply(null, arguments);
      };
    };
    exports.cacheSignal = function() {
      return null;
    };
    exports.cloneElement = function(element, config, children) {
      if (null === element || void 0 === element)
        throw Error(
          "The argument must be a React element, but you passed " + element + "."
        );
      var props = assign({}, element.props), key = element.key;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          !hasOwnProperty.call(config, propName) || "key" === propName || "__self" === propName || "__source" === propName || "ref" === propName && void 0 === config.ref || (props[propName] = config[propName]);
      var propName = arguments.length - 2;
      if (1 === propName) props.children = children;
      else if (1 < propName) {
        for (var childArray = Array(propName), i = 0; i < propName; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      return ReactElement(element.type, key, props);
    };
    exports.createContext = function(defaultValue) {
      defaultValue = {
        $$typeof: REACT_CONTEXT_TYPE,
        _currentValue: defaultValue,
        _currentValue2: defaultValue,
        _threadCount: 0,
        Provider: null,
        Consumer: null
      };
      defaultValue.Provider = defaultValue;
      defaultValue.Consumer = {
        $$typeof: REACT_CONSUMER_TYPE,
        _context: defaultValue
      };
      return defaultValue;
    };
    exports.createElement = function(type, config, children) {
      var propName, props = {}, key = null;
      if (null != config)
        for (propName in void 0 !== config.key && (key = "" + config.key), config)
          hasOwnProperty.call(config, propName) && "key" !== propName && "__self" !== propName && "__source" !== propName && (props[propName] = config[propName]);
      var childrenLength = arguments.length - 2;
      if (1 === childrenLength) props.children = children;
      else if (1 < childrenLength) {
        for (var childArray = Array(childrenLength), i = 0; i < childrenLength; i++)
          childArray[i] = arguments[i + 2];
        props.children = childArray;
      }
      if (type && type.defaultProps)
        for (propName in childrenLength = type.defaultProps, childrenLength)
          void 0 === props[propName] && (props[propName] = childrenLength[propName]);
      return ReactElement(type, key, props);
    };
    exports.createRef = function() {
      return { current: null };
    };
    exports.forwardRef = function(render) {
      return { $$typeof: REACT_FORWARD_REF_TYPE, render };
    };
    exports.isValidElement = isValidElement;
    exports.lazy = function(ctor) {
      return {
        $$typeof: REACT_LAZY_TYPE,
        _payload: { _status: -1, _result: ctor },
        _init: lazyInitializer
      };
    };
    exports.memo = function(type, compare) {
      return {
        $$typeof: REACT_MEMO_TYPE,
        type,
        compare: void 0 === compare ? null : compare
      };
    };
    exports.startTransition = startTransition;
    exports.unstable_useCacheRefresh = function() {
      return ReactSharedInternals.H.useCacheRefresh();
    };
    exports.use = function(usable) {
      return ReactSharedInternals.H.use(usable);
    };
    exports.useActionState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useActionState(action, initialState, permalink);
    };
    exports.useCallback = function(callback, deps) {
      return ReactSharedInternals.H.useCallback(callback, deps);
    };
    exports.useContext = function(Context) {
      return ReactSharedInternals.H.useContext(Context);
    };
    exports.useDebugValue = function() {
    };
    exports.useDeferredValue = function(value, initialValue) {
      return ReactSharedInternals.H.useDeferredValue(value, initialValue);
    };
    exports.useEffect = function(create, deps) {
      return ReactSharedInternals.H.useEffect(create, deps);
    };
    exports.useEffectEvent = function(callback) {
      return ReactSharedInternals.H.useEffectEvent(callback);
    };
    exports.useId = function() {
      return ReactSharedInternals.H.useId();
    };
    exports.useImperativeHandle = function(ref, create, deps) {
      return ReactSharedInternals.H.useImperativeHandle(ref, create, deps);
    };
    exports.useInsertionEffect = function(create, deps) {
      return ReactSharedInternals.H.useInsertionEffect(create, deps);
    };
    exports.useLayoutEffect = function(create, deps) {
      return ReactSharedInternals.H.useLayoutEffect(create, deps);
    };
    exports.useMemo = function(create, deps) {
      return ReactSharedInternals.H.useMemo(create, deps);
    };
    exports.useOptimistic = function(passthrough, reducer) {
      return ReactSharedInternals.H.useOptimistic(passthrough, reducer);
    };
    exports.useReducer = function(reducer, initialArg, init2) {
      return ReactSharedInternals.H.useReducer(reducer, initialArg, init2);
    };
    exports.useRef = function(initialValue) {
      return ReactSharedInternals.H.useRef(initialValue);
    };
    exports.useState = function(initialState) {
      return ReactSharedInternals.H.useState(initialState);
    };
    exports.useSyncExternalStore = function(subscribe2, getSnapshot, getServerSnapshot) {
      return ReactSharedInternals.H.useSyncExternalStore(
        subscribe2,
        getSnapshot,
        getServerSnapshot
      );
    };
    exports.useTransition = function() {
      return ReactSharedInternals.H.useTransition();
    };
    exports.version = "19.3.1";
  }
});

// node_modules/react/index.js
var require_react = __commonJS({
  "node_modules/react/index.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_react_production();
    } else {
      module.exports = null;
    }
  }
});

// node_modules/scheduler/cjs/scheduler.production.js
var require_scheduler_production = __commonJS({
  "node_modules/scheduler/cjs/scheduler.production.js"(exports) {
    "use strict";
    function push(heap, node) {
      var index2 = heap.length;
      heap.push(node);
      a: for (; 0 < index2; ) {
        var parentIndex = index2 - 1 >>> 1, parent = heap[parentIndex];
        if (0 < compare(parent, node))
          heap[parentIndex] = node, heap[index2] = parent, index2 = parentIndex;
        else break a;
      }
    }
    function peek(heap) {
      return 0 === heap.length ? null : heap[0];
    }
    function pop(heap) {
      if (0 === heap.length) return null;
      var first = heap[0], last = heap.pop();
      if (last !== first) {
        heap[0] = last;
        a: for (var index2 = 0, length = heap.length, halfLength = length >>> 1; index2 < halfLength; ) {
          var leftIndex = 2 * (index2 + 1) - 1, left = heap[leftIndex], rightIndex = leftIndex + 1, right = heap[rightIndex];
          if (0 > compare(left, last))
            rightIndex < length && 0 > compare(right, left) ? (heap[index2] = right, heap[rightIndex] = last, index2 = rightIndex) : (heap[index2] = left, heap[leftIndex] = last, index2 = leftIndex);
          else if (rightIndex < length && 0 > compare(right, last))
            heap[index2] = right, heap[rightIndex] = last, index2 = rightIndex;
          else break a;
        }
      }
      return first;
    }
    function compare(a, b) {
      var diff = a.sortIndex - b.sortIndex;
      return 0 !== diff ? diff : a.id - b.id;
    }
    exports.unstable_now = void 0;
    if ("object" === typeof performance && "function" === typeof performance.now) {
      localPerformance = performance;
      exports.unstable_now = function() {
        return localPerformance.now();
      };
    } else {
      localDate = Date, initialTime = localDate.now();
      exports.unstable_now = function() {
        return localDate.now() - initialTime;
      };
    }
    var localPerformance;
    var localDate;
    var initialTime;
    var taskQueue = [];
    var timerQueue = [];
    var taskIdCounter = 1;
    var currentTask = null;
    var currentPriorityLevel = 3;
    var isPerformingWork = false;
    var isHostCallbackScheduled = false;
    var isHostTimeoutScheduled = false;
    var needsPaint = false;
    var localSetTimeout = "function" === typeof setTimeout ? setTimeout : null;
    var localClearTimeout = "function" === typeof clearTimeout ? clearTimeout : null;
    var localSetImmediate = "undefined" !== typeof setImmediate ? setImmediate : null;
    function advanceTimers(currentTime) {
      for (var timer = peek(timerQueue); null !== timer; ) {
        if (null === timer.callback) pop(timerQueue);
        else if (timer.startTime <= currentTime)
          pop(timerQueue), timer.sortIndex = timer.expirationTime, push(taskQueue, timer);
        else break;
        timer = peek(timerQueue);
      }
    }
    function handleTimeout(currentTime) {
      isHostTimeoutScheduled = false;
      advanceTimers(currentTime);
      if (!isHostCallbackScheduled)
        if (null !== peek(taskQueue))
          isHostCallbackScheduled = true, isMessageLoopRunning || (isMessageLoopRunning = true, schedulePerformWorkUntilDeadline());
        else {
          var firstTimer = peek(timerQueue);
          null !== firstTimer && requestHostTimeout(handleTimeout, firstTimer.startTime - currentTime);
        }
    }
    var isMessageLoopRunning = false;
    var taskTimeoutID = -1;
    var frameInterval = 5;
    var startTime = -1;
    function shouldYieldToHost() {
      return needsPaint ? true : exports.unstable_now() - startTime < frameInterval ? false : true;
    }
    function performWorkUntilDeadline() {
      needsPaint = false;
      if (isMessageLoopRunning) {
        var currentTime = exports.unstable_now();
        startTime = currentTime;
        var hasMoreWork = true;
        try {
          a: {
            isHostCallbackScheduled = false;
            isHostTimeoutScheduled && (isHostTimeoutScheduled = false, localClearTimeout(taskTimeoutID), taskTimeoutID = -1);
            isPerformingWork = true;
            var previousPriorityLevel = currentPriorityLevel;
            try {
              b: {
                advanceTimers(currentTime);
                for (currentTask = peek(taskQueue); null !== currentTask && !(currentTask.expirationTime > currentTime && shouldYieldToHost()); ) {
                  var callback = currentTask.callback;
                  if ("function" === typeof callback) {
                    currentTask.callback = null;
                    currentPriorityLevel = currentTask.priorityLevel;
                    var continuationCallback = callback(
                      currentTask.expirationTime <= currentTime
                    );
                    currentTime = exports.unstable_now();
                    if ("function" === typeof continuationCallback) {
                      currentTask.callback = continuationCallback;
                      advanceTimers(currentTime);
                      hasMoreWork = true;
                      break b;
                    }
                    currentTask === peek(taskQueue) && pop(taskQueue);
                    advanceTimers(currentTime);
                  } else pop(taskQueue);
                  currentTask = peek(taskQueue);
                }
                if (null !== currentTask) hasMoreWork = true;
                else {
                  var firstTimer = peek(timerQueue);
                  null !== firstTimer && requestHostTimeout(
                    handleTimeout,
                    firstTimer.startTime - currentTime
                  );
                  hasMoreWork = false;
                }
              }
              break a;
            } finally {
              currentTask = null, currentPriorityLevel = previousPriorityLevel, isPerformingWork = false;
            }
            hasMoreWork = void 0;
          }
        } finally {
          hasMoreWork ? schedulePerformWorkUntilDeadline() : isMessageLoopRunning = false;
        }
      }
    }
    var schedulePerformWorkUntilDeadline;
    if ("function" === typeof localSetImmediate)
      schedulePerformWorkUntilDeadline = function() {
        localSetImmediate(performWorkUntilDeadline);
      };
    else if ("undefined" !== typeof MessageChannel) {
      channel = new MessageChannel(), port = channel.port2;
      channel.port1.onmessage = performWorkUntilDeadline;
      schedulePerformWorkUntilDeadline = function() {
        port.postMessage(null);
      };
    } else
      schedulePerformWorkUntilDeadline = function() {
        localSetTimeout(performWorkUntilDeadline, 0);
      };
    var channel;
    var port;
    function requestHostTimeout(callback, ms) {
      taskTimeoutID = localSetTimeout(function() {
        callback(exports.unstable_now());
      }, ms);
    }
    exports.unstable_IdlePriority = 5;
    exports.unstable_ImmediatePriority = 1;
    exports.unstable_LowPriority = 4;
    exports.unstable_NormalPriority = 3;
    exports.unstable_Profiling = null;
    exports.unstable_UserBlockingPriority = 2;
    exports.unstable_cancelCallback = function(task) {
      task.callback = null;
    };
    exports.unstable_forceFrameRate = function(fps) {
      0 > fps || 125 < fps ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : frameInterval = 0 < fps ? Math.floor(1e3 / fps) : 5;
    };
    exports.unstable_getCurrentPriorityLevel = function() {
      return currentPriorityLevel;
    };
    exports.unstable_next = function(eventHandler) {
      switch (currentPriorityLevel) {
        case 1:
        case 2:
        case 3:
          var priorityLevel = 3;
          break;
        default:
          priorityLevel = currentPriorityLevel;
      }
      var previousPriorityLevel = currentPriorityLevel;
      currentPriorityLevel = priorityLevel;
      try {
        return eventHandler();
      } finally {
        currentPriorityLevel = previousPriorityLevel;
      }
    };
    exports.unstable_requestPaint = function() {
      needsPaint = true;
    };
    exports.unstable_runWithPriority = function(priorityLevel, eventHandler) {
      switch (priorityLevel) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          priorityLevel = 3;
      }
      var previousPriorityLevel = currentPriorityLevel;
      currentPriorityLevel = priorityLevel;
      try {
        return eventHandler();
      } finally {
        currentPriorityLevel = previousPriorityLevel;
      }
    };
    exports.unstable_scheduleCallback = function(priorityLevel, callback, options) {
      var currentTime = exports.unstable_now();
      "object" === typeof options && null !== options ? (options = options.delay, options = "number" === typeof options && 0 < options ? currentTime + options : currentTime) : options = currentTime;
      switch (priorityLevel) {
        case 1:
          var timeout = -1;
          break;
        case 2:
          timeout = 250;
          break;
        case 5:
          timeout = 1073741823;
          break;
        case 4:
          timeout = 1e4;
          break;
        default:
          timeout = 5e3;
      }
      timeout = options + timeout;
      priorityLevel = {
        id: taskIdCounter++,
        callback,
        priorityLevel,
        startTime: options,
        expirationTime: timeout,
        sortIndex: -1
      };
      options > currentTime ? (priorityLevel.sortIndex = options, push(timerQueue, priorityLevel), null === peek(taskQueue) && priorityLevel === peek(timerQueue) && (isHostTimeoutScheduled ? (localClearTimeout(taskTimeoutID), taskTimeoutID = -1) : isHostTimeoutScheduled = true, requestHostTimeout(handleTimeout, options - currentTime))) : (priorityLevel.sortIndex = timeout, push(taskQueue, priorityLevel), isHostCallbackScheduled || isPerformingWork || (isHostCallbackScheduled = true, isMessageLoopRunning || (isMessageLoopRunning = true, schedulePerformWorkUntilDeadline())));
      return priorityLevel;
    };
    exports.unstable_shouldYield = shouldYieldToHost;
    exports.unstable_wrapCallback = function(callback) {
      var parentPriorityLevel = currentPriorityLevel;
      return function() {
        var previousPriorityLevel = currentPriorityLevel;
        currentPriorityLevel = parentPriorityLevel;
        try {
          return callback.apply(this, arguments);
        } finally {
          currentPriorityLevel = previousPriorityLevel;
        }
      };
    };
  }
});

// node_modules/scheduler/index.js
var require_scheduler = __commonJS({
  "node_modules/scheduler/index.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_scheduler_production();
    } else {
      module.exports = null;
    }
  }
});

// node_modules/react-dom/cjs/react-dom.production.js
var require_react_dom_production = __commonJS({
  "node_modules/react-dom/cjs/react-dom.production.js"(exports) {
    "use strict";
    var React = require_react();
    function formatProdErrorMessage(code) {
      var url = "https://react.dev/errors/" + code;
      if (1 < arguments.length) {
        url += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var i = 2; i < arguments.length; i++)
          url += "&args[]=" + encodeURIComponent(arguments[i]);
      }
      return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function noop() {
    }
    var Internals = {
      d: {
        f: noop,
        r: function() {
          throw Error(formatProdErrorMessage(522));
        },
        D: noop,
        C: noop,
        L: noop,
        m: noop,
        X: noop,
        S: noop,
        M: noop
      },
      p: 0,
      findDOMNode: null
    };
    var REACT_PORTAL_TYPE = Symbol.for("react.portal");
    var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
    var REACT_OPTIMISTIC_KEY = Symbol.for("react.optimistic_key");
    function createPortal$1(children, containerInfo, implementation) {
      var key = 3 < arguments.length && void 0 !== arguments[3] ? arguments[3] : null;
      return {
        $$typeof: REACT_PORTAL_TYPE,
        key: null == key ? null : key === REACT_OPTIMISTIC_KEY ? REACT_OPTIMISTIC_KEY : "" + key,
        children,
        containerInfo,
        implementation
      };
    }
    var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    function getCrossOriginStringAs(as, input) {
      if ("font" === as) return "";
      if ("string" === typeof input)
        return "use-credentials" === input ? input : "";
    }
    exports.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = Internals;
    exports.browser = function(reason) {
      return { $$typeof: REACT_RECOVERABLE_TYPE, _reason: reason };
    };
    exports.createPortal = function(children, container) {
      var key = 2 < arguments.length && void 0 !== arguments[2] ? arguments[2] : null;
      if (!container || 1 !== container.nodeType && 9 !== container.nodeType && 11 !== container.nodeType)
        throw Error(formatProdErrorMessage(299));
      return createPortal$1(children, container, null, key);
    };
    exports.flushSync = function(fn) {
      var previousTransition = ReactSharedInternals.T, previousUpdatePriority = Internals.p;
      try {
        if (ReactSharedInternals.T = null, Internals.p = 2, fn) return fn();
      } finally {
        ReactSharedInternals.T = previousTransition, Internals.p = previousUpdatePriority, Internals.d.f();
      }
    };
    exports.preconnect = function(href, options) {
      "string" === typeof href && (options ? (options = options.crossOrigin, options = "string" === typeof options ? "use-credentials" === options ? options : "" : void 0) : options = null, Internals.d.C(href, options));
    };
    exports.prefetchDNS = function(href) {
      "string" === typeof href && Internals.d.D(href);
    };
    exports.preinit = function(href, options) {
      if ("string" === typeof href && options && "string" === typeof options.as) {
        var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin), integrity = "string" === typeof options.integrity ? options.integrity : void 0, fetchPriority = "string" === typeof options.fetchPriority ? options.fetchPriority : void 0;
        "style" === as ? Internals.d.S(
          href,
          "string" === typeof options.precedence ? options.precedence : void 0,
          {
            crossOrigin,
            integrity,
            fetchPriority
          }
        ) : "script" === as && Internals.d.X(href, {
          crossOrigin,
          integrity,
          fetchPriority,
          nonce: "string" === typeof options.nonce ? options.nonce : void 0
        });
      }
    };
    exports.preinitModule = function(href, options) {
      if ("string" === typeof href)
        if ("object" === typeof options && null !== options) {
          if (null == options.as || "script" === options.as) {
            var crossOrigin = getCrossOriginStringAs(
              options.as,
              options.crossOrigin
            );
            Internals.d.M(href, {
              crossOrigin,
              integrity: "string" === typeof options.integrity ? options.integrity : void 0,
              nonce: "string" === typeof options.nonce ? options.nonce : void 0,
              fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
            });
          }
        } else null == options && Internals.d.M(href);
    };
    exports.preload = function(href, options) {
      if ("string" === typeof href && "object" === typeof options && null !== options && "string" === typeof options.as) {
        var as = options.as, crossOrigin = getCrossOriginStringAs(as, options.crossOrigin);
        Internals.d.L(href, as, {
          crossOrigin,
          integrity: "string" === typeof options.integrity ? options.integrity : void 0,
          nonce: "string" === typeof options.nonce ? options.nonce : void 0,
          type: "string" === typeof options.type ? options.type : void 0,
          fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0,
          referrerPolicy: "string" === typeof options.referrerPolicy ? options.referrerPolicy : void 0,
          imageSrcSet: "string" === typeof options.imageSrcSet ? options.imageSrcSet : void 0,
          imageSizes: "string" === typeof options.imageSizes ? options.imageSizes : void 0,
          media: "string" === typeof options.media ? options.media : void 0
        });
      }
    };
    exports.preloadModule = function(href, options) {
      if ("string" === typeof href)
        if (options) {
          var crossOrigin = getCrossOriginStringAs(options.as, options.crossOrigin);
          Internals.d.m(href, {
            as: "string" === typeof options.as && "script" !== options.as ? options.as : void 0,
            crossOrigin,
            integrity: "string" === typeof options.integrity ? options.integrity : void 0,
            nonce: "string" === typeof options.nonce ? options.nonce : void 0,
            fetchPriority: "string" === typeof options.fetchPriority ? options.fetchPriority : void 0
          });
        } else Internals.d.m(href);
    };
    exports.requestFormReset = function(form) {
      Internals.d.r(form);
    };
    exports.unstable_batchedUpdates = function(fn, a) {
      return fn(a);
    };
    exports.useFormState = function(action, initialState, permalink) {
      return ReactSharedInternals.H.useFormState(action, initialState, permalink);
    };
    exports.useFormStatus = function() {
      return ReactSharedInternals.H.useHostTransitionStatus();
    };
    exports.version = "19.3.1";
  }
});

// node_modules/react-dom/index.js
var require_react_dom = __commonJS({
  "node_modules/react-dom/index.js"(exports, module) {
    "use strict";
    function checkDCE() {
      if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
        return;
      }
      if (false) {
        throw new Error("^_^");
      }
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
      } catch (err) {
        console.error(err);
      }
    }
    if (true) {
      checkDCE();
      module.exports = require_react_dom_production();
    } else {
      module.exports = null;
    }
  }
});

// node_modules/react-dom/cjs/react-dom-client.production.js
var require_react_dom_client_production = __commonJS({
  "node_modules/react-dom/cjs/react-dom-client.production.js"(exports) {
    "use strict";
    var Scheduler = require_scheduler();
    var React = require_react();
    var ReactDOM = require_react_dom();
    function formatProdErrorMessage(code) {
      var url = "https://react.dev/errors/" + code;
      if (1 < arguments.length) {
        url += "?args[]=" + encodeURIComponent(arguments[1]);
        for (var i = 2; i < arguments.length; i++)
          url += "&args[]=" + encodeURIComponent(arguments[i]);
      }
      return "Minified React error #" + code + "; visit " + url + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
    }
    function isValidContainer(node) {
      return !(!node || 1 !== node.nodeType && 9 !== node.nodeType && 11 !== node.nodeType);
    }
    function getNearestMountedFiber(fiber) {
      for (var node = fiber, nextNode = node; nextNode && !nextNode.alternate; )
        node = nextNode, 0 !== (node.flags & 4098) && (fiber = node.return), nextNode = node.return;
      for (; node.return; ) node = node.return;
      return 3 === node.tag ? fiber : null;
    }
    function getSuspenseInstanceFromFiber(fiber) {
      if (13 === fiber.tag) {
        var suspenseState = fiber.memoizedState;
        null === suspenseState && (fiber = fiber.alternate, null !== fiber && (suspenseState = fiber.memoizedState));
        if (null !== suspenseState) return suspenseState.dehydrated;
      }
      return null;
    }
    function getActivityInstanceFromFiber(fiber) {
      if (31 === fiber.tag) {
        var activityState = fiber.memoizedState;
        null === activityState && (fiber = fiber.alternate, null !== fiber && (activityState = fiber.memoizedState));
        if (null !== activityState) return activityState.dehydrated;
      }
      return null;
    }
    function assertIsMounted(fiber) {
      if (getNearestMountedFiber(fiber) !== fiber)
        throw Error(formatProdErrorMessage(188));
    }
    function findCurrentFiberUsingSlowPath(fiber) {
      var alternate = fiber.alternate;
      if (!alternate) {
        alternate = getNearestMountedFiber(fiber);
        if (null === alternate) throw Error(formatProdErrorMessage(188));
        return alternate !== fiber ? null : fiber;
      }
      for (var a = fiber, b = alternate; ; ) {
        var parentA = a.return;
        if (null === parentA) break;
        var parentB = parentA.alternate;
        if (null === parentB) {
          b = parentA.return;
          if (null !== b) {
            a = b;
            continue;
          }
          break;
        }
        if (parentA.child === parentB.child) {
          for (parentB = parentA.child; parentB; ) {
            if (parentB === a) return assertIsMounted(parentA), fiber;
            if (parentB === b) return assertIsMounted(parentA), alternate;
            parentB = parentB.sibling;
          }
          throw Error(formatProdErrorMessage(188));
        }
        if (a.return !== b.return) a = parentA, b = parentB;
        else {
          for (var didFindChild = false, child$0 = parentA.child; child$0; ) {
            if (child$0 === a) {
              didFindChild = true;
              a = parentA;
              b = parentB;
              break;
            }
            if (child$0 === b) {
              didFindChild = true;
              b = parentA;
              a = parentB;
              break;
            }
            child$0 = child$0.sibling;
          }
          if (!didFindChild) {
            for (child$0 = parentB.child; child$0; ) {
              if (child$0 === a) {
                didFindChild = true;
                a = parentB;
                b = parentA;
                break;
              }
              if (child$0 === b) {
                didFindChild = true;
                b = parentB;
                a = parentA;
                break;
              }
              child$0 = child$0.sibling;
            }
            if (!didFindChild) throw Error(formatProdErrorMessage(189));
          }
        }
        if (a.alternate !== b) throw Error(formatProdErrorMessage(190));
      }
      if (3 !== a.tag) throw Error(formatProdErrorMessage(188));
      return a.stateNode.current === a ? fiber : alternate;
    }
    function findCurrentHostFiberImpl(node) {
      var tag = node.tag;
      if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return node;
      for (node = node.child; null !== node; ) {
        tag = findCurrentHostFiberImpl(node);
        if (null !== tag) return tag;
        node = node.sibling;
      }
      return null;
    }
    function traverseVisibleInstancesAndTextInstances(child, searchWithinHosts, fn, a, b, c) {
      for (; null !== child; ) {
        if ((5 === child.tag || 27 === child.tag || 6 === child.tag) && fn(child, a, b, c) || (22 !== child.tag || null === child.memoizedState) && (searchWithinHosts || 5 !== child.tag && 27 !== child.tag) && traverseVisibleInstancesAndTextInstances(
          child.child,
          searchWithinHosts,
          fn,
          a,
          b,
          c
        ))
          return true;
        child = child.sibling;
      }
      return false;
    }
    function getFragmentParentInstanceOrContainerFiber(fiber) {
      for (fiber = fiber.return; null !== fiber; ) {
        if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) return fiber;
        fiber = fiber.return;
      }
      return null;
    }
    function fiberIsPortaledIntoHost(fiber) {
      var foundPortalParent = false;
      for (fiber = fiber.return; null !== fiber; ) {
        4 === fiber.tag && (foundPortalParent = true);
        if (3 === fiber.tag || 5 === fiber.tag || 27 === fiber.tag) break;
        fiber = fiber.return;
      }
      return foundPortalParent;
    }
    function getFragmentInstanceOrTextInstanceSiblings(fiber) {
      var result = [null, null], parentHostFiber = getFragmentParentInstanceOrContainerFiber(fiber);
      if (null === parentHostFiber) return result;
      findFragmentInstanceOrTextInstanceSiblings(
        result,
        fiber,
        parentHostFiber.child,
        { foundSelf: false }
      );
      return result;
    }
    function findFragmentInstanceOrTextInstanceSiblings(result, self, child, state) {
      for (; null !== child; ) {
        if (child === self) state.foundSelf = true;
        else if (5 === child.tag || 27 === child.tag || 6 === child.tag) {
          if (state.foundSelf) return result[1] = child, true;
          result[0] = child;
        } else if ((22 !== child.tag || null === child.memoizedState) && findFragmentInstanceOrTextInstanceSiblings(
          result,
          self,
          child.child,
          state
        ))
          return true;
        child = child.sibling;
      }
      return false;
    }
    function getInstanceFromHostFiber(fiber) {
      switch (fiber.tag) {
        case 5:
        case 27:
        case 6:
          return fiber.stateNode;
        case 3:
          return fiber.stateNode.containerInfo;
        default:
          throw Error(formatProdErrorMessage(559));
      }
    }
    var searchTarget = null;
    var searchBoundary = null;
    function isFiberPrecedingCheck(child, target, boundary) {
      return child === boundary ? true : child === target ? (searchTarget = child, true) : false;
    }
    function isFiberFollowingCheck(child, target, boundary) {
      return child === boundary ? (searchBoundary = child, false) : child === target ? (null !== searchBoundary && (searchTarget = child), true) : false;
    }
    function getParentForFragmentAncestors(inst) {
      if (null === inst) return null;
      do
        inst = null === inst ? null : inst.return;
      while (inst && 5 !== inst.tag && 27 !== inst.tag && 3 !== inst.tag);
      return inst ? inst : null;
    }
    function getLowestCommonAncestor(instA, instB, getParent2) {
      for (var depthA = 0, tempA = instA; tempA; tempA = getParent2(tempA)) depthA++;
      tempA = 0;
      for (var tempB = instB; tempB; tempB = getParent2(tempB)) tempA++;
      for (; 0 < depthA - tempA; ) instA = getParent2(instA), depthA--;
      for (; 0 < tempA - depthA; ) instB = getParent2(instB), tempA--;
      for (; depthA--; ) {
        if (instA === instB || null !== instB && instA === instB.alternate)
          return instA;
        instA = getParent2(instA);
        instB = getParent2(instB);
      }
      return null;
    }
    var assign = Object.assign;
    var REACT_LEGACY_ELEMENT_TYPE = Symbol.for("react.element");
    var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
    var REACT_PORTAL_TYPE = Symbol.for("react.portal");
    var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
    var REACT_STRICT_MODE_TYPE = Symbol.for("react.strict_mode");
    var REACT_PROFILER_TYPE = Symbol.for("react.profiler");
    var REACT_CONSUMER_TYPE = Symbol.for("react.consumer");
    var REACT_CONTEXT_TYPE = Symbol.for("react.context");
    var REACT_FORWARD_REF_TYPE = Symbol.for("react.forward_ref");
    var REACT_SUSPENSE_TYPE = Symbol.for("react.suspense");
    var REACT_SUSPENSE_LIST_TYPE = Symbol.for("react.suspense_list");
    var REACT_MEMO_TYPE = Symbol.for("react.memo");
    var REACT_LAZY_TYPE = Symbol.for("react.lazy");
    Symbol.for("react.scope");
    var REACT_ACTIVITY_TYPE = Symbol.for("react.activity");
    var REACT_LEGACY_HIDDEN_TYPE = Symbol.for("react.legacy_hidden");
    Symbol.for("react.tracing_marker");
    var REACT_MEMO_CACHE_SENTINEL = Symbol.for("react.memo_cache_sentinel");
    var REACT_VIEW_TRANSITION_TYPE = Symbol.for("react.view_transition");
    var REACT_RECOVERABLE_TYPE = Symbol.for("react.recoverable");
    var MAYBE_ITERATOR_SYMBOL = Symbol.iterator;
    function getIteratorFn(maybeIterable) {
      if (null === maybeIterable || "object" !== typeof maybeIterable) return null;
      maybeIterable = MAYBE_ITERATOR_SYMBOL && maybeIterable[MAYBE_ITERATOR_SYMBOL] || maybeIterable["@@iterator"];
      return "function" === typeof maybeIterable ? maybeIterable : null;
    }
    var REACT_CLIENT_REFERENCE = Symbol.for("react.client.reference");
    function getComponentNameFromType(type) {
      if (null == type) return null;
      if ("function" === typeof type)
        return type.$$typeof === REACT_CLIENT_REFERENCE ? null : type.displayName || type.name || null;
      if ("string" === typeof type) return type;
      switch (type) {
        case REACT_FRAGMENT_TYPE:
          return "Fragment";
        case REACT_PROFILER_TYPE:
          return "Profiler";
        case REACT_STRICT_MODE_TYPE:
          return "StrictMode";
        case REACT_SUSPENSE_TYPE:
          return "Suspense";
        case REACT_SUSPENSE_LIST_TYPE:
          return "SuspenseList";
        case REACT_ACTIVITY_TYPE:
          return "Activity";
        case REACT_VIEW_TRANSITION_TYPE:
          return "ViewTransition";
      }
      if ("object" === typeof type)
        switch (type.$$typeof) {
          case REACT_PORTAL_TYPE:
            return "Portal";
          case REACT_CONTEXT_TYPE:
            return type.displayName || "Context";
          case REACT_CONSUMER_TYPE:
            return (type._context.displayName || "Context") + ".Consumer";
          case REACT_FORWARD_REF_TYPE:
            var innerType = type.render;
            type = type.displayName;
            type || (type = innerType.displayName || innerType.name || "", type = "" !== type ? "ForwardRef(" + type + ")" : "ForwardRef");
            return type;
          case REACT_MEMO_TYPE:
            return innerType = type.displayName || null, null !== innerType ? innerType : getComponentNameFromType(type.type) || "Memo";
          case REACT_LAZY_TYPE:
            innerType = type._payload;
            type = type._init;
            try {
              return getComponentNameFromType(type(innerType));
            } catch (x) {
            }
        }
      return null;
    }
    var isArrayImpl = Array.isArray;
    var ReactSharedInternals = React.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    var ReactDOMSharedInternals = ReactDOM.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
    var sharedNotPendingObject = {
      pending: false,
      data: null,
      method: null,
      action: null
    };
    var valueStack = [];
    var index2 = -1;
    function createCursor(defaultValue) {
      return { current: defaultValue };
    }
    function pop(cursor) {
      0 > index2 || (cursor.current = valueStack[index2], valueStack[index2] = null, index2--);
    }
    function push(cursor, value) {
      index2++;
      valueStack[index2] = cursor.current;
      cursor.current = value;
    }
    var contextStackCursor = createCursor(null);
    var contextFiberStackCursor = createCursor(null);
    var rootInstanceStackCursor = createCursor(null);
    var hostTransitionProviderCursor = createCursor(null);
    function pushHostContainer(fiber, nextRootInstance) {
      push(rootInstanceStackCursor, nextRootInstance);
      push(contextFiberStackCursor, fiber);
      push(contextStackCursor, null);
      switch (nextRootInstance.nodeType) {
        case 9:
        case 11:
          fiber = (fiber = nextRootInstance.documentElement) ? (fiber = fiber.namespaceURI) ? getOwnHostContext(fiber) : 0 : 0;
          break;
        default:
          if (fiber = nextRootInstance.tagName, nextRootInstance = nextRootInstance.namespaceURI)
            nextRootInstance = getOwnHostContext(nextRootInstance), fiber = getChildHostContextProd(nextRootInstance, fiber);
          else
            switch (fiber) {
              case "svg":
                fiber = 1;
                break;
              case "math":
                fiber = 2;
                break;
              default:
                fiber = 0;
            }
      }
      pop(contextStackCursor);
      push(contextStackCursor, fiber);
    }
    function popHostContainer() {
      pop(contextStackCursor);
      pop(contextFiberStackCursor);
      pop(rootInstanceStackCursor);
    }
    function pushHostContext(fiber) {
      var stateHook = fiber.memoizedState;
      null !== stateHook && (HostTransitionContext._currentValue = stateHook.memoizedState, push(hostTransitionProviderCursor, fiber));
      stateHook = contextStackCursor.current;
      var JSCompiler_inline_result = getChildHostContextProd(stateHook, fiber.type);
      stateHook !== JSCompiler_inline_result && (push(contextFiberStackCursor, fiber), push(contextStackCursor, JSCompiler_inline_result));
    }
    function popHostContext(fiber) {
      contextFiberStackCursor.current === fiber && (pop(contextStackCursor), pop(contextFiberStackCursor));
      hostTransitionProviderCursor.current === fiber && (pop(hostTransitionProviderCursor), HostTransitionContext._currentValue = sharedNotPendingObject);
    }
    var prefix;
    var suffix;
    function describeBuiltInComponentFrame(name) {
      if (void 0 === prefix)
        try {
          throw Error();
        } catch (x) {
          var match = x.stack.trim().match(/\n( *(at )?)/);
          prefix = match && match[1] || "";
          suffix = -1 < x.stack.indexOf("\n    at") ? " (<anonymous>)" : -1 < x.stack.indexOf("@") ? "@unknown:0:0" : "";
        }
      return "\n" + prefix + name + suffix;
    }
    var reentry = false;
    function describeNativeComponentFrame(fn, construct) {
      if (!fn || reentry) return "";
      reentry = true;
      var previousPrepareStackTrace = Error.prepareStackTrace;
      Error.prepareStackTrace = void 0;
      try {
        var RunInRootFrame = {
          DetermineComponentFrameRoot: function() {
            try {
              if (construct) {
                var Fake = function() {
                  throw Error();
                };
                Object.defineProperty(Fake.prototype, "props", {
                  set: function() {
                    throw Error();
                  }
                });
                if ("object" === typeof Reflect && Reflect.construct) {
                  try {
                    Reflect.construct(Fake, []);
                  } catch (x) {
                    var control = x;
                  }
                  Reflect.construct(fn, [], Fake);
                } else {
                  try {
                    Fake.call();
                  } catch (x$1) {
                    control = x$1;
                  }
                  Fake = false;
                  try {
                    var prevProps = Object.getOwnPropertyDescriptor(
                      fn.prototype,
                      "props"
                    );
                    Object.defineProperty(fn.prototype, "props", {
                      configurable: true,
                      set: function() {
                        throw Error();
                      }
                    });
                    Fake = true;
                    new fn();
                  } finally {
                    Fake && (void 0 !== prevProps ? Object.defineProperty(fn.prototype, "props", prevProps) : delete fn.prototype.props);
                  }
                }
              } else {
                try {
                  throw Error();
                } catch (x$2) {
                  control = x$2;
                }
                (Fake = fn()) && "function" === typeof Fake.catch && Fake.catch(function() {
                });
              }
            } catch (sample) {
              if (sample && control && "string" === typeof sample.stack)
                return [sample.stack, control.stack];
            }
            return [null, null];
          }
        };
        RunInRootFrame.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
        var namePropDescriptor = Object.getOwnPropertyDescriptor(
          RunInRootFrame.DetermineComponentFrameRoot,
          "name"
        );
        namePropDescriptor && namePropDescriptor.configurable && Object.defineProperty(
          RunInRootFrame.DetermineComponentFrameRoot,
          "name",
          { value: "DetermineComponentFrameRoot" }
        );
        var _RunInRootFrame$Deter = RunInRootFrame.DetermineComponentFrameRoot(), sampleStack = _RunInRootFrame$Deter[0], controlStack = _RunInRootFrame$Deter[1];
        if (sampleStack && controlStack) {
          var sampleLines = sampleStack.split("\n"), controlLines = controlStack.split("\n");
          for (namePropDescriptor = RunInRootFrame = 0; RunInRootFrame < sampleLines.length && !sampleLines[RunInRootFrame].includes("DetermineComponentFrameRoot"); )
            RunInRootFrame++;
          for (; namePropDescriptor < controlLines.length && !controlLines[namePropDescriptor].includes(
            "DetermineComponentFrameRoot"
          ); )
            namePropDescriptor++;
          if (RunInRootFrame === sampleLines.length || namePropDescriptor === controlLines.length)
            for (RunInRootFrame = sampleLines.length - 1, namePropDescriptor = controlLines.length - 1; 1 <= RunInRootFrame && 0 <= namePropDescriptor && sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]; )
              namePropDescriptor--;
          for (; 1 <= RunInRootFrame && 0 <= namePropDescriptor; RunInRootFrame--, namePropDescriptor--)
            if (sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
              if (1 !== RunInRootFrame || 1 !== namePropDescriptor) {
                do
                  if (RunInRootFrame--, namePropDescriptor--, 0 > namePropDescriptor || sampleLines[RunInRootFrame] !== controlLines[namePropDescriptor]) {
                    var frame = "\n" + sampleLines[RunInRootFrame].replace(" at new ", " at ");
                    fn.displayName && frame.includes("<anonymous>") && (frame = frame.replace("<anonymous>", fn.displayName));
                    return frame;
                  }
                while (1 <= RunInRootFrame && 0 <= namePropDescriptor);
              }
              break;
            }
        }
      } finally {
        reentry = false, Error.prepareStackTrace = previousPrepareStackTrace;
      }
      return (previousPrepareStackTrace = fn ? fn.displayName || fn.name : "") ? describeBuiltInComponentFrame(previousPrepareStackTrace) : "";
    }
    function describeFiber(fiber, childFiber) {
      switch (fiber.tag) {
        case 26:
        case 27:
        case 5:
          return describeBuiltInComponentFrame(fiber.type);
        case 16:
          return describeBuiltInComponentFrame("Lazy");
        case 13:
          return fiber.child !== childFiber && null !== childFiber ? describeBuiltInComponentFrame("Suspense Fallback") : describeBuiltInComponentFrame("Suspense");
        case 19:
          return describeBuiltInComponentFrame("SuspenseList");
        case 0:
        case 15:
          return describeNativeComponentFrame(fiber.type, false);
        case 11:
          return describeNativeComponentFrame(fiber.type.render, false);
        case 1:
          return describeNativeComponentFrame(fiber.type, true);
        case 31:
          return describeBuiltInComponentFrame("Activity");
        case 30:
          return describeBuiltInComponentFrame("ViewTransition");
        default:
          return "";
      }
    }
    function getStackByFiberInDevAndProd(workInProgress2) {
      try {
        var info = "", previous = null;
        do
          info += describeFiber(workInProgress2, previous), previous = workInProgress2, workInProgress2 = workInProgress2.return;
        while (workInProgress2);
        return info;
      } catch (x) {
        return "\nError generating stack: " + x.message + "\n" + x.stack;
      }
    }
    var hasOwnProperty = Object.prototype.hasOwnProperty;
    var scheduleCallback$3 = Scheduler.unstable_scheduleCallback;
    var cancelCallback$1 = Scheduler.unstable_cancelCallback;
    var shouldYield = Scheduler.unstable_shouldYield;
    var requestPaint = Scheduler.unstable_requestPaint;
    var now = Scheduler.unstable_now;
    var getCurrentPriorityLevel = Scheduler.unstable_getCurrentPriorityLevel;
    var ImmediatePriority = Scheduler.unstable_ImmediatePriority;
    var UserBlockingPriority = Scheduler.unstable_UserBlockingPriority;
    var NormalPriority$1 = Scheduler.unstable_NormalPriority;
    var LowPriority = Scheduler.unstable_LowPriority;
    var IdlePriority = Scheduler.unstable_IdlePriority;
    var log$1 = Scheduler.log;
    var unstable_setDisableYieldValue = Scheduler.unstable_setDisableYieldValue;
    var rendererID = null;
    var injectedHook = null;
    function setIsStrictModeForDevtools(newIsStrictMode) {
      "function" === typeof log$1 && unstable_setDisableYieldValue(newIsStrictMode);
      if (injectedHook && "function" === typeof injectedHook.setStrictMode)
        try {
          injectedHook.setStrictMode(rendererID, newIsStrictMode);
        } catch (err) {
        }
    }
    var clz32 = Math.clz32 ? Math.clz32 : clz32Fallback;
    var log = Math.log;
    var LN2 = Math.LN2;
    function clz32Fallback(x) {
      x >>>= 0;
      return 0 === x ? 32 : 31 - (log(x) / LN2 | 0) | 0;
    }
    var nextTransitionUpdateLane = 256;
    var nextTransitionDeferredLane = 262144;
    var nextRetryLane = 4194304;
    function getHighestPriorityLanes(lanes) {
      var pendingSyncLanes = lanes & 42;
      if (0 !== pendingSyncLanes) return pendingSyncLanes;
      switch (lanes & -lanes) {
        case 1:
          return 1;
        case 2:
          return 2;
        case 4:
          return 4;
        case 8:
          return 8;
        case 16:
          return 16;
        case 32:
          return 32;
        case 64:
          return 64;
        case 128:
          return 128;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
          return lanes & -lanes;
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return lanes & 3932160;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return lanes & 62914560;
        case 67108864:
          return 67108864;
        case 134217728:
          return 134217728;
        case 268435456:
          return 268435456;
        case 536870912:
          return 536870912;
        case 1073741824:
          return 0;
        default:
          return lanes;
      }
    }
    function getNextLanes(root2, wipLanes, rootHasPendingCommit) {
      var pendingLanes = root2.pendingLanes;
      if (0 === pendingLanes) return 0;
      var nextLanes = 0, suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes;
      root2 = root2.warmLanes;
      var nonIdlePendingLanes = pendingLanes & 134217727;
      0 !== nonIdlePendingLanes ? (pendingLanes = nonIdlePendingLanes & ~suspendedLanes, 0 !== pendingLanes ? nextLanes = getHighestPriorityLanes(pendingLanes) : (pingedLanes &= nonIdlePendingLanes, 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = nonIdlePendingLanes & ~root2, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))))) : (nonIdlePendingLanes = pendingLanes & ~suspendedLanes, 0 !== nonIdlePendingLanes ? nextLanes = getHighestPriorityLanes(nonIdlePendingLanes) : 0 !== pingedLanes ? nextLanes = getHighestPriorityLanes(pingedLanes) : rootHasPendingCommit || (rootHasPendingCommit = pendingLanes & ~root2, 0 !== rootHasPendingCommit && (nextLanes = getHighestPriorityLanes(rootHasPendingCommit))));
      return 0 === nextLanes ? 0 : 0 !== wipLanes && wipLanes !== nextLanes && 0 === (wipLanes & suspendedLanes) && (suspendedLanes = nextLanes & -nextLanes, rootHasPendingCommit = wipLanes & -wipLanes, suspendedLanes >= rootHasPendingCommit || 32 === suspendedLanes && 0 !== (rootHasPendingCommit & 4194048)) ? wipLanes : nextLanes;
    }
    function checkIfRootIsPrerendering(root2, renderLanes2) {
      return 0 === (root2.pendingLanes & ~(root2.suspendedLanes & ~root2.pingedLanes) & renderLanes2);
    }
    function getEntangledLanes(root2, renderLanes2) {
      0 !== (renderLanes2 & 8) && (renderLanes2 |= renderLanes2 & 32);
      var allEntangledLanes = root2.entangledLanes;
      if (0 !== allEntangledLanes)
        for (root2 = root2.entanglements, allEntangledLanes &= renderLanes2; 0 < allEntangledLanes; ) {
          var index$4 = 31 - clz32(allEntangledLanes), lane = 1 << index$4;
          renderLanes2 |= root2[index$4];
          allEntangledLanes &= ~lane;
        }
      return renderLanes2;
    }
    function computeExpirationTime(lane, currentTime) {
      switch (lane) {
        case 1:
        case 2:
        case 4:
        case 8:
        case 64:
          return currentTime + 250;
        case 16:
        case 32:
        case 128:
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
          return currentTime + 5e3;
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          return -1;
        case 67108864:
        case 134217728:
        case 268435456:
        case 536870912:
        case 1073741824:
          return -1;
        default:
          return -1;
      }
    }
    function claimNextRetryLane() {
      var lane = nextRetryLane;
      nextRetryLane <<= 1;
      0 === (nextRetryLane & 62914560) && (nextRetryLane = 4194304);
      return lane;
    }
    function createLaneMap(initial) {
      for (var laneMap = [], i = 0; 31 > i; i++) laneMap.push(initial);
      return laneMap;
    }
    function markRootUpdated$1(root2, updateLane) {
      root2.pendingLanes |= updateLane;
      268435456 !== updateLane && (root2.suspendedLanes = 0, root2.pingedLanes = 0, root2.warmLanes = 0);
    }
    function markRootFinished(root2, finishedLanes, remainingLanes, spawnedLane, updatedLanes, suspendedRetryLanes) {
      var previouslyPendingLanes = root2.pendingLanes;
      root2.pendingLanes = remainingLanes;
      root2.suspendedLanes = 0;
      root2.pingedLanes = 0;
      root2.warmLanes = 0;
      root2.expiredLanes &= remainingLanes;
      root2.entangledLanes &= remainingLanes;
      root2.errorRecoveryDisabledLanes &= remainingLanes;
      root2.shellSuspendCounter = 0;
      var entanglements = root2.entanglements, expirationTimes = root2.expirationTimes, hiddenUpdates = root2.hiddenUpdates;
      for (remainingLanes = previouslyPendingLanes & ~remainingLanes; 0 < remainingLanes; ) {
        var index$7 = 31 - clz32(remainingLanes), lane = 1 << index$7;
        entanglements[index$7] = 0;
        expirationTimes[index$7] = -1;
        var hiddenUpdatesForLane = hiddenUpdates[index$7];
        if (null !== hiddenUpdatesForLane)
          for (hiddenUpdates[index$7] = null, index$7 = 0; index$7 < hiddenUpdatesForLane.length; index$7++) {
            var update = hiddenUpdatesForLane[index$7];
            null !== update && (update.lane &= -536870913);
          }
        remainingLanes &= ~lane;
      }
      0 !== spawnedLane && markSpawnedDeferredLane(root2, spawnedLane, 0);
      0 !== suspendedRetryLanes && 0 === updatedLanes && 0 !== root2.tag && (root2.suspendedLanes |= suspendedRetryLanes & ~(previouslyPendingLanes & ~finishedLanes));
    }
    function markSpawnedDeferredLane(root2, spawnedLane, entangledLanes) {
      root2.pendingLanes |= spawnedLane;
      root2.suspendedLanes &= ~spawnedLane;
      var spawnedLaneIndex = 31 - clz32(spawnedLane);
      root2.entangledLanes |= spawnedLane;
      root2.entanglements[spawnedLaneIndex] = root2.entanglements[spawnedLaneIndex] | 1073741824 | entangledLanes & 261930;
    }
    function markRootEntangled(root2, entangledLanes) {
      var rootEntangledLanes = root2.entangledLanes |= entangledLanes;
      for (root2 = root2.entanglements; rootEntangledLanes; ) {
        var index$8 = 31 - clz32(rootEntangledLanes), lane = 1 << index$8;
        lane & entangledLanes | root2[index$8] & entangledLanes && (root2[index$8] |= entangledLanes);
        rootEntangledLanes &= ~lane;
      }
    }
    function getBumpedLaneForHydration(root2, renderLanes2) {
      var renderLane = renderLanes2 & -renderLanes2;
      renderLane = 0 !== (renderLane & 42) ? 1 : getBumpedLaneForHydrationByLane(renderLane);
      return 0 !== (renderLane & (root2.suspendedLanes | renderLanes2)) ? 0 : renderLane;
    }
    function getBumpedLaneForHydrationByLane(lane) {
      switch (lane) {
        case 2:
          lane = 1;
          break;
        case 8:
          lane = 4;
          break;
        case 32:
          lane = 16;
          break;
        case 256:
        case 512:
        case 1024:
        case 2048:
        case 4096:
        case 8192:
        case 16384:
        case 32768:
        case 65536:
        case 131072:
        case 262144:
        case 524288:
        case 1048576:
        case 2097152:
        case 4194304:
        case 8388608:
        case 16777216:
        case 33554432:
          lane = 128;
          break;
        case 268435456:
          lane = 134217728;
          break;
        default:
          lane = 0;
      }
      return lane;
    }
    function lanesToEventPriority(lanes) {
      lanes &= -lanes;
      return 2 < lanes ? 8 < lanes ? 0 !== (lanes & 134217727) ? 32 : 268435456 : 8 : 2;
    }
    function resolveUpdatePriority() {
      var updatePriority = ReactDOMSharedInternals.p;
      if (0 !== updatePriority) return updatePriority;
      updatePriority = window.event;
      return void 0 === updatePriority ? 32 : getEventPriority(updatePriority.type);
    }
    function runWithPriority(priority, fn) {
      var previousPriority = ReactDOMSharedInternals.p;
      try {
        return ReactDOMSharedInternals.p = priority, fn();
      } finally {
        ReactDOMSharedInternals.p = previousPriority;
      }
    }
    var randomKey = Math.random().toString(36).slice(2);
    var internalInstanceKey = "__reactFiber$" + randomKey;
    var internalPropsKey = "__reactProps$" + randomKey;
    var internalContainerInstanceKey = "__reactContainer$" + randomKey;
    var internalEventHandlersKey = "__reactEvents$" + randomKey;
    var internalEventHandlerListenersKey = "__reactListeners$" + randomKey;
    var internalEventHandlesSetKey = "__reactHandles$" + randomKey;
    var internalRootNodeResourcesKey = "__reactResources$" + randomKey;
    var internalHoistableMarker = "__reactMarker$" + randomKey;
    var internalLoadPendingKey = "__reactLoad$" + randomKey;
    function detachDeletedInstance(node) {
      delete node[internalInstanceKey];
      delete node[internalPropsKey];
      delete node[internalEventHandlerListenersKey];
      delete node[internalEventHandlesSetKey];
    }
    function getClosestInstanceFromNode(targetNode) {
      var targetInst;
      if (targetInst = targetNode[internalInstanceKey]) return targetInst;
      for (var parentNode = targetNode.parentNode; parentNode; ) {
        if (targetInst = parentNode[internalContainerInstanceKey] || parentNode[internalInstanceKey]) {
          parentNode = targetInst.alternate;
          if (null !== targetInst.child || null !== parentNode && null !== parentNode.child)
            for (targetNode = getParentHydrationBoundary(targetNode); null !== targetNode; ) {
              if (parentNode = targetNode[internalInstanceKey]) return parentNode;
              targetNode = getParentHydrationBoundary(targetNode);
            }
          return targetInst;
        }
        targetNode = parentNode;
        parentNode = targetNode.parentNode;
      }
      return null;
    }
    function getInstanceFromNode(node) {
      if (node = node[internalInstanceKey] || node[internalContainerInstanceKey]) {
        var tag = node.tag;
        if (5 === tag || 6 === tag || 13 === tag || 31 === tag || 26 === tag || 27 === tag || 3 === tag)
          return node;
      }
      return null;
    }
    function getNodeFromInstance(inst) {
      var tag = inst.tag;
      if (5 === tag || 26 === tag || 27 === tag || 6 === tag) return inst.stateNode;
      throw Error(formatProdErrorMessage(33));
    }
    function getResourcesFromRoot(root2) {
      var resources = root2[internalRootNodeResourcesKey];
      resources || (resources = root2[internalRootNodeResourcesKey] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() });
      return resources;
    }
    function markNodeAsHoistable(node) {
      node[internalHoistableMarker] = true;
    }
    function clearPendingLoadOnNode(node) {
      node[internalLoadPendingKey] = void 0;
    }
    var allNativeEvents = /* @__PURE__ */ new Set();
    var registrationNameDependencies = {};
    function registerTwoPhaseEvent(registrationName, dependencies) {
      registerDirectEvent(registrationName, dependencies);
      registerDirectEvent(registrationName + "Capture", dependencies);
    }
    function registerDirectEvent(registrationName, dependencies) {
      registrationNameDependencies[registrationName] = dependencies;
      for (registrationName = 0; registrationName < dependencies.length; registrationName++)
        allNativeEvents.add(dependencies[registrationName]);
    }
    var VALID_ATTRIBUTE_NAME_REGEX = RegExp(
      "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
    );
    var illegalAttributeNameCache = {};
    var validatedAttributeNameCache = {};
    function isAttributeNameSafe(attributeName) {
      if (hasOwnProperty.call(validatedAttributeNameCache, attributeName))
        return true;
      if (hasOwnProperty.call(illegalAttributeNameCache, attributeName)) return false;
      if (VALID_ATTRIBUTE_NAME_REGEX.test(attributeName))
        return validatedAttributeNameCache[attributeName] = true;
      illegalAttributeNameCache[attributeName] = true;
      return false;
    }
    var viewTransitionMutationContext = false;
    function pushMutationContext() {
      var prev2 = viewTransitionMutationContext;
      viewTransitionMutationContext = false;
      return prev2;
    }
    function setValueForAttribute(node, name, value) {
      if (isAttributeNameSafe(name))
        if (null === value) node.removeAttribute(name);
        else {
          switch (typeof value) {
            case "undefined":
            case "function":
            case "symbol":
              node.removeAttribute(name);
              return;
            case "boolean":
              var prefix$10 = name.toLowerCase().slice(0, 5);
              if ("data-" !== prefix$10 && "aria-" !== prefix$10) {
                node.removeAttribute(name);
                return;
              }
          }
          node.setAttribute(name, value);
        }
    }
    function setValueForKnownAttribute(node, name, value) {
      if (null === value) node.removeAttribute(name);
      else {
        switch (typeof value) {
          case "undefined":
          case "function":
          case "symbol":
          case "boolean":
            node.removeAttribute(name);
            return;
        }
        node.setAttribute(name, value);
      }
    }
    function setValueForNamespacedAttribute(node, namespace, name, value) {
      if (null === value) node.removeAttribute(name);
      else {
        switch (typeof value) {
          case "undefined":
          case "function":
          case "symbol":
          case "boolean":
            node.removeAttribute(name);
            return;
        }
        node.setAttributeNS(namespace, name, value);
      }
    }
    function getToStringValue(value) {
      switch (typeof value) {
        case "bigint":
        case "boolean":
        case "number":
        case "string":
        case "undefined":
          return value;
        case "object":
          return value;
        default:
          return "";
      }
    }
    function isCheckable(elem) {
      var type = elem.type;
      return (elem = elem.nodeName) && "input" === elem.toLowerCase() && ("checkbox" === type || "radio" === type);
    }
    function trackValueOnNode(node, valueField, currentValue) {
      var descriptor = Object.getOwnPropertyDescriptor(
        node.constructor.prototype,
        valueField
      );
      if (!node.hasOwnProperty(valueField) && "undefined" !== typeof descriptor && "function" === typeof descriptor.get && "function" === typeof descriptor.set) {
        var get = descriptor.get, set = descriptor.set;
        Object.defineProperty(node, valueField, {
          configurable: true,
          get: function() {
            return get.call(this);
          },
          set: function(value) {
            currentValue = "" + value;
            set.call(this, value);
          }
        });
        Object.defineProperty(node, valueField, {
          enumerable: descriptor.enumerable
        });
        return {
          getValue: function() {
            return currentValue;
          },
          setValue: function(value) {
            currentValue = "" + value;
          },
          stopTracking: function() {
            node._valueTracker = null;
            delete node[valueField];
          }
        };
      }
    }
    function track(node) {
      if (!node._valueTracker) {
        var valueField = isCheckable(node) ? "checked" : "value";
        node._valueTracker = trackValueOnNode(
          node,
          valueField,
          "" + node[valueField]
        );
      }
    }
    function updateValueIfChanged(node) {
      if (!node) return false;
      var tracker = node._valueTracker;
      if (!tracker) return true;
      var lastValue = tracker.getValue();
      var value = "";
      node && (value = isCheckable(node) ? node.checked ? "true" : "false" : node.value);
      node = value;
      return node !== lastValue ? (tracker.setValue(node), true) : false;
    }
    var escapeSelectorAttributeValueInsideDoubleQuotesRegex = /[\n"\\]/g;
    function escapeSelectorAttributeValueInsideDoubleQuotes(value) {
      return value.replace(
        escapeSelectorAttributeValueInsideDoubleQuotesRegex,
        function(ch) {
          return "\\" + ch.charCodeAt(0).toString(16) + " ";
        }
      );
    }
    function updateInput(element, value, defaultValue, lastDefaultValue, checked, defaultChecked, type, name) {
      element.name = "";
      null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type ? element.type = type : element.removeAttribute("type");
      if (null != value)
        if ("number" === type) {
          if (0 === value && "" === element.value || element.value != value)
            element.value = "" + getToStringValue(value);
        } else
          element.value !== "" + getToStringValue(value) && (element.value = "" + getToStringValue(value));
      else
        "submit" !== type && "reset" !== type || element.removeAttribute("value");
      null != value ? "number" === type && element.value == value ? setDefaultValue(element, getToStringValue(element.value)) : setDefaultValue(element, getToStringValue(value)) : null != defaultValue ? setDefaultValue(element, getToStringValue(defaultValue)) : null != lastDefaultValue && element.removeAttribute("value");
      null == checked && null != defaultChecked && (element.defaultChecked = !!defaultChecked);
      null != checked && (element.checked = checked && "function" !== typeof checked && "symbol" !== typeof checked);
      null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name ? element.name = "" + getToStringValue(name) : element.removeAttribute("name");
    }
    function initInput(element, value, defaultValue, checked, defaultChecked, type, name, isHydrating2) {
      null != type && "function" !== typeof type && "symbol" !== typeof type && "boolean" !== typeof type && (element.type = type);
      if (null != value || null != defaultValue) {
        if (!("submit" !== type && "reset" !== type || void 0 !== value && null !== value)) {
          track(element);
          return;
        }
        defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
        value = null != value ? "" + getToStringValue(value) : defaultValue;
        isHydrating2 || value === element.value || (element.value = value);
        element.defaultValue = value;
      }
      checked = null != checked ? checked : defaultChecked;
      checked = "function" !== typeof checked && "symbol" !== typeof checked && !!checked;
      element.checked = isHydrating2 ? element.checked : !!checked;
      element.defaultChecked = !!checked;
      null != name && "function" !== typeof name && "symbol" !== typeof name && "boolean" !== typeof name && (element.name = name);
      track(element);
    }
    function setDefaultValue(node, value) {
      node.defaultValue !== "" + value && (node.defaultValue = "" + value);
    }
    function updateOptions(node, multiple, propValue, setDefaultSelected) {
      node = node.options;
      if (multiple) {
        multiple = {};
        for (var i = 0; i < propValue.length; i++)
          multiple["$" + propValue[i]] = true;
        for (propValue = 0; propValue < node.length; propValue++)
          i = multiple.hasOwnProperty("$" + node[propValue].value), node[propValue].selected !== i && (node[propValue].selected = i), i && setDefaultSelected && (node[propValue].defaultSelected = true);
      } else {
        propValue = "" + getToStringValue(propValue);
        multiple = null;
        for (i = 0; i < node.length; i++) {
          if (node[i].value === propValue) {
            node[i].selected = true;
            setDefaultSelected && (node[i].defaultSelected = true);
            return;
          }
          null !== multiple || node[i].disabled || (multiple = node[i]);
        }
        null !== multiple && (multiple.selected = true);
      }
    }
    function updateTextarea(element, value, defaultValue) {
      if (null != value && (value = "" + getToStringValue(value), value !== element.value && (element.value = value), null == defaultValue)) {
        element.defaultValue !== value && (element.defaultValue = value);
        return;
      }
      element.defaultValue = null != defaultValue ? "" + getToStringValue(defaultValue) : "";
    }
    function initTextarea(element, value, defaultValue, children) {
      if (null == value) {
        if (null != children) {
          if (null != defaultValue) throw Error(formatProdErrorMessage(92));
          if (isArrayImpl(children)) {
            if (1 < children.length) throw Error(formatProdErrorMessage(93));
            children = children[0];
          }
          defaultValue = children;
        }
        null == defaultValue && (defaultValue = "");
        value = defaultValue;
      }
      defaultValue = getToStringValue(value);
      element.defaultValue = defaultValue;
      children = element.textContent;
      children === defaultValue && "" !== children && null !== children && (element.value = children);
      track(element);
    }
    function setTextContent(node, text) {
      if (text) {
        var firstChild = node.firstChild;
        if (firstChild && firstChild === node.lastChild && 3 === firstChild.nodeType) {
          firstChild.nodeValue = text;
          return;
        }
      }
      node.textContent = text;
    }
    var unitlessNumbers = new Set(
      "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
        " "
      )
    );
    function setValueForStyle(style2, styleName, value) {
      var isCustomProperty = 0 === styleName.indexOf("--");
      null == value || "boolean" === typeof value || "" === value ? isCustomProperty ? style2.setProperty(styleName, "") : "float" === styleName ? style2.cssFloat = "" : style2[styleName] = "" : isCustomProperty ? style2.setProperty(styleName, value) : "number" !== typeof value || 0 === value || unitlessNumbers.has(styleName) ? "float" === styleName ? style2.cssFloat = value : style2[styleName] = ("" + value).trim() : style2[styleName] = value + "px";
    }
    function setValueForStyles(node, styles, prevStyles) {
      if (null != styles && "object" !== typeof styles)
        throw Error(formatProdErrorMessage(62));
      node = node.style;
      if (null != prevStyles) {
        for (var styleName in prevStyles)
          !prevStyles.hasOwnProperty(styleName) || null != styles && styles.hasOwnProperty(styleName) || (0 === styleName.indexOf("--") ? node.setProperty(styleName, "") : "float" === styleName ? node.cssFloat = "" : node[styleName] = "", viewTransitionMutationContext = true);
        for (var styleName$16 in styles)
          styleName = styles[styleName$16], styles.hasOwnProperty(styleName$16) && prevStyles[styleName$16] !== styleName && (setValueForStyle(node, styleName$16, styleName), viewTransitionMutationContext = true);
      } else
        for (var styleName$17 in styles)
          styles.hasOwnProperty(styleName$17) && setValueForStyle(node, styleName$17, styles[styleName$17]);
    }
    function isCustomElement(tagName) {
      if (-1 === tagName.indexOf("-")) return false;
      switch (tagName) {
        case "annotation-xml":
        case "color-profile":
        case "font-face":
        case "font-face-src":
        case "font-face-uri":
        case "font-face-format":
        case "font-face-name":
        case "missing-glyph":
          return false;
        default:
          return true;
      }
    }
    var aliases = /* @__PURE__ */ new Map([
      ["acceptCharset", "accept-charset"],
      ["htmlFor", "for"],
      ["httpEquiv", "http-equiv"],
      ["crossOrigin", "crossorigin"],
      ["accentHeight", "accent-height"],
      ["alignmentBaseline", "alignment-baseline"],
      ["arabicForm", "arabic-form"],
      ["baselineShift", "baseline-shift"],
      ["capHeight", "cap-height"],
      ["clipPath", "clip-path"],
      ["clipRule", "clip-rule"],
      ["colorInterpolation", "color-interpolation"],
      ["colorInterpolationFilters", "color-interpolation-filters"],
      ["colorProfile", "color-profile"],
      ["colorRendering", "color-rendering"],
      ["dominantBaseline", "dominant-baseline"],
      ["enableBackground", "enable-background"],
      ["fillOpacity", "fill-opacity"],
      ["fillRule", "fill-rule"],
      ["floodColor", "flood-color"],
      ["floodOpacity", "flood-opacity"],
      ["fontFamily", "font-family"],
      ["fontSize", "font-size"],
      ["fontSizeAdjust", "font-size-adjust"],
      ["fontStretch", "font-stretch"],
      ["fontStyle", "font-style"],
      ["fontVariant", "font-variant"],
      ["fontWeight", "font-weight"],
      ["glyphName", "glyph-name"],
      ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
      ["glyphOrientationVertical", "glyph-orientation-vertical"],
      ["horizAdvX", "horiz-adv-x"],
      ["horizOriginX", "horiz-origin-x"],
      ["imageRendering", "image-rendering"],
      ["letterSpacing", "letter-spacing"],
      ["lightingColor", "lighting-color"],
      ["markerEnd", "marker-end"],
      ["markerMid", "marker-mid"],
      ["markerStart", "marker-start"],
      ["maskType", "mask-type"],
      ["overlinePosition", "overline-position"],
      ["overlineThickness", "overline-thickness"],
      ["paintOrder", "paint-order"],
      ["panose-1", "panose-1"],
      ["pointerEvents", "pointer-events"],
      ["renderingIntent", "rendering-intent"],
      ["shapeRendering", "shape-rendering"],
      ["stopColor", "stop-color"],
      ["stopOpacity", "stop-opacity"],
      ["strikethroughPosition", "strikethrough-position"],
      ["strikethroughThickness", "strikethrough-thickness"],
      ["strokeDasharray", "stroke-dasharray"],
      ["strokeDashoffset", "stroke-dashoffset"],
      ["strokeLinecap", "stroke-linecap"],
      ["strokeLinejoin", "stroke-linejoin"],
      ["strokeMiterlimit", "stroke-miterlimit"],
      ["strokeOpacity", "stroke-opacity"],
      ["strokeWidth", "stroke-width"],
      ["textAnchor", "text-anchor"],
      ["textDecoration", "text-decoration"],
      ["textRendering", "text-rendering"],
      ["transformOrigin", "transform-origin"],
      ["underlinePosition", "underline-position"],
      ["underlineThickness", "underline-thickness"],
      ["unicodeBidi", "unicode-bidi"],
      ["unicodeRange", "unicode-range"],
      ["unitsPerEm", "units-per-em"],
      ["vAlphabetic", "v-alphabetic"],
      ["vHanging", "v-hanging"],
      ["vIdeographic", "v-ideographic"],
      ["vMathematical", "v-mathematical"],
      ["vectorEffect", "vector-effect"],
      ["vertAdvY", "vert-adv-y"],
      ["vertOriginX", "vert-origin-x"],
      ["vertOriginY", "vert-origin-y"],
      ["wordSpacing", "word-spacing"],
      ["writingMode", "writing-mode"],
      ["xmlnsXlink", "xmlns:xlink"],
      ["xHeight", "x-height"]
    ]);
    var isJavaScriptProtocol = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
    function sanitizeURL(url) {
      return isJavaScriptProtocol.test("" + url) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : url;
    }
    function noop$1() {
    }
    var currentReplayingEvent = null;
    function getEventTarget(nativeEvent) {
      nativeEvent = nativeEvent.target || nativeEvent.srcElement || window;
      nativeEvent.correspondingUseElement && (nativeEvent = nativeEvent.correspondingUseElement);
      return 3 === nativeEvent.nodeType ? nativeEvent.parentNode : nativeEvent;
    }
    var restoreTarget = null;
    var restoreQueue = null;
    function restoreStateOfTarget(target) {
      var internalInstance = getInstanceFromNode(target);
      if (internalInstance && (target = internalInstance.stateNode)) {
        var props = target[internalPropsKey] || null;
        a: switch (target = internalInstance.stateNode, internalInstance.type) {
          case "input":
            updateInput(
              target,
              props.value,
              props.defaultValue,
              props.defaultValue,
              props.checked,
              props.defaultChecked,
              props.type,
              props.name
            );
            internalInstance = props.name;
            if ("radio" === props.type && null != internalInstance) {
              for (props = target; props.parentNode; ) props = props.parentNode;
              props = props.querySelectorAll(
                'input[name="' + escapeSelectorAttributeValueInsideDoubleQuotes(
                  "" + internalInstance
                ) + '"][type="radio"]'
              );
              for (internalInstance = 0; internalInstance < props.length; internalInstance++) {
                var otherNode = props[internalInstance];
                if (otherNode !== target && otherNode.form === target.form) {
                  var otherProps = otherNode[internalPropsKey] || null;
                  if (!otherProps) throw Error(formatProdErrorMessage(90));
                  updateInput(
                    otherNode,
                    otherProps.value,
                    otherProps.defaultValue,
                    otherProps.defaultValue,
                    otherProps.checked,
                    otherProps.defaultChecked,
                    otherProps.type,
                    otherProps.name
                  );
                }
              }
              for (internalInstance = 0; internalInstance < props.length; internalInstance++)
                otherNode = props[internalInstance], otherNode.form === target.form && updateValueIfChanged(otherNode);
            }
            break a;
          case "textarea":
            updateTextarea(target, props.value, props.defaultValue);
            break a;
          case "select":
            internalInstance = props.value, null != internalInstance && updateOptions(target, !!props.multiple, internalInstance, false);
        }
      }
    }
    var isInsideEventHandler = false;
    function batchedUpdates$1(fn, a, b) {
      if (isInsideEventHandler) return fn(a, b);
      isInsideEventHandler = true;
      try {
        var JSCompiler_inline_result = fn(a);
        return JSCompiler_inline_result;
      } finally {
        if (isInsideEventHandler = false, null !== restoreTarget || null !== restoreQueue) {
          if (flushSyncWork$1(), restoreTarget && (a = restoreTarget, fn = restoreQueue, restoreQueue = restoreTarget = null, restoreStateOfTarget(a), fn))
            for (a = 0; a < fn.length; a++) restoreStateOfTarget(fn[a]);
        }
      }
    }
    function getListener(inst, registrationName) {
      var stateNode = inst.stateNode;
      if (null === stateNode) return null;
      var props = stateNode[internalPropsKey] || null;
      if (null === props) return null;
      stateNode = props[registrationName];
      a: switch (registrationName) {
        case "onClick":
        case "onClickCapture":
        case "onDoubleClick":
        case "onDoubleClickCapture":
        case "onMouseDown":
        case "onMouseDownCapture":
        case "onMouseMove":
        case "onMouseMoveCapture":
        case "onMouseUp":
        case "onMouseUpCapture":
        case "onMouseEnter":
          (props = !props.disabled) || (inst = inst.type, props = !("button" === inst || "input" === inst || "select" === inst || "textarea" === inst));
          inst = !props;
          break a;
        default:
          inst = false;
      }
      if (inst) return null;
      if (stateNode && "function" !== typeof stateNode)
        throw Error(
          formatProdErrorMessage(231, registrationName, typeof stateNode)
        );
      return stateNode;
    }
    var canUseDOM = !("undefined" === typeof window || "undefined" === typeof window.document || "undefined" === typeof window.document.createElement);
    var passiveBrowserEventsSupported = false;
    if (canUseDOM)
      try {
        options = {};
        Object.defineProperty(options, "passive", {
          get: function() {
            passiveBrowserEventsSupported = true;
          }
        });
        window.addEventListener("test", options, options);
        window.removeEventListener("test", options, options);
      } catch (e) {
        passiveBrowserEventsSupported = false;
      }
    var options;
    var root = null;
    var startText = null;
    var fallbackText = null;
    function getData() {
      if (fallbackText) return fallbackText;
      var start, startValue = startText, startLength = startValue.length, end, endValue = "value" in root ? root.value : root.textContent, endLength = endValue.length;
      for (start = 0; start < startLength && startValue[start] === endValue[start]; start++) ;
      var minEnd = startLength - start;
      for (end = 1; end <= minEnd && startValue[startLength - end] === endValue[endLength - end]; end++) ;
      return fallbackText = endValue.slice(start, 1 < end ? 1 - end : void 0);
    }
    function getEventCharCode(nativeEvent) {
      var keyCode = nativeEvent.keyCode;
      "charCode" in nativeEvent ? (nativeEvent = nativeEvent.charCode, 0 === nativeEvent && 13 === keyCode && (nativeEvent = 13)) : nativeEvent = keyCode;
      10 === nativeEvent && (nativeEvent = 13);
      return 32 <= nativeEvent || 13 === nativeEvent ? nativeEvent : 0;
    }
    function functionThatReturnsTrue() {
      return true;
    }
    function functionThatReturnsFalse() {
      return false;
    }
    function createSyntheticEvent(Interface) {
      function SyntheticBaseEvent(reactName, reactEventType, targetInst, nativeEvent, nativeEventTarget) {
        this._reactName = reactName;
        this._targetInst = targetInst;
        this.type = reactEventType;
        this.nativeEvent = nativeEvent;
        this.target = nativeEventTarget;
        this.currentTarget = null;
        for (var propName in Interface)
          Interface.hasOwnProperty(propName) && (reactName = Interface[propName], this[propName] = reactName ? reactName(nativeEvent) : nativeEvent[propName]);
        this.isDefaultPrevented = (null != nativeEvent.defaultPrevented ? nativeEvent.defaultPrevented : false === nativeEvent.returnValue) ? functionThatReturnsTrue : functionThatReturnsFalse;
        this.isPropagationStopped = functionThatReturnsFalse;
        return this;
      }
      assign(SyntheticBaseEvent.prototype, {
        preventDefault: function() {
          this.defaultPrevented = true;
          var event = this.nativeEvent;
          event && (event.preventDefault ? event.preventDefault() : "unknown" !== typeof event.returnValue && (event.returnValue = false), this.isDefaultPrevented = functionThatReturnsTrue);
        },
        stopPropagation: function() {
          var event = this.nativeEvent;
          event && (event.stopPropagation ? event.stopPropagation() : "unknown" !== typeof event.cancelBubble && (event.cancelBubble = true), this.isPropagationStopped = functionThatReturnsTrue);
        },
        persist: function() {
        },
        isPersistent: functionThatReturnsTrue
      });
      return SyntheticBaseEvent;
    }
    var EventInterface = {
      eventPhase: 0,
      bubbles: 0,
      cancelable: 0,
      timeStamp: function(event) {
        return event.timeStamp || Date.now();
      },
      defaultPrevented: 0,
      isTrusted: 0
    };
    var SyntheticEvent = createSyntheticEvent(EventInterface);
    var UIEventInterface = assign({}, EventInterface, { view: 0, detail: 0 });
    var SyntheticUIEvent = createSyntheticEvent(UIEventInterface);
    var lastMovementX;
    var lastMovementY;
    var lastMouseEvent;
    var MouseEventInterface = assign({}, UIEventInterface, {
      screenX: 0,
      screenY: 0,
      clientX: 0,
      clientY: 0,
      pageX: 0,
      pageY: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      getModifierState: getEventModifierState,
      button: 0,
      buttons: 0,
      relatedTarget: function(event) {
        return void 0 === event.relatedTarget ? event.fromElement === event.srcElement ? event.toElement : event.fromElement : event.relatedTarget;
      },
      movementX: function(event) {
        if ("movementX" in event) return event.movementX;
        event !== lastMouseEvent && (lastMouseEvent && "mousemove" === event.type ? (lastMovementX = event.screenX - lastMouseEvent.screenX, lastMovementY = event.screenY - lastMouseEvent.screenY) : lastMovementY = lastMovementX = 0, lastMouseEvent = event);
        return lastMovementX;
      },
      movementY: function(event) {
        return "movementY" in event ? event.movementY : lastMovementY;
      }
    });
    var SyntheticMouseEvent = createSyntheticEvent(MouseEventInterface);
    var DragEventInterface = assign({}, MouseEventInterface, { dataTransfer: 0 });
    var SyntheticDragEvent = createSyntheticEvent(DragEventInterface);
    var FocusEventInterface = assign({}, UIEventInterface, { relatedTarget: 0 });
    var SyntheticFocusEvent = createSyntheticEvent(FocusEventInterface);
    var AnimationEventInterface = assign({}, EventInterface, {
      animationName: 0,
      elapsedTime: 0,
      pseudoElement: 0
    });
    var SyntheticAnimationEvent = createSyntheticEvent(AnimationEventInterface);
    var ClipboardEventInterface = assign({}, EventInterface, {
      clipboardData: function(event) {
        return "clipboardData" in event ? event.clipboardData : window.clipboardData;
      }
    });
    var SyntheticClipboardEvent = createSyntheticEvent(ClipboardEventInterface);
    var CompositionEventInterface = assign({}, EventInterface, { data: 0 });
    var SyntheticCompositionEvent = createSyntheticEvent(CompositionEventInterface);
    var normalizeKey = {
      Esc: "Escape",
      Spacebar: " ",
      Left: "ArrowLeft",
      Up: "ArrowUp",
      Right: "ArrowRight",
      Down: "ArrowDown",
      Del: "Delete",
      Win: "OS",
      Menu: "ContextMenu",
      Apps: "ContextMenu",
      Scroll: "ScrollLock",
      MozPrintableKey: "Unidentified"
    };
    var translateToKey = {
      8: "Backspace",
      9: "Tab",
      12: "Clear",
      13: "Enter",
      16: "Shift",
      17: "Control",
      18: "Alt",
      19: "Pause",
      20: "CapsLock",
      27: "Escape",
      32: " ",
      33: "PageUp",
      34: "PageDown",
      35: "End",
      36: "Home",
      37: "ArrowLeft",
      38: "ArrowUp",
      39: "ArrowRight",
      40: "ArrowDown",
      45: "Insert",
      46: "Delete",
      112: "F1",
      113: "F2",
      114: "F3",
      115: "F4",
      116: "F5",
      117: "F6",
      118: "F7",
      119: "F8",
      120: "F9",
      121: "F10",
      122: "F11",
      123: "F12",
      144: "NumLock",
      145: "ScrollLock",
      224: "Meta"
    };
    var modifierKeyToProp = {
      Alt: "altKey",
      Control: "ctrlKey",
      Meta: "metaKey",
      Shift: "shiftKey"
    };
    function modifierStateGetter(keyArg) {
      var nativeEvent = this.nativeEvent;
      return nativeEvent.getModifierState ? nativeEvent.getModifierState(keyArg) : (keyArg = modifierKeyToProp[keyArg]) ? !!nativeEvent[keyArg] : false;
    }
    function getEventModifierState() {
      return modifierStateGetter;
    }
    var KeyboardEventInterface = assign({}, UIEventInterface, {
      key: function(nativeEvent) {
        if (nativeEvent.key) {
          var key = normalizeKey[nativeEvent.key] || nativeEvent.key;
          if ("Unidentified" !== key) return key;
        }
        return "keypress" === nativeEvent.type ? (nativeEvent = getEventCharCode(nativeEvent), 13 === nativeEvent ? "Enter" : String.fromCharCode(nativeEvent)) : "keydown" === nativeEvent.type || "keyup" === nativeEvent.type ? translateToKey[nativeEvent.keyCode] || "Unidentified" : "";
      },
      code: 0,
      location: 0,
      ctrlKey: 0,
      shiftKey: 0,
      altKey: 0,
      metaKey: 0,
      repeat: 0,
      locale: 0,
      getModifierState: getEventModifierState,
      charCode: function(event) {
        return "keypress" === event.type ? getEventCharCode(event) : 0;
      },
      keyCode: function(event) {
        return "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
      },
      which: function(event) {
        return "keypress" === event.type ? getEventCharCode(event) : "keydown" === event.type || "keyup" === event.type ? event.keyCode : 0;
      }
    });
    var SyntheticKeyboardEvent = createSyntheticEvent(KeyboardEventInterface);
    var PointerEventInterface = assign({}, MouseEventInterface, {
      pointerId: 0,
      width: 0,
      height: 0,
      pressure: 0,
      tangentialPressure: 0,
      tiltX: 0,
      tiltY: 0,
      twist: 0,
      pointerType: 0,
      isPrimary: 0
    });
    var SyntheticPointerEvent = createSyntheticEvent(PointerEventInterface);
    var SubmitEventInterface = assign({}, EventInterface, { submitter: 0 });
    var SyntheticSubmitEvent = createSyntheticEvent(SubmitEventInterface);
    var TouchEventInterface = assign({}, UIEventInterface, {
      touches: 0,
      targetTouches: 0,
      changedTouches: 0,
      altKey: 0,
      metaKey: 0,
      ctrlKey: 0,
      shiftKey: 0,
      getModifierState: getEventModifierState
    });
    var SyntheticTouchEvent = createSyntheticEvent(TouchEventInterface);
    var TransitionEventInterface = assign({}, EventInterface, {
      propertyName: 0,
      elapsedTime: 0,
      pseudoElement: 0
    });
    var SyntheticTransitionEvent = createSyntheticEvent(TransitionEventInterface);
    var WheelEventInterface = assign({}, MouseEventInterface, {
      deltaX: function(event) {
        return "deltaX" in event ? event.deltaX : "wheelDeltaX" in event ? -event.wheelDeltaX : 0;
      },
      deltaY: function(event) {
        return "deltaY" in event ? event.deltaY : "wheelDeltaY" in event ? -event.wheelDeltaY : "wheelDelta" in event ? -event.wheelDelta : 0;
      },
      deltaZ: 0,
      deltaMode: 0
    });
    var SyntheticWheelEvent = createSyntheticEvent(WheelEventInterface);
    var ToggleEventInterface = assign({}, EventInterface, {
      newState: 0,
      oldState: 0,
      source: 0
    });
    var SyntheticToggleEvent = createSyntheticEvent(ToggleEventInterface);
    var END_KEYCODES = [9, 13, 27, 32];
    var canUseCompositionEvent = canUseDOM && "CompositionEvent" in window;
    var documentMode = null;
    canUseDOM && "documentMode" in document && (documentMode = document.documentMode);
    var canUseTextInputEvent = canUseDOM && "TextEvent" in window && !documentMode;
    var useFallbackCompositionData = canUseDOM && (!canUseCompositionEvent || documentMode && 8 < documentMode && 11 >= documentMode);
    var SPACEBAR_CHAR = String.fromCharCode(32);
    var hasSpaceKeypress = false;
    function isFallbackCompositionEnd(domEventName, nativeEvent) {
      switch (domEventName) {
        case "keyup":
          return -1 !== END_KEYCODES.indexOf(nativeEvent.keyCode);
        case "keydown":
          return 229 !== nativeEvent.keyCode;
        case "keypress":
        case "mousedown":
        case "focusout":
          return true;
        default:
          return false;
      }
    }
    function getDataFromCustomEvent(nativeEvent) {
      nativeEvent = nativeEvent.detail;
      return "object" === typeof nativeEvent && "data" in nativeEvent ? nativeEvent.data : null;
    }
    var isComposing = false;
    function getNativeBeforeInputChars(domEventName, nativeEvent) {
      switch (domEventName) {
        case "compositionend":
          return getDataFromCustomEvent(nativeEvent);
        case "keypress":
          if (32 !== nativeEvent.which) return null;
          hasSpaceKeypress = true;
          return SPACEBAR_CHAR;
        case "textInput":
          return domEventName = nativeEvent.data, domEventName === SPACEBAR_CHAR && hasSpaceKeypress ? null : domEventName;
        default:
          return null;
      }
    }
    function getFallbackBeforeInputChars(domEventName, nativeEvent) {
      if (isComposing)
        return "compositionend" === domEventName || !canUseCompositionEvent && isFallbackCompositionEnd(domEventName, nativeEvent) ? (domEventName = getData(), fallbackText = startText = root = null, isComposing = false, domEventName) : null;
      switch (domEventName) {
        case "paste":
          return null;
        case "keypress":
          if (!(nativeEvent.ctrlKey || nativeEvent.altKey || nativeEvent.metaKey) || nativeEvent.ctrlKey && nativeEvent.altKey) {
            if (nativeEvent.char && 1 < nativeEvent.char.length)
              return nativeEvent.char;
            if (nativeEvent.which) return String.fromCharCode(nativeEvent.which);
          }
          return null;
        case "compositionend":
          return useFallbackCompositionData && "ko" !== nativeEvent.locale ? null : nativeEvent.data;
        default:
          return null;
      }
    }
    var supportedInputTypes = {
      color: true,
      date: true,
      datetime: true,
      "datetime-local": true,
      email: true,
      month: true,
      number: true,
      password: true,
      range: true,
      search: true,
      tel: true,
      text: true,
      time: true,
      url: true,
      week: true
    };
    function isTextInputElement(elem) {
      var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
      return "input" === nodeName ? !!supportedInputTypes[elem.type] : "textarea" === nodeName ? true : false;
    }
    function createAndAccumulateChangeEvent(dispatchQueue, inst, nativeEvent, target) {
      restoreTarget ? restoreQueue ? restoreQueue.push(target) : restoreQueue = [target] : restoreTarget = target;
      inst = accumulateTwoPhaseListeners(inst, "onChange");
      0 < inst.length && (nativeEvent = new SyntheticEvent(
        "onChange",
        "change",
        null,
        nativeEvent,
        target
      ), dispatchQueue.push({ event: nativeEvent, listeners: inst }));
    }
    var activeElement$1 = null;
    var activeElementInst$1 = null;
    function runEventInBatch(dispatchQueue) {
      processDispatchQueue(dispatchQueue, 0);
    }
    function getInstIfValueChanged(targetInst) {
      var targetNode = getNodeFromInstance(targetInst);
      if (updateValueIfChanged(targetNode)) return targetInst;
    }
    function getTargetInstForChangeEvent(domEventName, targetInst) {
      if ("change" === domEventName) return targetInst;
    }
    var isInputEventSupported = false;
    if (canUseDOM) {
      if (canUseDOM) {
        isSupported$jscomp$inline_474 = "oninput" in document;
        if (!isSupported$jscomp$inline_474) {
          element$jscomp$inline_475 = document.createElement("div");
          element$jscomp$inline_475.setAttribute("oninput", "return;");
          isSupported$jscomp$inline_474 = "function" === typeof element$jscomp$inline_475.oninput;
        }
        JSCompiler_inline_result$jscomp$318 = isSupported$jscomp$inline_474;
      } else JSCompiler_inline_result$jscomp$318 = false;
      isInputEventSupported = JSCompiler_inline_result$jscomp$318 && (!document.documentMode || 9 < document.documentMode);
    }
    var JSCompiler_inline_result$jscomp$318;
    var isSupported$jscomp$inline_474;
    var element$jscomp$inline_475;
    function stopWatchingForValueChange() {
      activeElement$1 && (activeElement$1.detachEvent("onpropertychange", handlePropertyChange), activeElementInst$1 = activeElement$1 = null);
    }
    function handlePropertyChange(nativeEvent) {
      if ("value" === nativeEvent.propertyName && getInstIfValueChanged(activeElementInst$1)) {
        var dispatchQueue = [];
        createAndAccumulateChangeEvent(
          dispatchQueue,
          activeElementInst$1,
          nativeEvent,
          getEventTarget(nativeEvent)
        );
        batchedUpdates$1(runEventInBatch, dispatchQueue);
      }
    }
    function handleEventsForInputEventPolyfill(domEventName, target, targetInst) {
      "focusin" === domEventName ? (stopWatchingForValueChange(), activeElement$1 = target, activeElementInst$1 = targetInst, activeElement$1.attachEvent("onpropertychange", handlePropertyChange)) : "focusout" === domEventName && stopWatchingForValueChange();
    }
    function getTargetInstForInputEventPolyfill(domEventName) {
      if ("selectionchange" === domEventName || "keyup" === domEventName || "keydown" === domEventName)
        return getInstIfValueChanged(activeElementInst$1);
    }
    function getTargetInstForClickEvent(domEventName, targetInst) {
      if ("click" === domEventName) return getInstIfValueChanged(targetInst);
    }
    function getTargetInstForInputOrChangeEvent(domEventName, targetInst) {
      if ("input" === domEventName || "change" === domEventName)
        return getInstIfValueChanged(targetInst);
    }
    function is(x, y) {
      return x === y && (0 !== x || 1 / x === 1 / y) || x !== x && y !== y;
    }
    var objectIs = "function" === typeof Object.is ? Object.is : is;
    function shallowEqual(objA, objB) {
      if (objectIs(objA, objB)) return true;
      if ("object" !== typeof objA || null === objA || "object" !== typeof objB || null === objB)
        return false;
      var keysA = Object.keys(objA), keysB = Object.keys(objB);
      if (keysA.length !== keysB.length) return false;
      for (keysB = 0; keysB < keysA.length; keysB++) {
        var currentKey = keysA[keysB];
        if (!hasOwnProperty.call(objB, currentKey) || !objectIs(objA[currentKey], objB[currentKey]))
          return false;
      }
      return true;
    }
    function getActiveElement(doc) {
      doc = doc || ("undefined" !== typeof document ? document : void 0);
      if ("undefined" === typeof doc) return null;
      try {
        return doc.activeElement || doc.body;
      } catch (e$20) {
        return doc.body;
      }
    }
    function getLeafNode(node) {
      for (; node && node.firstChild; ) node = node.firstChild;
      return node;
    }
    function getNodeForCharacterOffset(root2, offset) {
      var node = getLeafNode(root2);
      root2 = 0;
      for (var nodeEnd; node; ) {
        if (3 === node.nodeType) {
          nodeEnd = root2 + node.textContent.length;
          if (root2 <= offset && nodeEnd >= offset)
            return { node, offset: offset - root2 };
          root2 = nodeEnd;
        }
        a: {
          for (; node; ) {
            if (node.nextSibling) {
              node = node.nextSibling;
              break a;
            }
            node = node.parentNode;
          }
          node = void 0;
        }
        node = getLeafNode(node);
      }
    }
    function containsNode(outerNode, innerNode) {
      return outerNode && innerNode ? outerNode === innerNode ? true : outerNode && 3 === outerNode.nodeType ? false : innerNode && 3 === innerNode.nodeType ? containsNode(outerNode, innerNode.parentNode) : "contains" in outerNode ? outerNode.contains(innerNode) : outerNode.compareDocumentPosition ? !!(outerNode.compareDocumentPosition(innerNode) & 16) : false : false;
    }
    function getActiveElementDeep(containerInfo) {
      containerInfo = null != containerInfo && null != containerInfo.ownerDocument && null != containerInfo.ownerDocument.defaultView ? containerInfo.ownerDocument.defaultView : window;
      for (var element = getActiveElement(containerInfo.document); element instanceof containerInfo.HTMLIFrameElement; ) {
        try {
          var JSCompiler_inline_result = "string" === typeof element.contentWindow.location.href;
        } catch (err) {
          JSCompiler_inline_result = false;
        }
        if (JSCompiler_inline_result) containerInfo = element.contentWindow;
        else break;
        element = getActiveElement(containerInfo.document);
      }
      return element;
    }
    function hasSelectionCapabilities(elem) {
      var nodeName = elem && elem.nodeName && elem.nodeName.toLowerCase();
      return nodeName && ("input" === nodeName && ("text" === elem.type || "search" === elem.type || "tel" === elem.type || "url" === elem.type || "password" === elem.type) || "textarea" === nodeName || "true" === elem.contentEditable);
    }
    var skipSelectionChangeEvent = canUseDOM && "documentMode" in document && 11 >= document.documentMode;
    var activeElement = null;
    var activeElementInst = null;
    var lastSelection = null;
    var mouseDown = false;
    function constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget) {
      var doc = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget.document : 9 === nativeEventTarget.nodeType ? nativeEventTarget : nativeEventTarget.ownerDocument;
      mouseDown || null == activeElement || activeElement !== getActiveElement(doc) || (doc = activeElement, "selectionStart" in doc && hasSelectionCapabilities(doc) ? doc = { start: doc.selectionStart, end: doc.selectionEnd } : (doc = (doc.ownerDocument && doc.ownerDocument.defaultView || window).getSelection(), doc = {
        anchorNode: doc.anchorNode,
        anchorOffset: doc.anchorOffset,
        focusNode: doc.focusNode,
        focusOffset: doc.focusOffset
      }), lastSelection && shallowEqual(lastSelection, doc) || (lastSelection = doc, doc = accumulateTwoPhaseListeners(activeElementInst, "onSelect"), 0 < doc.length && (nativeEvent = new SyntheticEvent(
        "onSelect",
        "select",
        null,
        nativeEvent,
        nativeEventTarget
      ), dispatchQueue.push({ event: nativeEvent, listeners: doc }), nativeEvent.target = activeElement)));
    }
    function makePrefixMap(styleProp, eventName) {
      var prefixes = {};
      prefixes[styleProp.toLowerCase()] = eventName.toLowerCase();
      prefixes["Webkit" + styleProp] = "webkit" + eventName;
      prefixes["Moz" + styleProp] = "moz" + eventName;
      return prefixes;
    }
    var vendorPrefixes = {
      animationend: makePrefixMap("Animation", "AnimationEnd"),
      animationiteration: makePrefixMap("Animation", "AnimationIteration"),
      animationstart: makePrefixMap("Animation", "AnimationStart"),
      transitionrun: makePrefixMap("Transition", "TransitionRun"),
      transitionstart: makePrefixMap("Transition", "TransitionStart"),
      transitioncancel: makePrefixMap("Transition", "TransitionCancel"),
      transitionend: makePrefixMap("Transition", "TransitionEnd")
    };
    var prefixedEventNames = {};
    var style = {};
    canUseDOM && (style = document.createElement("div").style, "AnimationEvent" in window || (delete vendorPrefixes.animationend.animation, delete vendorPrefixes.animationiteration.animation, delete vendorPrefixes.animationstart.animation), "TransitionEvent" in window || delete vendorPrefixes.transitionend.transition);
    function getVendorPrefixedEventName(eventName) {
      if (prefixedEventNames[eventName]) return prefixedEventNames[eventName];
      if (!vendorPrefixes[eventName]) return eventName;
      var prefixMap = vendorPrefixes[eventName], styleProp;
      for (styleProp in prefixMap)
        if (prefixMap.hasOwnProperty(styleProp) && styleProp in style)
          return prefixedEventNames[eventName] = prefixMap[styleProp];
      return eventName;
    }
    var ANIMATION_END = getVendorPrefixedEventName("animationend");
    var ANIMATION_ITERATION = getVendorPrefixedEventName("animationiteration");
    var ANIMATION_START = getVendorPrefixedEventName("animationstart");
    var TRANSITION_RUN = getVendorPrefixedEventName("transitionrun");
    var TRANSITION_START = getVendorPrefixedEventName("transitionstart");
    var TRANSITION_CANCEL = getVendorPrefixedEventName("transitioncancel");
    var TRANSITION_END = getVendorPrefixedEventName("transitionend");
    var topLevelEventsToReactNames = /* @__PURE__ */ new Map();
    var simpleEventPluginEvents = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error fullscreenChange fullscreenError gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
      " "
    );
    simpleEventPluginEvents.push("scrollEnd");
    function registerSimpleEvent(domEventName, reactName) {
      topLevelEventsToReactNames.set(domEventName, reactName);
      registerTwoPhaseEvent(reactName, [domEventName]);
    }
    var globalClientIdCounter$1 = 0;
    function getViewTransitionName(props, instance) {
      if (null != props.name && "auto" !== props.name) return props.name;
      if (null !== instance.autoName) return instance.autoName;
      props = pendingEffectsRoot.identifierPrefix;
      var globalClientId = globalClientIdCounter$1++;
      props = "_" + props + "t_" + globalClientId.toString(32) + "_";
      return instance.autoName = props;
    }
    function getClassNameByType(classByType) {
      if (null == classByType || "string" === typeof classByType)
        return classByType;
      var className = null, activeTypes = pendingTransitionTypes;
      if (null !== activeTypes)
        for (var i = 0; i < activeTypes.length; i++) {
          var match = classByType[activeTypes[i]];
          if (null != match) {
            if ("none" === match) return "none";
            className = null == className ? match : className + (" " + match);
          }
        }
      return null == className ? classByType.default : className;
    }
    function getViewTransitionClassName(defaultClass, eventClass) {
      defaultClass = getClassNameByType(defaultClass);
      eventClass = getClassNameByType(eventClass);
      return null == eventClass ? "auto" === defaultClass ? null : defaultClass : "auto" === eventClass ? null : eventClass;
    }
    var reportGlobalError = "function" === typeof reportError ? reportError : function(error) {
      if ("object" === typeof window && "function" === typeof window.ErrorEvent) {
        var event = new window.ErrorEvent("error", {
          bubbles: true,
          cancelable: true,
          message: "object" === typeof error && null !== error && "string" === typeof error.message ? String(error.message) : String(error),
          error
        });
        if (!window.dispatchEvent(event)) return;
      } else if ("object" === typeof process && "function" === typeof process.emit) {
        process.emit("uncaughtException", error);
        return;
      }
      console.error(error);
    };
    var concurrentQueues = [];
    var concurrentQueuesIndex = 0;
    var concurrentlyUpdatedLanes = 0;
    function finishQueueingConcurrentUpdates() {
      for (var endIndex = concurrentQueuesIndex, i = concurrentlyUpdatedLanes = concurrentQueuesIndex = 0; i < endIndex; ) {
        var fiber = concurrentQueues[i];
        concurrentQueues[i++] = null;
        var queue = concurrentQueues[i];
        concurrentQueues[i++] = null;
        var update = concurrentQueues[i];
        concurrentQueues[i++] = null;
        var lane = concurrentQueues[i];
        concurrentQueues[i++] = null;
        if (null !== queue && null !== update) {
          var pending = queue.pending;
          null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
          queue.pending = update;
        }
        0 !== lane && markUpdateLaneFromFiberToRoot(fiber, update, lane);
      }
    }
    function enqueueUpdate$1(fiber, queue, update, lane) {
      concurrentQueues[concurrentQueuesIndex++] = fiber;
      concurrentQueues[concurrentQueuesIndex++] = queue;
      concurrentQueues[concurrentQueuesIndex++] = update;
      concurrentQueues[concurrentQueuesIndex++] = lane;
      concurrentlyUpdatedLanes |= lane;
      fiber.lanes |= lane;
      fiber = fiber.alternate;
      null !== fiber && (fiber.lanes |= lane);
    }
    function enqueueConcurrentHookUpdate(fiber, queue, update, lane) {
      enqueueUpdate$1(fiber, queue, update, lane);
      return getRootForUpdatedFiber(fiber);
    }
    function enqueueConcurrentRenderForLane(fiber, lane) {
      enqueueUpdate$1(fiber, null, null, lane);
      return getRootForUpdatedFiber(fiber);
    }
    function markUpdateLaneFromFiberToRoot(sourceFiber, update, lane) {
      sourceFiber.lanes |= lane;
      var alternate = sourceFiber.alternate;
      null !== alternate && (alternate.lanes |= lane);
      for (var isHidden = false, parent = sourceFiber.return; null !== parent; )
        parent.childLanes |= lane, alternate = parent.alternate, null !== alternate && (alternate.childLanes |= lane), 22 === parent.tag && (sourceFiber = parent.stateNode, null === sourceFiber || sourceFiber._visibility & 1 || (isHidden = true)), sourceFiber = parent, parent = parent.return;
      return 3 === sourceFiber.tag ? (parent = sourceFiber.stateNode, isHidden && null !== update && (isHidden = 31 - clz32(lane), sourceFiber = parent.hiddenUpdates, alternate = sourceFiber[isHidden], null === alternate ? sourceFiber[isHidden] = [update] : alternate.push(update), update.lane = lane | 536870912), parent) : null;
    }
    function getRootForUpdatedFiber(sourceFiber) {
      if (50 < nestedUpdateCount)
        throw nestedUpdateCount = 0, rootWithNestedUpdates = null, Error(formatProdErrorMessage(185));
      for (var parent = sourceFiber.return; null !== parent; )
        sourceFiber = parent, parent = sourceFiber.return;
      return 3 === sourceFiber.tag ? sourceFiber.stateNode : null;
    }
    var emptyContextObject = {};
    function FiberNode(tag, pendingProps, key, mode2) {
      this.tag = tag;
      this.key = key;
      this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null;
      this.index = 0;
      this.refCleanup = this.ref = null;
      this.pendingProps = pendingProps;
      this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null;
      this.mode = mode2;
      this.subtreeFlags = this.flags = 0;
      this.deletions = null;
      this.childLanes = this.lanes = 0;
      this.alternate = null;
    }
    function createFiberImplClass(tag, pendingProps, key, mode2) {
      return new FiberNode(tag, pendingProps, key, mode2);
    }
    function shouldConstruct(Component) {
      Component = Component.prototype;
      return !(!Component || !Component.isReactComponent);
    }
    function createWorkInProgress(current, pendingProps) {
      var workInProgress2 = current.alternate;
      null === workInProgress2 ? (workInProgress2 = createFiberImplClass(
        current.tag,
        pendingProps,
        current.key,
        current.mode
      ), workInProgress2.elementType = current.elementType, workInProgress2.type = current.type, workInProgress2.stateNode = current.stateNode, workInProgress2.alternate = current, current.alternate = workInProgress2) : (workInProgress2.pendingProps = pendingProps, workInProgress2.type = current.type, workInProgress2.flags = 0, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null);
      workInProgress2.flags = current.flags & 1206910976;
      workInProgress2.childLanes = current.childLanes;
      workInProgress2.lanes = current.lanes;
      workInProgress2.child = current.child;
      workInProgress2.memoizedProps = current.memoizedProps;
      workInProgress2.memoizedState = current.memoizedState;
      workInProgress2.updateQueue = current.updateQueue;
      pendingProps = current.dependencies;
      workInProgress2.dependencies = null === pendingProps ? null : { lanes: pendingProps.lanes, firstContext: pendingProps.firstContext };
      workInProgress2.sibling = current.sibling;
      workInProgress2.index = current.index;
      workInProgress2.ref = current.ref;
      workInProgress2.refCleanup = current.refCleanup;
      return workInProgress2;
    }
    function resetWorkInProgress(workInProgress2, renderLanes2) {
      workInProgress2.flags &= 1206910978;
      var current = workInProgress2.alternate;
      null === current ? (workInProgress2.childLanes = 0, workInProgress2.lanes = renderLanes2, workInProgress2.child = null, workInProgress2.subtreeFlags = 0, workInProgress2.memoizedProps = null, workInProgress2.memoizedState = null, workInProgress2.updateQueue = null, workInProgress2.dependencies = null, workInProgress2.stateNode = null) : (workInProgress2.childLanes = current.childLanes, workInProgress2.lanes = current.lanes, workInProgress2.child = current.child, workInProgress2.subtreeFlags = 0, workInProgress2.deletions = null, workInProgress2.memoizedProps = current.memoizedProps, workInProgress2.memoizedState = current.memoizedState, workInProgress2.updateQueue = current.updateQueue, workInProgress2.type = current.type, renderLanes2 = current.dependencies, workInProgress2.dependencies = null === renderLanes2 ? null : {
        lanes: renderLanes2.lanes,
        firstContext: renderLanes2.firstContext
      });
      return workInProgress2;
    }
    function createFiberFromTypeAndProps(type, key, pendingProps, owner, mode2, lanes) {
      var fiberTag = 0;
      owner = type;
      if ("function" === typeof owner) shouldConstruct(owner) && (fiberTag = 1);
      else if ("string" === typeof owner)
        fiberTag = isHostHoistableType(
          type,
          pendingProps,
          contextStackCursor.current
        ) ? 26 : "html" === type || "head" === type || "body" === type ? 27 : 5;
      else
        a: switch (owner) {
          case REACT_ACTIVITY_TYPE:
            return type = createFiberImplClass(31, pendingProps, key, mode2), type.elementType = REACT_ACTIVITY_TYPE, type.lanes = lanes, type;
          case REACT_FRAGMENT_TYPE:
            return createFiberFromFragment(pendingProps.children, mode2, lanes, key);
          case REACT_STRICT_MODE_TYPE:
            fiberTag = 8;
            mode2 |= 24;
            break;
          case REACT_PROFILER_TYPE:
            return type = createFiberImplClass(12, pendingProps, key, mode2 | 2), type.elementType = REACT_PROFILER_TYPE, type.lanes = lanes, type;
          case REACT_SUSPENSE_TYPE:
            return type = createFiberImplClass(13, pendingProps, key, mode2), type.elementType = REACT_SUSPENSE_TYPE, type.lanes = lanes, type;
          case REACT_SUSPENSE_LIST_TYPE:
            return type = createFiberImplClass(19, pendingProps, key, mode2), type.elementType = REACT_SUSPENSE_LIST_TYPE, type.lanes = lanes, type;
          case REACT_LEGACY_HIDDEN_TYPE:
          case REACT_VIEW_TRANSITION_TYPE:
            return type = mode2 | 32, type = createFiberImplClass(30, pendingProps, key, type), type.elementType = REACT_VIEW_TRANSITION_TYPE, type.lanes = lanes, type.stateNode = {
              autoName: null,
              paired: null,
              clones: null,
              ref: null
            }, type;
          default:
            if ("object" === typeof owner && null !== owner)
              switch (owner.$$typeof) {
                case REACT_CONTEXT_TYPE:
                  fiberTag = 10;
                  break a;
                case REACT_CONSUMER_TYPE:
                  fiberTag = 9;
                  break a;
                case REACT_FORWARD_REF_TYPE:
                  fiberTag = 11;
                  break a;
                case REACT_MEMO_TYPE:
                  fiberTag = 14;
                  break a;
                case REACT_LAZY_TYPE:
                  fiberTag = 16;
                  owner = null;
                  break a;
              }
            fiberTag = 29;
            pendingProps = Error(
              formatProdErrorMessage(130, null === type ? "null" : typeof type, "")
            );
            owner = null;
        }
      key = createFiberImplClass(fiberTag, pendingProps, key, mode2);
      key.elementType = type;
      key.type = owner;
      key.lanes = lanes;
      return key;
    }
    function createFiberFromFragment(elements, mode2, lanes, key) {
      elements = createFiberImplClass(7, elements, key, mode2);
      elements.lanes = lanes;
      return elements;
    }
    function createFiberFromText(content, mode2, lanes) {
      content = createFiberImplClass(6, content, null, mode2);
      content.lanes = lanes;
      return content;
    }
    function createFiberFromDehydratedFragment(dehydratedNode) {
      var fiber = createFiberImplClass(18, null, null, 0);
      fiber.stateNode = dehydratedNode;
      return fiber;
    }
    function createFiberFromPortal(portal, mode2, lanes) {
      mode2 = createFiberImplClass(
        4,
        null !== portal.children ? portal.children : [],
        portal.key,
        mode2
      );
      mode2.lanes = lanes;
      mode2.stateNode = {
        containerInfo: portal.containerInfo,
        pendingChildren: null,
        implementation: portal.implementation
      };
      return mode2;
    }
    var CapturedStacks = /* @__PURE__ */ new WeakMap();
    function createCapturedValueAtFiber(value, source) {
      if ("object" === typeof value && null !== value) {
        var existing = CapturedStacks.get(value);
        if (void 0 !== existing) return existing;
        source = {
          value,
          source,
          stack: getStackByFiberInDevAndProd(source)
        };
        CapturedStacks.set(value, source);
        return source;
      }
      return {
        value,
        source,
        stack: getStackByFiberInDevAndProd(source)
      };
    }
    var forkStack = [];
    var forkStackIndex = 0;
    var treeForkProvider = null;
    var treeForkCount = 0;
    var idStack = [];
    var idStackIndex = 0;
    var treeContextProvider = null;
    var treeContextId = 1;
    var treeContextOverflow = "";
    function pushTreeFork(workInProgress2, totalChildren) {
      forkStack[forkStackIndex++] = treeForkCount;
      forkStack[forkStackIndex++] = treeForkProvider;
      treeForkProvider = workInProgress2;
      treeForkCount = totalChildren;
    }
    function pushTreeId(workInProgress2, totalChildren, index3) {
      idStack[idStackIndex++] = treeContextId;
      idStack[idStackIndex++] = treeContextOverflow;
      idStack[idStackIndex++] = treeContextProvider;
      treeContextProvider = workInProgress2;
      var baseIdWithLeadingBit = treeContextId;
      workInProgress2 = treeContextOverflow;
      var baseLength = 32 - clz32(baseIdWithLeadingBit) - 1;
      baseIdWithLeadingBit &= ~(1 << baseLength);
      index3 += 1;
      var length = 32 - clz32(totalChildren) + baseLength;
      if (30 < length) {
        var numberOfOverflowBits = baseLength - baseLength % 5;
        length = (baseIdWithLeadingBit & (1 << numberOfOverflowBits) - 1).toString(32);
        baseIdWithLeadingBit >>= numberOfOverflowBits;
        baseLength -= numberOfOverflowBits;
        treeContextId = 1 << 32 - clz32(totalChildren) + baseLength | index3 << baseLength | baseIdWithLeadingBit;
        treeContextOverflow = length + workInProgress2;
      } else
        treeContextId = 1 << length | index3 << baseLength | baseIdWithLeadingBit, treeContextOverflow = workInProgress2;
    }
    function pushMaterializedTreeId(workInProgress2) {
      null !== workInProgress2.return && (pushTreeFork(workInProgress2, 1), pushTreeId(workInProgress2, 1, 0));
    }
    function popTreeContext(workInProgress2) {
      for (; workInProgress2 === treeForkProvider; )
        treeForkProvider = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null, treeForkCount = forkStack[--forkStackIndex], forkStack[forkStackIndex] = null;
      for (; workInProgress2 === treeContextProvider; )
        treeContextProvider = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextOverflow = idStack[--idStackIndex], idStack[idStackIndex] = null, treeContextId = idStack[--idStackIndex], idStack[idStackIndex] = null;
    }
    function restoreSuspendedTreeContext(workInProgress2, suspendedContext) {
      idStack[idStackIndex++] = treeContextId;
      idStack[idStackIndex++] = treeContextOverflow;
      idStack[idStackIndex++] = treeContextProvider;
      treeContextId = suspendedContext.id;
      treeContextOverflow = suspendedContext.overflow;
      treeContextProvider = workInProgress2;
    }
    var hydrationParentFiber = null;
    var nextHydratableInstance = null;
    var isHydrating = false;
    var hydrationErrors = null;
    var rootOrSingletonContext = false;
    var HydrationMismatchException = Error(formatProdErrorMessage(519));
    function throwOnHydrationMismatch(fiber) {
      var error = Error(
        formatProdErrorMessage(
          418,
          1 < arguments.length && void 0 !== arguments[1] && arguments[1] ? "text" : "HTML",
          ""
        )
      );
      queueHydrationError(createCapturedValueAtFiber(error, fiber));
      throw HydrationMismatchException;
    }
    function prepareToHydrateHostInstance(fiber) {
      var instance = fiber.stateNode, type = fiber.type, props = fiber.memoizedProps;
      instance[internalInstanceKey] = fiber;
      instance[internalPropsKey] = props;
      switch (type) {
        case "dialog":
          listenToNonDelegatedEvent("cancel", instance);
          listenToNonDelegatedEvent("close", instance);
          break;
        case "iframe":
        case "object":
        case "embed":
          listenToNonDelegatedEvent("load", instance);
          break;
        case "video":
        case "audio":
          for (type = 0; type < mediaEventTypes.length; type++)
            listenToNonDelegatedEvent(mediaEventTypes[type], instance);
          break;
        case "source":
          listenToNonDelegatedEvent("error", instance);
          break;
        case "img":
        case "image":
        case "link":
          listenToNonDelegatedEvent("error", instance);
          listenToNonDelegatedEvent("load", instance);
          break;
        case "details":
          listenToNonDelegatedEvent("toggle", instance);
          break;
        case "input":
          listenToNonDelegatedEvent("invalid", instance);
          initInput(
            instance,
            props.value,
            props.defaultValue,
            props.checked,
            props.defaultChecked,
            props.type,
            props.name,
            true
          );
          break;
        case "select":
          listenToNonDelegatedEvent("invalid", instance);
          break;
        case "textarea":
          listenToNonDelegatedEvent("invalid", instance), initTextarea(instance, props.value, props.defaultValue, props.children);
      }
      type = props.children;
      "string" !== typeof type && "number" !== typeof type && "bigint" !== typeof type || instance.textContent === "" + type || true === props.suppressHydrationWarning || checkForUnmatchedText(instance.textContent, type) ? (null != props.popover && (listenToNonDelegatedEvent("beforetoggle", instance), listenToNonDelegatedEvent("toggle", instance)), null != props.onScroll && listenToNonDelegatedEvent("scroll", instance), null != props.onScrollEnd && listenToNonDelegatedEvent("scrollend", instance), null != props.onClick && (instance.onclick = noop$1), instance = true) : instance = false;
      instance || throwOnHydrationMismatch(fiber, true);
    }
    function popToNextHostParent(fiber) {
      for (hydrationParentFiber = fiber.return; hydrationParentFiber; )
        switch (hydrationParentFiber.tag) {
          case 5:
          case 31:
          case 13:
            rootOrSingletonContext = false;
            return;
          case 27:
          case 3:
            rootOrSingletonContext = true;
            return;
          default:
            hydrationParentFiber = hydrationParentFiber.return;
        }
    }
    function popHydrationState(fiber) {
      if (fiber !== hydrationParentFiber) return false;
      if (!isHydrating) return popToNextHostParent(fiber), isHydrating = true, false;
      var tag = fiber.tag, JSCompiler_temp;
      if (JSCompiler_temp = 3 !== tag && 27 !== tag) {
        if (JSCompiler_temp = 5 === tag)
          JSCompiler_temp = fiber.type, JSCompiler_temp = !("form" !== JSCompiler_temp && "button" !== JSCompiler_temp) || shouldSetTextContent(fiber.type, fiber.memoizedProps);
        JSCompiler_temp = !JSCompiler_temp;
      }
      JSCompiler_temp && nextHydratableInstance && throwOnHydrationMismatch(fiber);
      popToNextHostParent(fiber);
      if (13 === tag) {
        fiber = fiber.memoizedState;
        fiber = null !== fiber ? fiber.dehydrated : null;
        if (!fiber) throw Error(formatProdErrorMessage(317));
        nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
      } else if (31 === tag) {
        fiber = fiber.memoizedState;
        fiber = null !== fiber ? fiber.dehydrated : null;
        if (!fiber) throw Error(formatProdErrorMessage(317));
        nextHydratableInstance = getNextHydratableInstanceAfterHydrationBoundary(fiber);
      } else
        27 === tag ? (tag = nextHydratableInstance, isSingletonScope(fiber.type) ? (fiber = previousHydratableOnEnteringScopedSingleton, previousHydratableOnEnteringScopedSingleton = null, nextHydratableInstance = fiber) : nextHydratableInstance = tag) : nextHydratableInstance = hydrationParentFiber ? getNextHydratable(fiber.stateNode.nextSibling) : null;
      return true;
    }
    function resetHydrationState() {
      nextHydratableInstance = hydrationParentFiber = null;
      isHydrating = false;
    }
    function upgradeHydrationErrorsToRecoverable() {
      var queuedErrors = hydrationErrors;
      null !== queuedErrors && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = queuedErrors : workInProgressRootRecoverableErrors.push.apply(
        workInProgressRootRecoverableErrors,
        queuedErrors
      ), hydrationErrors = null);
      return queuedErrors;
    }
    function queueHydrationError(error) {
      null === hydrationErrors ? hydrationErrors = [error] : hydrationErrors.push(error);
    }
    var valueCursor = createCursor(null);
    var currentlyRenderingFiber$1 = null;
    var lastContextDependency = null;
    function pushProvider(providerFiber, context, nextValue) {
      push(valueCursor, context._currentValue);
      context._currentValue = nextValue;
    }
    function popProvider(context) {
      context._currentValue = valueCursor.current;
      pop(valueCursor);
    }
    function scheduleContextWorkOnParentPath(parent, renderLanes2, propagationRoot) {
      for (; null !== parent; ) {
        var alternate = parent.alternate;
        (parent.childLanes & renderLanes2) !== renderLanes2 ? (parent.childLanes |= renderLanes2, null !== alternate && (alternate.childLanes |= renderLanes2)) : null !== alternate && (alternate.childLanes & renderLanes2) !== renderLanes2 && (alternate.childLanes |= renderLanes2);
        if (parent === propagationRoot) break;
        parent = parent.return;
      }
    }
    function propagateContextChanges(workInProgress2, contexts, renderLanes2, forcePropagateEntireTree) {
      var fiber = workInProgress2.child;
      null !== fiber && (fiber.return = workInProgress2);
      for (; null !== fiber; ) {
        var list = fiber.dependencies;
        if (null !== list) {
          var nextFiber = fiber.child;
          list = list.firstContext;
          a: for (; null !== list; ) {
            var dependency = list;
            list = fiber;
            for (var i = 0; i < contexts.length; i++)
              if (dependency.context === contexts[i]) {
                list.lanes |= renderLanes2;
                dependency = list.alternate;
                null !== dependency && (dependency.lanes |= renderLanes2);
                scheduleContextWorkOnParentPath(
                  list.return,
                  renderLanes2,
                  workInProgress2
                );
                forcePropagateEntireTree || (nextFiber = null);
                break a;
              }
            list = dependency.next;
          }
        } else if (18 === fiber.tag) {
          nextFiber = fiber.return;
          if (null === nextFiber) throw Error(formatProdErrorMessage(341));
          nextFiber.lanes |= renderLanes2;
          list = nextFiber.alternate;
          null !== list && (list.lanes |= renderLanes2);
          scheduleContextWorkOnParentPath(nextFiber, renderLanes2, workInProgress2);
          nextFiber = null;
        } else
          13 === fiber.tag && null !== fiber.memoizedState && null === fiber.memoizedState.dehydrated ? (fiber.lanes |= renderLanes2, nextFiber = fiber.alternate, null !== nextFiber && (nextFiber.lanes |= renderLanes2), scheduleContextWorkOnParentPath(
            fiber.return,
            renderLanes2,
            workInProgress2
          ), nextFiber = fiber.child, nextFiber = null !== nextFiber ? nextFiber.sibling : null) : nextFiber = fiber.child;
        if (null !== nextFiber) nextFiber.return = fiber;
        else
          for (nextFiber = fiber; null !== nextFiber; ) {
            if (nextFiber === workInProgress2) {
              nextFiber = null;
              break;
            }
            fiber = nextFiber.sibling;
            if (null !== fiber) {
              fiber.return = nextFiber.return;
              nextFiber = fiber;
              break;
            }
            nextFiber = nextFiber.return;
          }
        fiber = nextFiber;
      }
    }
    function propagateParentContextChanges(current, workInProgress2, renderLanes2, forcePropagateEntireTree) {
      current = null;
      for (var parent = workInProgress2, isInsidePropagationBailout = false; null !== parent; ) {
        if (!isInsidePropagationBailout) {
          if (0 !== (parent.flags & 524288)) isInsidePropagationBailout = true;
          else if (0 !== (parent.flags & 262144)) break;
        }
        if (10 === parent.tag) {
          var currentParent = parent.alternate;
          if (null === currentParent) throw Error(formatProdErrorMessage(387));
          currentParent = currentParent.memoizedProps;
          if (null !== currentParent) {
            var context = parent.type;
            objectIs(parent.pendingProps.value, currentParent.value) || (null !== current ? current.push(context) : current = [context]);
          }
        } else if (parent === hostTransitionProviderCursor.current) {
          currentParent = parent.alternate;
          if (null === currentParent) throw Error(formatProdErrorMessage(387));
          currentParent.memoizedState.memoizedState !== parent.memoizedState.memoizedState && (null !== current ? current.push(HostTransitionContext) : current = [HostTransitionContext]);
        }
        parent = parent.return;
      }
      null !== current && propagateContextChanges(
        workInProgress2,
        current,
        renderLanes2,
        forcePropagateEntireTree
      );
      workInProgress2.flags |= 262144;
      return null !== current;
    }
    function checkIfContextChanged(currentDependencies) {
      for (currentDependencies = currentDependencies.firstContext; null !== currentDependencies; ) {
        if (!objectIs(
          currentDependencies.context._currentValue,
          currentDependencies.memoizedValue
        ))
          return true;
        currentDependencies = currentDependencies.next;
      }
      return false;
    }
    function prepareToReadContext(workInProgress2) {
      currentlyRenderingFiber$1 = workInProgress2;
      lastContextDependency = null;
      workInProgress2 = workInProgress2.dependencies;
      null !== workInProgress2 && (workInProgress2.firstContext = null);
    }
    function readContext(context) {
      return readContextForConsumer(currentlyRenderingFiber$1, context);
    }
    function readContextDuringReconciliation(consumer, context) {
      null === currentlyRenderingFiber$1 && prepareToReadContext(consumer);
      return readContextForConsumer(consumer, context);
    }
    function readContextForConsumer(consumer, context) {
      var value = context._currentValue;
      context = { context, memoizedValue: value, next: null };
      if (null === lastContextDependency) {
        if (null === consumer) throw Error(formatProdErrorMessage(308));
        lastContextDependency = context;
        consumer.dependencies = { lanes: 0, firstContext: context };
        consumer.flags |= 524288;
      } else lastContextDependency = lastContextDependency.next = context;
      return value;
    }
    var AbortControllerLocal = "undefined" !== typeof AbortController ? AbortController : function() {
      var listeners = [], signal = this.signal = {
        aborted: false,
        addEventListener: function(type, listener) {
          listeners.push(listener);
        }
      };
      this.abort = function() {
        signal.aborted = true;
        listeners.forEach(function(listener) {
          return listener();
        });
      };
    };
    var scheduleCallback$2 = Scheduler.unstable_scheduleCallback;
    var NormalPriority = Scheduler.unstable_NormalPriority;
    var CacheContext = {
      $$typeof: REACT_CONTEXT_TYPE,
      Consumer: null,
      Provider: null,
      _currentValue: null,
      _currentValue2: null,
      _threadCount: 0
    };
    function createCache() {
      return {
        controller: new AbortControllerLocal(),
        data: /* @__PURE__ */ new Map(),
        refCount: 0
      };
    }
    function releaseCache(cache) {
      cache.refCount--;
      0 === cache.refCount && scheduleCallback$2(NormalPriority, function() {
        cache.controller.abort();
      });
    }
    function queueTransitionTypes(root2, transitionTypes) {
      if (0 !== (root2.pendingLanes & 4194048)) {
        var queued = root2.transitionTypes;
        null === queued && (queued = root2.transitionTypes = []);
        for (root2 = 0; root2 < transitionTypes.length; root2++) {
          var transitionType = transitionTypes[root2];
          -1 === queued.indexOf(transitionType) && queued.push(transitionType);
        }
      }
    }
    var entangledTransitionTypes = null;
    function claimQueuedTransitionTypes(root2) {
      var claimed = root2.transitionTypes;
      root2.transitionTypes = null;
      return claimed;
    }
    var currentEntangledListeners = null;
    var currentEntangledPendingCount = 0;
    var currentEntangledLane = 0;
    var currentEntangledActionThenable = null;
    function entangleAsyncAction(transition, thenable) {
      if (null === currentEntangledListeners) {
        var entangledListeners = currentEntangledListeners = [];
        currentEntangledPendingCount = 0;
        currentEntangledLane = requestTransitionLane();
        currentEntangledActionThenable = {
          status: "pending",
          value: void 0,
          then: function(resolve) {
            entangledListeners.push(resolve);
          }
        };
      }
      currentEntangledPendingCount++;
      thenable.then(pingEngtangledActionScope, pingEngtangledActionScope);
      return thenable;
    }
    function pingEngtangledActionScope() {
      if (0 === --currentEntangledPendingCount && (entangledTransitionTypes = null, null !== currentEntangledListeners)) {
        null !== currentEntangledActionThenable && (currentEntangledActionThenable.status = "fulfilled");
        var listeners = currentEntangledListeners;
        currentEntangledListeners = null;
        currentEntangledLane = 0;
        currentEntangledActionThenable = null;
        for (var i = 0; i < listeners.length; i++) (0, listeners[i])();
      }
    }
    function chainThenableValue(thenable, result) {
      var listeners = [], thenableWithOverride = {
        status: "pending",
        value: null,
        reason: null,
        then: function(resolve) {
          listeners.push(resolve);
        }
      };
      thenable.then(
        function() {
          thenableWithOverride.status = "fulfilled";
          thenableWithOverride.value = result;
          for (var i = 0; i < listeners.length; i++) (0, listeners[i])(result);
        },
        function(error) {
          thenableWithOverride.status = "rejected";
          thenableWithOverride.reason = error;
          for (error = 0; error < listeners.length; error++)
            (0, listeners[error])(void 0);
        }
      );
      return thenableWithOverride;
    }
    var prevOnStartTransitionFinish = ReactSharedInternals.S;
    ReactSharedInternals.S = function(transition, returnValue) {
      globalMostRecentTransitionTime = now();
      "object" === typeof returnValue && null !== returnValue && "function" === typeof returnValue.then && entangleAsyncAction(transition, returnValue);
      if (null !== entangledTransitionTypes)
        for (var root$28 = firstScheduledRoot; null !== root$28; )
          queueTransitionTypes(root$28, entangledTransitionTypes), root$28 = root$28.next;
      root$28 = transition.types;
      if (null !== root$28) {
        for (var root$29 = firstScheduledRoot; null !== root$29; )
          queueTransitionTypes(root$29, root$28), root$29 = root$29.next;
        if (0 !== currentEntangledLane) {
          root$29 = entangledTransitionTypes;
          null === root$29 && (root$29 = entangledTransitionTypes = []);
          for (var i = 0; i < root$28.length; i++) {
            var transitionType = root$28[i];
            -1 === root$29.indexOf(transitionType) && root$29.push(transitionType);
          }
        }
      }
      null !== prevOnStartTransitionFinish && prevOnStartTransitionFinish(transition, returnValue);
    };
    var resumedCache = createCursor(null);
    function peekCacheFromPool() {
      var cacheResumedFromPreviousRender = resumedCache.current;
      return null !== cacheResumedFromPreviousRender ? cacheResumedFromPreviousRender : workInProgressRoot.pooledCache;
    }
    function pushTransition(offscreenWorkInProgress, prevCachePool) {
      null === prevCachePool ? push(resumedCache, resumedCache.current) : push(resumedCache, prevCachePool.pool);
    }
    function getSuspendedCache() {
      var cacheFromPool = peekCacheFromPool();
      return null === cacheFromPool ? null : { parent: CacheContext._currentValue, pool: cacheFromPool };
    }
    var SuspenseException = Error(formatProdErrorMessage(460));
    var SuspenseyCommitException = Error(formatProdErrorMessage(474));
    var SuspenseActionException = Error(formatProdErrorMessage(542));
    var noopSuspenseyCommitThenable = { then: function() {
    } };
    function isThenableResolved(thenable) {
      thenable = thenable.status;
      return "fulfilled" === thenable || "rejected" === thenable;
    }
    function trackUsedThenable(thenableState2, thenable, index3) {
      index3 = thenableState2[index3];
      void 0 === index3 ? thenableState2.push(thenable) : index3 !== thenable && (thenable.then(noop$1, noop$1), thenable = index3);
      switch (thenable.status) {
        case "fulfilled":
          return thenable.value;
        case "rejected":
          thenableState2 = thenable.reason;
          checkIfUseWrappedInAsyncCatch(thenableState2);
          if (void 0 === thenableState2 && !("reason" in thenable))
            throw Error(formatProdErrorMessage(600));
          throw thenableState2;
        default:
          if ("string" === typeof thenable.status) thenable.then(noop$1, noop$1);
          else {
            thenableState2 = workInProgressRoot;
            if (null !== thenableState2 && 100 < thenableState2.shellSuspendCounter)
              throw Error(formatProdErrorMessage(482));
            thenableState2 = thenable;
            thenableState2.status = "pending";
            thenableState2.then(
              function(fulfilledValue) {
                if ("pending" === thenable.status) {
                  var fulfilledThenable = thenable;
                  fulfilledThenable.status = "fulfilled";
                  fulfilledThenable.value = fulfilledValue;
                }
              },
              function(error) {
                if ("pending" === thenable.status) {
                  var rejectedThenable = thenable;
                  rejectedThenable.status = "rejected";
                  rejectedThenable.reason = error;
                }
              }
            );
          }
          switch (thenable.status) {
            case "fulfilled":
              return thenable.value;
            case "rejected":
              throw thenableState2 = thenable.reason, checkIfUseWrappedInAsyncCatch(thenableState2), thenableState2;
          }
          suspendedThenable = thenable;
          throw SuspenseException;
      }
    }
    function resolveLazy(lazyType) {
      try {
        var init2 = lazyType._init;
        return init2(lazyType._payload);
      } catch (x) {
        if (null !== x && "object" === typeof x && "function" === typeof x.then)
          throw suspendedThenable = x, SuspenseException;
        throw x;
      }
    }
    var suspendedThenable = null;
    function getSuspendedThenable() {
      if (null === suspendedThenable) throw Error(formatProdErrorMessage(459));
      var thenable = suspendedThenable;
      suspendedThenable = null;
      return thenable;
    }
    function checkIfUseWrappedInAsyncCatch(rejectedReason) {
      if (rejectedReason === SuspenseException || rejectedReason === SuspenseActionException)
        throw Error(formatProdErrorMessage(483));
    }
    var thenableState$1 = null;
    var thenableIndexCounter$1 = 0;
    function unwrapThenable(thenable) {
      var index3 = thenableIndexCounter$1;
      thenableIndexCounter$1 += 1;
      null === thenableState$1 && (thenableState$1 = []);
      return trackUsedThenable(thenableState$1, thenable, index3);
    }
    function coerceRef(workInProgress2, element) {
      element = element.props.ref;
      workInProgress2.ref = void 0 !== element ? element : null;
    }
    function throwOnInvalidObjectTypeImpl(returnFiber, newChild) {
      if (newChild.$$typeof === REACT_LEGACY_ELEMENT_TYPE)
        throw Error(formatProdErrorMessage(525));
      returnFiber = Object.prototype.toString.call(newChild);
      throw Error(
        formatProdErrorMessage(
          31,
          "[object Object]" === returnFiber ? "object with keys {" + Object.keys(newChild).join(", ") + "}" : returnFiber
        )
      );
    }
    function createChildReconciler(shouldTrackSideEffects) {
      function deleteChild(returnFiber, childToDelete) {
        if (shouldTrackSideEffects) {
          var deletions = returnFiber.deletions;
          null === deletions ? (returnFiber.deletions = [childToDelete], returnFiber.flags |= 16) : deletions.push(childToDelete);
        }
      }
      function deleteRemainingChildren(returnFiber, currentFirstChild) {
        if (!shouldTrackSideEffects) return null;
        for (; null !== currentFirstChild; )
          deleteChild(returnFiber, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
        return null;
      }
      function mapRemainingChildren(currentFirstChild) {
        for (var existingChildren = /* @__PURE__ */ new Map(); null !== currentFirstChild; )
          null === currentFirstChild.key ? existingChildren.set(currentFirstChild.index, currentFirstChild) : existingChildren.set(currentFirstChild.key, currentFirstChild), currentFirstChild = currentFirstChild.sibling;
        return existingChildren;
      }
      function useFiber(fiber, pendingProps) {
        fiber = createWorkInProgress(fiber, pendingProps);
        fiber.index = 0;
        fiber.sibling = null;
        return fiber;
      }
      function placeChild(newFiber, lastPlacedIndex, newIndex) {
        newFiber.index = newIndex;
        if (!shouldTrackSideEffects)
          return newFiber.flags |= 1048576, lastPlacedIndex;
        newIndex = newFiber.alternate;
        if (null !== newIndex)
          return newIndex = newIndex.index, newIndex < lastPlacedIndex ? (newFiber.flags |= 2, lastPlacedIndex) : newIndex;
        newFiber.flags |= 134217730;
        return lastPlacedIndex;
      }
      function placeSingleChild(newFiber) {
        shouldTrackSideEffects && null === newFiber.alternate && (newFiber.flags |= 134217730);
        return newFiber;
      }
      function updateTextNode(returnFiber, current, textContent, lanes) {
        if (null === current || 6 !== current.tag)
          return current = createFiberFromText(textContent, returnFiber.mode, lanes), current.return = returnFiber, current;
        current = useFiber(current, textContent);
        current.return = returnFiber;
        return current;
      }
      function updateElement(returnFiber, current, element, lanes) {
        var elementType = element.type;
        if (elementType === REACT_FRAGMENT_TYPE)
          return returnFiber = updateFragment(
            returnFiber,
            current,
            element.props.children,
            lanes,
            element.key
          ), coerceRef(returnFiber, element), returnFiber;
        if (null !== current && (current.elementType === elementType || "object" === typeof elementType && null !== elementType && elementType.$$typeof === REACT_LAZY_TYPE && resolveLazy(elementType) === current.type))
          return current = useFiber(current, element.props), coerceRef(current, element), current.return = returnFiber, current;
        current = createFiberFromTypeAndProps(
          element.type,
          element.key,
          element.props,
          null,
          returnFiber.mode,
          lanes
        );
        coerceRef(current, element);
        current.return = returnFiber;
        return current;
      }
      function updatePortal(returnFiber, current, portal, lanes) {
        if (null === current || 4 !== current.tag || current.stateNode.containerInfo !== portal.containerInfo || current.stateNode.implementation !== portal.implementation)
          return current = createFiberFromPortal(portal, returnFiber.mode, lanes), current.return = returnFiber, current;
        current = useFiber(current, portal.children || []);
        current.return = returnFiber;
        return current;
      }
      function updateFragment(returnFiber, current, fragment, lanes, key) {
        if (null === current || 7 !== current.tag)
          return current = createFiberFromFragment(
            fragment,
            returnFiber.mode,
            lanes,
            key
          ), current.return = returnFiber, current;
        current = useFiber(current, fragment);
        current.return = returnFiber;
        return current;
      }
      function createChild(returnFiber, newChild, lanes) {
        if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
          return newChild = createFiberFromText(
            "" + newChild,
            returnFiber.mode,
            lanes
          ), newChild.return = returnFiber, newChild;
        if ("object" === typeof newChild && null !== newChild) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              return lanes = createFiberFromTypeAndProps(
                newChild.type,
                newChild.key,
                newChild.props,
                null,
                returnFiber.mode,
                lanes
              ), coerceRef(lanes, newChild), lanes.return = returnFiber, lanes;
            case REACT_PORTAL_TYPE:
              return newChild = createFiberFromPortal(
                newChild,
                returnFiber.mode,
                lanes
              ), newChild.return = returnFiber, newChild;
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), createChild(returnFiber, newChild, lanes);
          }
          if (isArrayImpl(newChild) || getIteratorFn(newChild))
            return newChild = createFiberFromFragment(
              newChild,
              returnFiber.mode,
              lanes,
              null
            ), newChild.return = returnFiber, newChild;
          if ("function" === typeof newChild.then)
            return createChild(returnFiber, unwrapThenable(newChild), lanes);
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return createChild(
              returnFiber,
              readContextDuringReconciliation(returnFiber, newChild),
              lanes
            );
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return null;
      }
      function updateSlot(returnFiber, oldFiber, newChild, lanes) {
        var key = null !== oldFiber ? oldFiber.key : null;
        if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
          return null !== key ? null : updateTextNode(returnFiber, oldFiber, "" + newChild, lanes);
        if ("object" === typeof newChild && null !== newChild) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              return newChild.key === key ? updateElement(returnFiber, oldFiber, newChild, lanes) : null;
            case REACT_PORTAL_TYPE:
              return newChild.key === key ? updatePortal(returnFiber, oldFiber, newChild, lanes) : null;
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), updateSlot(returnFiber, oldFiber, newChild, lanes);
          }
          if (isArrayImpl(newChild) || getIteratorFn(newChild))
            return null !== key ? null : updateFragment(returnFiber, oldFiber, newChild, lanes, null);
          if ("function" === typeof newChild.then)
            return updateSlot(
              returnFiber,
              oldFiber,
              unwrapThenable(newChild),
              lanes
            );
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return updateSlot(
              returnFiber,
              oldFiber,
              readContextDuringReconciliation(returnFiber, newChild),
              lanes
            );
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return null;
      }
      function updateFromMap(existingChildren, returnFiber, newIdx, newChild, lanes) {
        if ("string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild)
          return existingChildren = existingChildren.get(newIdx) || null, updateTextNode(returnFiber, existingChildren, "" + newChild, lanes);
        if ("object" === typeof newChild && null !== newChild) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              return existingChildren = existingChildren.get(
                null === newChild.key ? newIdx : newChild.key
              ) || null, updateElement(returnFiber, existingChildren, newChild, lanes);
            case REACT_PORTAL_TYPE:
              return existingChildren = existingChildren.get(
                null === newChild.key ? newIdx : newChild.key
              ) || null, updatePortal(returnFiber, existingChildren, newChild, lanes);
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), updateFromMap(
                existingChildren,
                returnFiber,
                newIdx,
                newChild,
                lanes
              );
          }
          if (isArrayImpl(newChild) || getIteratorFn(newChild))
            return existingChildren = existingChildren.get(newIdx) || null, updateFragment(returnFiber, existingChildren, newChild, lanes, null);
          if ("function" === typeof newChild.then)
            return updateFromMap(
              existingChildren,
              returnFiber,
              newIdx,
              unwrapThenable(newChild),
              lanes
            );
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return updateFromMap(
              existingChildren,
              returnFiber,
              newIdx,
              readContextDuringReconciliation(returnFiber, newChild),
              lanes
            );
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return null;
      }
      function reconcileChildrenArray(returnFiber, currentFirstChild, newChildren, lanes) {
        for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null; null !== oldFiber && newIdx < newChildren.length; newIdx++) {
          oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
          var newFiber = updateSlot(
            returnFiber,
            oldFiber,
            newChildren[newIdx],
            lanes
          );
          if (null === newFiber) {
            null === oldFiber && (oldFiber = nextOldFiber);
            break;
          }
          shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
          currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
          null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
          previousNewFiber = newFiber;
          oldFiber = nextOldFiber;
        }
        if (newIdx === newChildren.length)
          return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        if (null === oldFiber) {
          for (; newIdx < newChildren.length; newIdx++)
            oldFiber = createChild(returnFiber, newChildren[newIdx], lanes), null !== oldFiber && (currentFirstChild = placeChild(
              oldFiber,
              currentFirstChild,
              newIdx
            ), null === previousNewFiber ? resultingFirstChild = oldFiber : previousNewFiber.sibling = oldFiber, previousNewFiber = oldFiber);
          isHydrating && pushTreeFork(returnFiber, newIdx);
          return resultingFirstChild;
        }
        for (oldFiber = mapRemainingChildren(oldFiber); newIdx < newChildren.length; newIdx++)
          nextOldFiber = updateFromMap(
            oldFiber,
            returnFiber,
            newIdx,
            newChildren[newIdx],
            lanes
          ), null !== nextOldFiber && (shouldTrackSideEffects && (newFiber = nextOldFiber.alternate, null !== newFiber && oldFiber.delete(null === newFiber.key ? newIdx : newFiber.key)), currentFirstChild = placeChild(
            nextOldFiber,
            currentFirstChild,
            newIdx
          ), null === previousNewFiber ? resultingFirstChild = nextOldFiber : previousNewFiber.sibling = nextOldFiber, previousNewFiber = nextOldFiber);
        shouldTrackSideEffects && oldFiber.forEach(function(child) {
          return deleteChild(returnFiber, child);
        });
        isHydrating && pushTreeFork(returnFiber, newIdx);
        return resultingFirstChild;
      }
      function reconcileChildrenIterator(returnFiber, currentFirstChild, newChildren, lanes) {
        if (null == newChildren) throw Error(formatProdErrorMessage(151));
        for (var resultingFirstChild = null, previousNewFiber = null, oldFiber = currentFirstChild, newIdx = currentFirstChild = 0, nextOldFiber = null, step = newChildren.next(); null !== oldFiber && !step.done; newIdx++, step = newChildren.next()) {
          oldFiber.index > newIdx ? (nextOldFiber = oldFiber, oldFiber = null) : nextOldFiber = oldFiber.sibling;
          var newFiber = updateSlot(returnFiber, oldFiber, step.value, lanes);
          if (null === newFiber) {
            null === oldFiber && (oldFiber = nextOldFiber);
            break;
          }
          shouldTrackSideEffects && oldFiber && null === newFiber.alternate && deleteChild(returnFiber, oldFiber);
          currentFirstChild = placeChild(newFiber, currentFirstChild, newIdx);
          null === previousNewFiber ? resultingFirstChild = newFiber : previousNewFiber.sibling = newFiber;
          previousNewFiber = newFiber;
          oldFiber = nextOldFiber;
        }
        if (step.done)
          return deleteRemainingChildren(returnFiber, oldFiber), isHydrating && pushTreeFork(returnFiber, newIdx), resultingFirstChild;
        if (null === oldFiber) {
          for (; !step.done; newIdx++, step = newChildren.next())
            step = createChild(returnFiber, step.value, lanes), null !== step && (currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
          isHydrating && pushTreeFork(returnFiber, newIdx);
          return resultingFirstChild;
        }
        for (oldFiber = mapRemainingChildren(oldFiber); !step.done; newIdx++, step = newChildren.next())
          step = updateFromMap(oldFiber, returnFiber, newIdx, step.value, lanes), null !== step && (shouldTrackSideEffects && (nextOldFiber = step.alternate, null !== nextOldFiber && oldFiber.delete(
            null === nextOldFiber.key ? newIdx : nextOldFiber.key
          )), currentFirstChild = placeChild(step, currentFirstChild, newIdx), null === previousNewFiber ? resultingFirstChild = step : previousNewFiber.sibling = step, previousNewFiber = step);
        shouldTrackSideEffects && oldFiber.forEach(function(child) {
          return deleteChild(returnFiber, child);
        });
        isHydrating && pushTreeFork(returnFiber, newIdx);
        return resultingFirstChild;
      }
      function reconcileChildFibersImpl(returnFiber, currentFirstChild, newChild, lanes) {
        "object" === typeof newChild && null !== newChild && newChild.type === REACT_FRAGMENT_TYPE && null === newChild.key && void 0 === newChild.props.ref && (newChild = newChild.props.children);
        if ("object" === typeof newChild && null !== newChild) {
          switch (newChild.$$typeof) {
            case REACT_ELEMENT_TYPE:
              a: {
                for (var key = newChild.key; null !== currentFirstChild; ) {
                  if (currentFirstChild.key === key) {
                    key = newChild.type;
                    if (key === REACT_FRAGMENT_TYPE) {
                      if (7 === currentFirstChild.tag) {
                        deleteRemainingChildren(
                          returnFiber,
                          currentFirstChild.sibling
                        );
                        lanes = useFiber(
                          currentFirstChild,
                          newChild.props.children
                        );
                        coerceRef(lanes, newChild);
                        lanes.return = returnFiber;
                        returnFiber = lanes;
                        break a;
                      }
                    } else if (currentFirstChild.elementType === key || "object" === typeof key && null !== key && key.$$typeof === REACT_LAZY_TYPE && resolveLazy(key) === currentFirstChild.type) {
                      deleteRemainingChildren(
                        returnFiber,
                        currentFirstChild.sibling
                      );
                      lanes = useFiber(currentFirstChild, newChild.props);
                      coerceRef(lanes, newChild);
                      lanes.return = returnFiber;
                      returnFiber = lanes;
                      break a;
                    }
                    deleteRemainingChildren(returnFiber, currentFirstChild);
                    break;
                  } else deleteChild(returnFiber, currentFirstChild);
                  currentFirstChild = currentFirstChild.sibling;
                }
                newChild.type === REACT_FRAGMENT_TYPE ? (lanes = createFiberFromFragment(
                  newChild.props.children,
                  returnFiber.mode,
                  lanes,
                  newChild.key
                ), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes) : (lanes = createFiberFromTypeAndProps(
                  newChild.type,
                  newChild.key,
                  newChild.props,
                  null,
                  returnFiber.mode,
                  lanes
                ), coerceRef(lanes, newChild), lanes.return = returnFiber, returnFiber = lanes);
              }
              return placeSingleChild(returnFiber);
            case REACT_PORTAL_TYPE:
              a: {
                for (key = newChild.key; null !== currentFirstChild; ) {
                  if (currentFirstChild.key === key)
                    if (4 === currentFirstChild.tag && currentFirstChild.stateNode.containerInfo === newChild.containerInfo && currentFirstChild.stateNode.implementation === newChild.implementation) {
                      deleteRemainingChildren(
                        returnFiber,
                        currentFirstChild.sibling
                      );
                      lanes = useFiber(currentFirstChild, newChild.children || []);
                      lanes.return = returnFiber;
                      returnFiber = lanes;
                      break a;
                    } else {
                      deleteRemainingChildren(returnFiber, currentFirstChild);
                      break;
                    }
                  else deleteChild(returnFiber, currentFirstChild);
                  currentFirstChild = currentFirstChild.sibling;
                }
                lanes = createFiberFromPortal(newChild, returnFiber.mode, lanes);
                lanes.return = returnFiber;
                returnFiber = lanes;
              }
              return placeSingleChild(returnFiber);
            case REACT_LAZY_TYPE:
              return newChild = resolveLazy(newChild), reconcileChildFibersImpl(
                returnFiber,
                currentFirstChild,
                newChild,
                lanes
              );
          }
          if (isArrayImpl(newChild))
            return reconcileChildrenArray(
              returnFiber,
              currentFirstChild,
              newChild,
              lanes
            );
          if (getIteratorFn(newChild)) {
            key = getIteratorFn(newChild);
            if ("function" !== typeof key) throw Error(formatProdErrorMessage(150));
            newChild = key.call(newChild);
            return reconcileChildrenIterator(
              returnFiber,
              currentFirstChild,
              newChild,
              lanes
            );
          }
          if ("function" === typeof newChild.then)
            return reconcileChildFibersImpl(
              returnFiber,
              currentFirstChild,
              unwrapThenable(newChild),
              lanes
            );
          if (newChild.$$typeof === REACT_CONTEXT_TYPE)
            return reconcileChildFibersImpl(
              returnFiber,
              currentFirstChild,
              readContextDuringReconciliation(returnFiber, newChild),
              lanes
            );
          throwOnInvalidObjectTypeImpl(returnFiber, newChild);
        }
        return "string" === typeof newChild && "" !== newChild || "number" === typeof newChild || "bigint" === typeof newChild ? (newChild = "" + newChild, null !== currentFirstChild && 6 === currentFirstChild.tag ? (deleteRemainingChildren(returnFiber, currentFirstChild.sibling), lanes = useFiber(currentFirstChild, newChild), lanes.return = returnFiber, returnFiber = lanes) : (deleteRemainingChildren(returnFiber, currentFirstChild), lanes = createFiberFromText(newChild, returnFiber.mode, lanes), lanes.return = returnFiber, returnFiber = lanes), placeSingleChild(returnFiber)) : deleteRemainingChildren(returnFiber, currentFirstChild);
      }
      return function(returnFiber, currentFirstChild, newChild, lanes) {
        try {
          thenableIndexCounter$1 = 0;
          var firstChildFiber = reconcileChildFibersImpl(
            returnFiber,
            currentFirstChild,
            newChild,
            lanes
          );
          thenableState$1 = null;
          return firstChildFiber;
        } catch (x) {
          if (x === SuspenseException || x === SuspenseActionException) throw x;
          var fiber = createFiberImplClass(29, x, null, returnFiber.mode);
          fiber.lanes = lanes;
          fiber.return = returnFiber;
          return fiber;
        } finally {
        }
      };
    }
    var reconcileChildFibers = createChildReconciler(true);
    var mountChildFibers = createChildReconciler(false);
    var hasForceUpdate = false;
    function initializeUpdateQueue(fiber) {
      fiber.updateQueue = {
        baseState: fiber.memoizedState,
        firstBaseUpdate: null,
        lastBaseUpdate: null,
        shared: { pending: null, lanes: 0, hiddenCallbacks: null },
        callbacks: null
      };
    }
    function cloneUpdateQueue(current, workInProgress2) {
      current = current.updateQueue;
      workInProgress2.updateQueue === current && (workInProgress2.updateQueue = {
        baseState: current.baseState,
        firstBaseUpdate: current.firstBaseUpdate,
        lastBaseUpdate: current.lastBaseUpdate,
        shared: current.shared,
        callbacks: null
      });
    }
    function createUpdate(lane) {
      return { lane, tag: 0, payload: null, callback: null, next: null };
    }
    function enqueueUpdate(fiber, update, lane) {
      var updateQueue = fiber.updateQueue;
      if (null === updateQueue) return null;
      updateQueue = updateQueue.shared;
      if (0 !== (executionContext & 2)) {
        var pending = updateQueue.pending;
        null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
        updateQueue.pending = update;
        update = getRootForUpdatedFiber(fiber);
        markUpdateLaneFromFiberToRoot(fiber, null, lane);
        return update;
      }
      enqueueUpdate$1(fiber, updateQueue, update, lane);
      return getRootForUpdatedFiber(fiber);
    }
    function entangleTransitions(root2, fiber, lane) {
      fiber = fiber.updateQueue;
      if (null !== fiber && (fiber = fiber.shared, 0 !== (lane & 4194048))) {
        var queueLanes = fiber.lanes;
        queueLanes &= root2.pendingLanes;
        lane |= queueLanes;
        fiber.lanes = lane;
        markRootEntangled(root2, lane);
      }
    }
    function enqueueCapturedUpdate(workInProgress2, capturedUpdate) {
      var queue = workInProgress2.updateQueue, current = workInProgress2.alternate;
      if (null !== current && (current = current.updateQueue, queue === current)) {
        var newFirst = null, newLast = null;
        queue = queue.firstBaseUpdate;
        if (null !== queue) {
          do {
            var clone = {
              lane: queue.lane,
              tag: queue.tag,
              payload: queue.payload,
              callback: null,
              next: null
            };
            null === newLast ? newFirst = newLast = clone : newLast = newLast.next = clone;
            queue = queue.next;
          } while (null !== queue);
          null === newLast ? newFirst = newLast = capturedUpdate : newLast = newLast.next = capturedUpdate;
        } else newFirst = newLast = capturedUpdate;
        queue = {
          baseState: current.baseState,
          firstBaseUpdate: newFirst,
          lastBaseUpdate: newLast,
          shared: current.shared,
          callbacks: current.callbacks
        };
        workInProgress2.updateQueue = queue;
        return;
      }
      workInProgress2 = queue.lastBaseUpdate;
      null === workInProgress2 ? queue.firstBaseUpdate = capturedUpdate : workInProgress2.next = capturedUpdate;
      queue.lastBaseUpdate = capturedUpdate;
    }
    var didReadFromEntangledAsyncAction = false;
    function suspendIfUpdateReadFromEntangledAsyncAction() {
      if (didReadFromEntangledAsyncAction) {
        var entangledActionThenable = currentEntangledActionThenable;
        if (null !== entangledActionThenable) throw entangledActionThenable;
      }
    }
    function processUpdateQueue(workInProgress$jscomp$0, props, instance$jscomp$0, renderLanes2) {
      didReadFromEntangledAsyncAction = false;
      var queue = workInProgress$jscomp$0.updateQueue;
      hasForceUpdate = false;
      var firstBaseUpdate = queue.firstBaseUpdate, lastBaseUpdate = queue.lastBaseUpdate, pendingQueue = queue.shared.pending;
      if (null !== pendingQueue) {
        queue.shared.pending = null;
        var lastPendingUpdate = pendingQueue, firstPendingUpdate = lastPendingUpdate.next;
        lastPendingUpdate.next = null;
        null === lastBaseUpdate ? firstBaseUpdate = firstPendingUpdate : lastBaseUpdate.next = firstPendingUpdate;
        lastBaseUpdate = lastPendingUpdate;
        var current = workInProgress$jscomp$0.alternate;
        null !== current && (current = current.updateQueue, pendingQueue = current.lastBaseUpdate, pendingQueue !== lastBaseUpdate && (null === pendingQueue ? current.firstBaseUpdate = firstPendingUpdate : pendingQueue.next = firstPendingUpdate, current.lastBaseUpdate = lastPendingUpdate));
      }
      if (null !== firstBaseUpdate) {
        var newState = queue.baseState;
        lastBaseUpdate = 0;
        current = firstPendingUpdate = lastPendingUpdate = null;
        pendingQueue = firstBaseUpdate;
        do {
          var updateLane = pendingQueue.lane & -536870913, isHiddenUpdate = updateLane !== pendingQueue.lane;
          if (isHiddenUpdate ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes2 & updateLane) === updateLane) {
            0 !== updateLane && updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction = true);
            null !== current && (current = current.next = {
              lane: 0,
              tag: pendingQueue.tag,
              payload: pendingQueue.payload,
              callback: null,
              next: null
            });
            a: {
              var workInProgress2 = workInProgress$jscomp$0, update = pendingQueue;
              updateLane = props;
              var instance = instance$jscomp$0;
              switch (update.tag) {
                case 1:
                  workInProgress2 = update.payload;
                  if ("function" === typeof workInProgress2) {
                    newState = workInProgress2.call(instance, newState, updateLane);
                    break a;
                  }
                  newState = workInProgress2;
                  break a;
                case 3:
                  workInProgress2.flags = workInProgress2.flags & -65537 | 128;
                case 0:
                  workInProgress2 = update.payload;
                  updateLane = "function" === typeof workInProgress2 ? workInProgress2.call(instance, newState, updateLane) : workInProgress2;
                  if (null === updateLane || void 0 === updateLane) break a;
                  newState = assign({}, newState, updateLane);
                  break a;
                case 2:
                  hasForceUpdate = true;
              }
            }
            updateLane = pendingQueue.callback;
            null !== updateLane && (workInProgress$jscomp$0.flags |= 64, isHiddenUpdate && (workInProgress$jscomp$0.flags |= 8192), isHiddenUpdate = queue.callbacks, null === isHiddenUpdate ? queue.callbacks = [updateLane] : isHiddenUpdate.push(updateLane));
          } else
            isHiddenUpdate = {
              lane: updateLane,
              tag: pendingQueue.tag,
              payload: pendingQueue.payload,
              callback: pendingQueue.callback,
              next: null
            }, null === current ? (firstPendingUpdate = current = isHiddenUpdate, lastPendingUpdate = newState) : current = current.next = isHiddenUpdate, lastBaseUpdate |= updateLane;
          pendingQueue = pendingQueue.next;
          if (null === pendingQueue)
            if (pendingQueue = queue.shared.pending, null === pendingQueue)
              break;
            else
              isHiddenUpdate = pendingQueue, pendingQueue = isHiddenUpdate.next, isHiddenUpdate.next = null, queue.lastBaseUpdate = isHiddenUpdate, queue.shared.pending = null;
        } while (1);
        null === current && (lastPendingUpdate = newState);
        queue.baseState = lastPendingUpdate;
        queue.firstBaseUpdate = firstPendingUpdate;
        queue.lastBaseUpdate = current;
        null === firstBaseUpdate && (queue.shared.lanes = 0);
        workInProgressRootSkippedLanes |= lastBaseUpdate;
        workInProgress$jscomp$0.lanes = lastBaseUpdate;
        workInProgress$jscomp$0.memoizedState = newState;
      }
    }
    function callCallback(callback, context) {
      if ("function" !== typeof callback)
        throw Error(formatProdErrorMessage(191, callback));
      callback.call(context);
    }
    function commitCallbacks(updateQueue, context) {
      var callbacks = updateQueue.callbacks;
      if (null !== callbacks)
        for (updateQueue.callbacks = null, updateQueue = 0; updateQueue < callbacks.length; updateQueue++)
          callCallback(callbacks[updateQueue], context);
    }
    var currentTreeHiddenStackCursor = createCursor(null);
    var prevEntangledRenderLanesCursor = createCursor(0);
    function pushHiddenContext(fiber, context) {
      fiber = entangledRenderLanes;
      push(prevEntangledRenderLanesCursor, fiber);
      push(currentTreeHiddenStackCursor, context);
      entangledRenderLanes = fiber | context.baseLanes;
    }
    function reuseHiddenContextOnStack() {
      push(prevEntangledRenderLanesCursor, entangledRenderLanes);
      push(currentTreeHiddenStackCursor, currentTreeHiddenStackCursor.current);
    }
    function popHiddenContext() {
      entangledRenderLanes = prevEntangledRenderLanesCursor.current;
      pop(currentTreeHiddenStackCursor);
      pop(prevEntangledRenderLanesCursor);
    }
    var suspenseHandlerStackCursor = createCursor(null);
    var shellBoundary = null;
    function pushPrimaryTreeSuspenseHandler(handler) {
      var current = handler.alternate;
      push(suspenseStackCursor, suspenseStackCursor.current & 1);
      push(suspenseHandlerStackCursor, handler);
      null === shellBoundary && (null === current || null !== currentTreeHiddenStackCursor.current ? shellBoundary = handler : null !== current.memoizedState && (shellBoundary = handler));
    }
    function pushDehydratedActivitySuspenseHandler(fiber) {
      push(suspenseStackCursor, suspenseStackCursor.current);
      push(suspenseHandlerStackCursor, fiber);
      null === shellBoundary && (shellBoundary = fiber);
    }
    function pushOffscreenSuspenseHandler(fiber) {
      22 === fiber.tag ? (push(suspenseStackCursor, suspenseStackCursor.current), push(suspenseHandlerStackCursor, fiber), null === shellBoundary && (shellBoundary = fiber)) : reuseSuspenseHandlerOnStack();
    }
    function reuseSuspenseHandlerOnStack() {
      push(suspenseStackCursor, suspenseStackCursor.current);
      push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
    }
    function popSuspenseHandler(fiber) {
      pop(suspenseHandlerStackCursor);
      shellBoundary === fiber && (shellBoundary = null);
      pop(suspenseStackCursor);
    }
    var suspenseStackCursor = createCursor(0);
    function pushSuspenseListContext(fiber, newContext) {
      push(suspenseHandlerStackCursor, suspenseHandlerStackCursor.current);
      push(suspenseStackCursor, newContext);
    }
    function popSuspenseListContext(fiber) {
      pop(suspenseStackCursor);
      pop(suspenseHandlerStackCursor);
      shellBoundary === fiber && (shellBoundary = null);
    }
    function findFirstSuspended(row) {
      for (var node = row; null !== node; ) {
        if (13 === node.tag) {
          var state = node.memoizedState;
          if (null !== state && (state = state.dehydrated, null === state || isSuspenseInstancePending(state) || isSuspenseInstanceFallback(state)))
            return node;
        } else if (19 === node.tag && "independent" !== node.memoizedProps.revealOrder) {
          if (0 !== (node.flags & 128)) return node;
        } else if (null !== node.child) {
          node.child.return = node;
          node = node.child;
          continue;
        }
        if (node === row) break;
        for (; null === node.sibling; ) {
          if (null === node.return || node.return === row) return null;
          node = node.return;
        }
        node.sibling.return = node.return;
        node = node.sibling;
      }
      return null;
    }
    var renderLanes = 0;
    var currentlyRenderingFiber = null;
    var currentHook = null;
    var workInProgressHook = null;
    var didScheduleRenderPhaseUpdate = false;
    var didScheduleRenderPhaseUpdateDuringThisPass = false;
    var shouldDoubleInvokeUserFnsInHooksDEV = false;
    var localIdCounter = 0;
    var thenableIndexCounter = 0;
    var thenableState = null;
    var globalClientIdCounter = 0;
    function throwInvalidHookError() {
      throw Error(formatProdErrorMessage(321));
    }
    function areHookInputsEqual(nextDeps, prevDeps) {
      if (null === prevDeps) return false;
      for (var i = 0; i < prevDeps.length && i < nextDeps.length; i++)
        if (!objectIs(nextDeps[i], prevDeps[i])) return false;
      return true;
    }
    function renderWithHooks(current, workInProgress2, Component, props, secondArg, nextRenderLanes) {
      renderLanes = nextRenderLanes;
      currentlyRenderingFiber = workInProgress2;
      workInProgress2.memoizedState = null;
      workInProgress2.updateQueue = null;
      workInProgress2.lanes = 0;
      ReactSharedInternals.H = null === current || null === current.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate;
      shouldDoubleInvokeUserFnsInHooksDEV = false;
      nextRenderLanes = Component(props, secondArg);
      shouldDoubleInvokeUserFnsInHooksDEV = false;
      didScheduleRenderPhaseUpdateDuringThisPass && (nextRenderLanes = renderWithHooksAgain(
        workInProgress2,
        Component,
        props,
        secondArg
      ));
      finishRenderingHooks(current);
      return nextRenderLanes;
    }
    function finishRenderingHooks(current) {
      ReactSharedInternals.H = ContextOnlyDispatcher;
      var didRenderTooFewHooks = null !== currentHook && null !== currentHook.next;
      renderLanes = 0;
      workInProgressHook = currentHook = currentlyRenderingFiber = null;
      didScheduleRenderPhaseUpdate = false;
      thenableIndexCounter = 0;
      thenableState = null;
      if (didRenderTooFewHooks) throw Error(formatProdErrorMessage(300));
      null === current || didReceiveUpdate || (current = current.dependencies, null !== current && checkIfContextChanged(current) && (didReceiveUpdate = true));
    }
    function renderWithHooksAgain(workInProgress2, Component, props, secondArg) {
      currentlyRenderingFiber = workInProgress2;
      var numberOfReRenders = 0;
      do {
        didScheduleRenderPhaseUpdateDuringThisPass && (thenableState = null);
        thenableIndexCounter = 0;
        didScheduleRenderPhaseUpdateDuringThisPass = false;
        if (25 <= numberOfReRenders) throw Error(formatProdErrorMessage(301));
        numberOfReRenders += 1;
        workInProgressHook = currentHook = null;
        if (null != workInProgress2.updateQueue) {
          var children = workInProgress2.updateQueue;
          children.lastEffect = null;
          children.events = null;
          children.stores = null;
          null != children.memoCache && (children.memoCache.index = 0);
        }
        ReactSharedInternals.H = HooksDispatcherOnRerender;
        children = Component(props, secondArg);
      } while (didScheduleRenderPhaseUpdateDuringThisPass);
      return children;
    }
    function TransitionAwareHostComponent() {
      var dispatcher = ReactSharedInternals.H, maybeThenable = dispatcher.useState()[0];
      maybeThenable = "function" === typeof maybeThenable.then ? useThenable(maybeThenable) : maybeThenable;
      dispatcher = dispatcher.useState()[0];
      (null !== currentHook ? currentHook.memoizedState : null) !== dispatcher && (currentlyRenderingFiber.flags |= 1024);
      return maybeThenable;
    }
    function checkDidRenderIdHook() {
      var didRenderIdHook = 0 !== localIdCounter;
      localIdCounter = 0;
      return didRenderIdHook;
    }
    function bailoutHooks(current, workInProgress2, lanes) {
      workInProgress2.updateQueue = current.updateQueue;
      workInProgress2.flags &= -2053;
      current.lanes &= ~lanes;
    }
    function resetHooksOnUnwind(workInProgress2) {
      if (didScheduleRenderPhaseUpdate) {
        for (workInProgress2 = workInProgress2.memoizedState; null !== workInProgress2; ) {
          var queue = workInProgress2.queue;
          null !== queue && (queue.pending = null);
          workInProgress2 = workInProgress2.next;
        }
        didScheduleRenderPhaseUpdate = false;
      }
      renderLanes = 0;
      workInProgressHook = currentHook = currentlyRenderingFiber = null;
      didScheduleRenderPhaseUpdateDuringThisPass = false;
      thenableIndexCounter = localIdCounter = 0;
      thenableState = null;
    }
    function mountWorkInProgressHook() {
      var hook = {
        memoizedState: null,
        baseState: null,
        baseQueue: null,
        queue: null,
        next: null
      };
      null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = hook : workInProgressHook = workInProgressHook.next = hook;
      return workInProgressHook;
    }
    function updateWorkInProgressHook() {
      if (null === currentHook) {
        var nextCurrentHook = currentlyRenderingFiber.alternate;
        nextCurrentHook = null !== nextCurrentHook ? nextCurrentHook.memoizedState : null;
      } else nextCurrentHook = currentHook.next;
      var nextWorkInProgressHook = null === workInProgressHook ? currentlyRenderingFiber.memoizedState : workInProgressHook.next;
      if (null !== nextWorkInProgressHook)
        workInProgressHook = nextWorkInProgressHook, currentHook = nextCurrentHook;
      else {
        if (null === nextCurrentHook) {
          if (null === currentlyRenderingFiber.alternate)
            throw Error(formatProdErrorMessage(467));
          throw Error(formatProdErrorMessage(310));
        }
        currentHook = nextCurrentHook;
        nextCurrentHook = {
          memoizedState: currentHook.memoizedState,
          baseState: currentHook.baseState,
          baseQueue: currentHook.baseQueue,
          queue: currentHook.queue,
          next: null
        };
        null === workInProgressHook ? currentlyRenderingFiber.memoizedState = workInProgressHook = nextCurrentHook : workInProgressHook = workInProgressHook.next = nextCurrentHook;
      }
      return workInProgressHook;
    }
    function createFunctionComponentUpdateQueue() {
      return { lastEffect: null, events: null, stores: null, memoCache: null };
    }
    function useThenable(thenable) {
      var index3 = thenableIndexCounter;
      thenableIndexCounter += 1;
      null === thenableState && (thenableState = []);
      thenable = trackUsedThenable(thenableState, thenable, index3);
      index3 = currentlyRenderingFiber;
      null === (null === workInProgressHook ? index3.memoizedState : workInProgressHook.next) && (index3 = index3.alternate, ReactSharedInternals.H = null === index3 || null === index3.memoizedState ? HooksDispatcherOnMount : HooksDispatcherOnUpdate);
      return thenable;
    }
    function use(usable) {
      if (null !== usable && "object" === typeof usable) {
        if ("function" === typeof usable.then) return useThenable(usable);
        if (usable.$$typeof === REACT_RECOVERABLE_TYPE) return;
        if (usable.$$typeof === REACT_CONTEXT_TYPE) return readContext(usable);
      }
      throw Error(formatProdErrorMessage(438, String(usable)));
    }
    function useMemoCache(size) {
      var memoCache = null, updateQueue = currentlyRenderingFiber.updateQueue;
      null !== updateQueue && (memoCache = updateQueue.memoCache);
      if (null == memoCache) {
        var current = currentlyRenderingFiber.alternate;
        null !== current && (current = current.updateQueue, null !== current && (current = current.memoCache, null != current && (memoCache = {
          data: current.data.map(function(array) {
            return array.slice();
          }),
          index: 0
        })));
      }
      null == memoCache && (memoCache = { data: [], index: 0 });
      null === updateQueue && (updateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = updateQueue);
      updateQueue.memoCache = memoCache;
      updateQueue = memoCache.data[memoCache.index];
      if (void 0 === updateQueue)
        for (updateQueue = memoCache.data[memoCache.index] = Array(size), current = 0; current < size; current++)
          updateQueue[current] = REACT_MEMO_CACHE_SENTINEL;
      memoCache.index++;
      return updateQueue;
    }
    function basicStateReducer(state, action) {
      return "function" === typeof action ? action(state) : action;
    }
    function updateReducer(reducer) {
      var hook = updateWorkInProgressHook();
      return updateReducerImpl(hook, currentHook, reducer);
    }
    function updateReducerImpl(hook, current, reducer) {
      var queue = hook.queue;
      if (null === queue) throw Error(formatProdErrorMessage(311));
      queue.lastRenderedReducer = reducer;
      var baseQueue = hook.baseQueue, pendingQueue = queue.pending;
      if (null !== pendingQueue) {
        if (null !== baseQueue) {
          var baseFirst = baseQueue.next;
          baseQueue.next = pendingQueue.next;
          pendingQueue.next = baseFirst;
        }
        current.baseQueue = baseQueue = pendingQueue;
        queue.pending = null;
      }
      pendingQueue = hook.baseState;
      if (null === baseQueue) hook.memoizedState = pendingQueue;
      else {
        current = baseQueue.next;
        var newBaseQueueFirst = baseFirst = null, newBaseQueueLast = null, update = current, didReadFromEntangledAsyncAction$64 = false;
        do {
          var updateLane = update.lane & -536870913;
          if (updateLane !== update.lane ? (workInProgressRootRenderLanes & updateLane) === updateLane : (renderLanes & updateLane) === updateLane) {
            var revertLane = update.revertLane;
            if (0 === revertLane)
              null !== newBaseQueueLast && (newBaseQueueLast = newBaseQueueLast.next = {
                lane: 0,
                revertLane: 0,
                gesture: null,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }), updateLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = true);
            else if ((renderLanes & revertLane) === revertLane) {
              update = update.next;
              revertLane === currentEntangledLane && (didReadFromEntangledAsyncAction$64 = true);
              continue;
            } else
              updateLane = {
                lane: 0,
                revertLane: update.revertLane,
                gesture: null,
                action: update.action,
                hasEagerState: update.hasEagerState,
                eagerState: update.eagerState,
                next: null
              }, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = updateLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = updateLane, currentlyRenderingFiber.lanes |= revertLane, workInProgressRootSkippedLanes |= revertLane;
            updateLane = update.action;
            shouldDoubleInvokeUserFnsInHooksDEV && reducer(pendingQueue, updateLane);
            pendingQueue = update.hasEagerState ? update.eagerState : reducer(pendingQueue, updateLane);
          } else
            revertLane = {
              lane: updateLane,
              revertLane: update.revertLane,
              gesture: update.gesture,
              action: update.action,
              hasEagerState: update.hasEagerState,
              eagerState: update.eagerState,
              next: null
            }, null === newBaseQueueLast ? (newBaseQueueFirst = newBaseQueueLast = revertLane, baseFirst = pendingQueue) : newBaseQueueLast = newBaseQueueLast.next = revertLane, currentlyRenderingFiber.lanes |= updateLane, workInProgressRootSkippedLanes |= updateLane;
          update = update.next;
        } while (null !== update && update !== current);
        null === newBaseQueueLast ? baseFirst = pendingQueue : newBaseQueueLast.next = newBaseQueueFirst;
        if (!objectIs(pendingQueue, hook.memoizedState) && (didReceiveUpdate = true, didReadFromEntangledAsyncAction$64 && (reducer = currentEntangledActionThenable, null !== reducer)))
          throw reducer;
        hook.memoizedState = pendingQueue;
        hook.baseState = baseFirst;
        hook.baseQueue = newBaseQueueLast;
        queue.lastRenderedState = pendingQueue;
      }
      null === baseQueue && (queue.lanes = 0);
      return [hook.memoizedState, queue.dispatch];
    }
    function rerenderReducer(reducer) {
      var hook = updateWorkInProgressHook(), queue = hook.queue;
      if (null === queue) throw Error(formatProdErrorMessage(311));
      queue.lastRenderedReducer = reducer;
      var dispatch = queue.dispatch, lastRenderPhaseUpdate = queue.pending, newState = hook.memoizedState;
      if (null !== lastRenderPhaseUpdate) {
        queue.pending = null;
        var update = lastRenderPhaseUpdate = lastRenderPhaseUpdate.next;
        do
          newState = reducer(newState, update.action), update = update.next;
        while (update !== lastRenderPhaseUpdate);
        objectIs(newState, hook.memoizedState) || (didReceiveUpdate = true);
        hook.memoizedState = newState;
        null === hook.baseQueue && (hook.baseState = newState);
        queue.lastRenderedState = newState;
      }
      return [newState, dispatch];
    }
    function updateSyncExternalStore(subscribe2, getSnapshot, getServerSnapshot) {
      var fiber = currentlyRenderingFiber, hook = updateWorkInProgressHook(), isHydrating$jscomp$0 = isHydrating;
      if (isHydrating$jscomp$0) {
        if (void 0 === getServerSnapshot) throw Error(formatProdErrorMessage(407));
        getServerSnapshot = getServerSnapshot();
      } else getServerSnapshot = getSnapshot();
      var snapshotChanged = !objectIs(
        (currentHook || hook).memoizedState,
        getServerSnapshot
      );
      snapshotChanged && (hook.memoizedState = getServerSnapshot, didReceiveUpdate = true);
      hook = hook.queue;
      updateEffect(subscribeToStore.bind(null, fiber, hook, subscribe2), [
        subscribe2
      ]);
      subscribe2 = hook.getSnapshot !== getSnapshot || snapshotChanged || null !== workInProgressHook && 0 !== (workInProgressHook.memoizedState.tag & 1);
      pushSimpleEffect(
        subscribe2 ? 9 : 8,
        { destroy: void 0 },
        updateStoreInstance.bind(null, fiber, hook, getServerSnapshot, getSnapshot),
        null
      );
      if (subscribe2) {
        fiber.flags |= 2048;
        if (null === workInProgressRoot) throw Error(formatProdErrorMessage(349));
        isHydrating$jscomp$0 || 0 !== (renderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
      }
      return getServerSnapshot;
    }
    function pushStoreConsistencyCheck(fiber, getSnapshot, renderedSnapshot) {
      fiber.flags |= 16384;
      fiber = { getSnapshot, value: renderedSnapshot };
      getSnapshot = currentlyRenderingFiber.updateQueue;
      null === getSnapshot ? (getSnapshot = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = getSnapshot, getSnapshot.stores = [fiber]) : (renderedSnapshot = getSnapshot.stores, null === renderedSnapshot ? getSnapshot.stores = [fiber] : renderedSnapshot.push(fiber));
    }
    function updateStoreInstance(fiber, inst, nextSnapshot, getSnapshot) {
      inst.value = nextSnapshot;
      inst.getSnapshot = getSnapshot;
      checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
    }
    function subscribeToStore(fiber, inst, subscribe2) {
      return subscribe2(function() {
        checkIfSnapshotChanged(inst) && forceStoreRerender(fiber);
      });
    }
    function checkIfSnapshotChanged(inst) {
      var latestGetSnapshot = inst.getSnapshot;
      inst = inst.value;
      try {
        var nextValue = latestGetSnapshot();
        return !objectIs(inst, nextValue);
      } catch (error) {
        return true;
      }
    }
    function forceStoreRerender(fiber) {
      var root2 = enqueueConcurrentRenderForLane(fiber, 2);
      null !== root2 && scheduleUpdateOnFiber(root2, fiber, 2);
    }
    function mountStateImpl(initialState) {
      var hook = mountWorkInProgressHook();
      if ("function" === typeof initialState) {
        var initialStateInitializer = initialState;
        initialState = initialStateInitializer();
        if (shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(true);
          try {
            initialStateInitializer();
          } finally {
            setIsStrictModeForDevtools(false);
          }
        }
      }
      hook.memoizedState = hook.baseState = initialState;
      hook.queue = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: basicStateReducer,
        lastRenderedState: initialState
      };
      return hook;
    }
    function updateOptimisticImpl(hook, current, passthrough, reducer) {
      hook.baseState = passthrough;
      return updateReducerImpl(
        hook,
        currentHook,
        "function" === typeof reducer ? reducer : basicStateReducer
      );
    }
    function dispatchActionState(fiber, actionQueue, setPendingState, setState, payload) {
      if (isRenderPhaseUpdate(fiber)) throw Error(formatProdErrorMessage(485));
      fiber = actionQueue.action;
      if (null !== fiber) {
        var actionNode = {
          payload,
          action: fiber,
          next: null,
          isTransition: true,
          status: "pending",
          value: null,
          reason: null,
          listeners: [],
          then: function(listener) {
            actionNode.listeners.push(listener);
          }
        };
        null !== ReactSharedInternals.T ? setPendingState(true) : actionNode.isTransition = false;
        setState(actionNode);
        setPendingState = actionQueue.pending;
        null === setPendingState ? (actionNode.next = actionQueue.pending = actionNode, runActionStateAction(actionQueue, actionNode)) : (actionNode.next = setPendingState.next, actionQueue.pending = setPendingState.next = actionNode);
      }
    }
    function runActionStateAction(actionQueue, node) {
      var action = node.action, payload = node.payload, prevState = actionQueue.state;
      if (node.isTransition) {
        var prevTransition = ReactSharedInternals.T, currentTransition = {};
        currentTransition.types = null !== prevTransition ? prevTransition.types : null;
        ReactSharedInternals.T = currentTransition;
        try {
          var returnValue = action(prevState, payload), onStartTransitionFinish = ReactSharedInternals.S;
          null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
          handleActionReturnValue(actionQueue, node, returnValue);
        } catch (error) {
          onActionError(actionQueue, node, error);
        } finally {
          null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
        }
      } else
        try {
          prevTransition = action(prevState, payload), handleActionReturnValue(actionQueue, node, prevTransition);
        } catch (error$70) {
          onActionError(actionQueue, node, error$70);
        }
    }
    function handleActionReturnValue(actionQueue, node, returnValue) {
      null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then ? returnValue.then(
        function(nextState) {
          onActionSuccess(actionQueue, node, nextState);
        },
        function(error) {
          return onActionError(actionQueue, node, error);
        }
      ) : onActionSuccess(actionQueue, node, returnValue);
    }
    function onActionSuccess(actionQueue, actionNode, nextState) {
      actionNode.status = "fulfilled";
      actionNode.value = nextState;
      notifyActionListeners(actionNode);
      actionQueue.state = nextState;
      actionNode = actionQueue.pending;
      null !== actionNode && (nextState = actionNode.next, nextState === actionNode ? actionQueue.pending = null : (nextState = nextState.next, actionNode.next = nextState, runActionStateAction(actionQueue, nextState)));
    }
    function onActionError(actionQueue, actionNode, error) {
      var last = actionQueue.pending;
      actionQueue.pending = null;
      if (null !== last) {
        last = last.next;
        do
          actionNode.status = "rejected", actionNode.reason = error, notifyActionListeners(actionNode), actionNode = actionNode.next;
        while (actionNode !== last);
      }
      actionQueue.action = null;
    }
    function notifyActionListeners(actionNode) {
      actionNode = actionNode.listeners;
      for (var i = 0; i < actionNode.length; i++) (0, actionNode[i])();
    }
    function actionStateReducer(oldState, newState) {
      return newState;
    }
    function mountActionState(action, initialStateProp) {
      if (isHydrating) {
        var ssrFormState = workInProgressRoot.formState;
        if (null !== ssrFormState) {
          a: {
            var JSCompiler_inline_result = currentlyRenderingFiber;
            if (isHydrating) {
              if (nextHydratableInstance) {
                b: {
                  var JSCompiler_inline_result$jscomp$0 = nextHydratableInstance;
                  for (var inRootOrSingleton = rootOrSingletonContext; 8 !== JSCompiler_inline_result$jscomp$0.nodeType; ) {
                    if (!inRootOrSingleton) {
                      JSCompiler_inline_result$jscomp$0 = null;
                      break b;
                    }
                    JSCompiler_inline_result$jscomp$0 = getNextHydratable(
                      JSCompiler_inline_result$jscomp$0.nextSibling
                    );
                    if (null === JSCompiler_inline_result$jscomp$0) {
                      JSCompiler_inline_result$jscomp$0 = null;
                      break b;
                    }
                  }
                  inRootOrSingleton = JSCompiler_inline_result$jscomp$0.data;
                  JSCompiler_inline_result$jscomp$0 = "F!" === inRootOrSingleton || "F" === inRootOrSingleton ? JSCompiler_inline_result$jscomp$0 : null;
                }
                if (JSCompiler_inline_result$jscomp$0) {
                  nextHydratableInstance = getNextHydratable(
                    JSCompiler_inline_result$jscomp$0.nextSibling
                  );
                  JSCompiler_inline_result = "F!" === JSCompiler_inline_result$jscomp$0.data;
                  break a;
                }
              }
              throwOnHydrationMismatch(JSCompiler_inline_result);
            }
            JSCompiler_inline_result = false;
          }
          JSCompiler_inline_result && (initialStateProp = ssrFormState[0]);
        }
      }
      ssrFormState = mountWorkInProgressHook();
      ssrFormState.memoizedState = ssrFormState.baseState = initialStateProp;
      JSCompiler_inline_result = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: actionStateReducer,
        lastRenderedState: initialStateProp
      };
      ssrFormState.queue = JSCompiler_inline_result;
      ssrFormState = dispatchSetState.bind(
        null,
        currentlyRenderingFiber,
        JSCompiler_inline_result
      );
      JSCompiler_inline_result.dispatch = ssrFormState;
      JSCompiler_inline_result = mountStateImpl(false);
      inRootOrSingleton = dispatchOptimisticSetState.bind(
        null,
        currentlyRenderingFiber,
        false,
        JSCompiler_inline_result.queue
      );
      JSCompiler_inline_result = mountWorkInProgressHook();
      JSCompiler_inline_result$jscomp$0 = {
        state: initialStateProp,
        dispatch: null,
        action,
        pending: null
      };
      JSCompiler_inline_result.queue = JSCompiler_inline_result$jscomp$0;
      ssrFormState = dispatchActionState.bind(
        null,
        currentlyRenderingFiber,
        JSCompiler_inline_result$jscomp$0,
        inRootOrSingleton,
        ssrFormState
      );
      JSCompiler_inline_result$jscomp$0.dispatch = ssrFormState;
      JSCompiler_inline_result.memoizedState = action;
      return [initialStateProp, ssrFormState, false];
    }
    function updateActionState(action) {
      var stateHook = updateWorkInProgressHook();
      return updateActionStateImpl(stateHook, currentHook, action);
    }
    function updateActionStateImpl(stateHook, currentStateHook, action) {
      currentStateHook = updateReducerImpl(
        stateHook,
        currentStateHook,
        actionStateReducer
      )[0];
      stateHook = updateReducer(basicStateReducer)[0];
      if ("object" === typeof currentStateHook && null !== currentStateHook && "function" === typeof currentStateHook.then)
        try {
          var state = useThenable(currentStateHook);
        } catch (x) {
          if (x === SuspenseException) throw SuspenseActionException;
          throw x;
        }
      else state = currentStateHook;
      currentStateHook = updateWorkInProgressHook();
      var actionQueue = currentStateHook.queue, dispatch = actionQueue.dispatch;
      action !== currentStateHook.memoizedState && (currentlyRenderingFiber.flags |= 2048, pushSimpleEffect(
        9,
        { destroy: void 0 },
        actionStateActionEffect.bind(null, actionQueue, action),
        null
      ));
      return [state, dispatch, stateHook];
    }
    function actionStateActionEffect(actionQueue, action) {
      actionQueue.action = action;
    }
    function rerenderActionState(action) {
      var stateHook = updateWorkInProgressHook(), currentStateHook = currentHook;
      if (null !== currentStateHook)
        return updateActionStateImpl(stateHook, currentStateHook, action);
      updateWorkInProgressHook();
      stateHook = stateHook.memoizedState;
      currentStateHook = updateWorkInProgressHook();
      var dispatch = currentStateHook.queue.dispatch;
      currentStateHook.memoizedState = action;
      return [stateHook, dispatch, false];
    }
    function pushSimpleEffect(tag, inst, create, deps) {
      tag = { tag, create, deps, inst, next: null };
      inst = currentlyRenderingFiber.updateQueue;
      null === inst && (inst = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = inst);
      create = inst.lastEffect;
      null === create ? inst.lastEffect = tag.next = tag : (deps = create.next, create.next = tag, tag.next = deps, inst.lastEffect = tag);
      return tag;
    }
    function updateRef() {
      return updateWorkInProgressHook().memoizedState;
    }
    function mountEffectImpl(fiberFlags, hookFlags, create, deps) {
      var hook = mountWorkInProgressHook();
      currentlyRenderingFiber.flags |= fiberFlags;
      hook.memoizedState = pushSimpleEffect(
        1 | hookFlags,
        { destroy: void 0 },
        create,
        void 0 === deps ? null : deps
      );
    }
    function updateEffectImpl(fiberFlags, hookFlags, create, deps) {
      var hook = updateWorkInProgressHook();
      deps = void 0 === deps ? null : deps;
      var inst = hook.memoizedState.inst;
      null !== currentHook && null !== deps && areHookInputsEqual(deps, currentHook.memoizedState.deps) ? hook.memoizedState = pushSimpleEffect(hookFlags, inst, create, deps) : (currentlyRenderingFiber.flags |= fiberFlags, hook.memoizedState = pushSimpleEffect(
        1 | hookFlags,
        inst,
        create,
        deps
      ));
    }
    function mountEffect(create, deps) {
      mountEffectImpl(8390656, 8, create, deps);
    }
    function updateEffect(create, deps) {
      updateEffectImpl(2048, 8, create, deps);
    }
    function useEffectEventImpl(payload) {
      currentlyRenderingFiber.flags |= 4;
      var componentUpdateQueue = currentlyRenderingFiber.updateQueue;
      if (null === componentUpdateQueue)
        componentUpdateQueue = createFunctionComponentUpdateQueue(), currentlyRenderingFiber.updateQueue = componentUpdateQueue, componentUpdateQueue.events = [payload];
      else {
        var events = componentUpdateQueue.events;
        null === events ? componentUpdateQueue.events = [payload] : events.push(payload);
      }
    }
    function updateEvent(callback) {
      var ref = updateWorkInProgressHook().memoizedState;
      useEffectEventImpl({ ref, nextImpl: callback });
      return function() {
        if (0 !== (executionContext & 2)) throw Error(formatProdErrorMessage(440));
        return ref.impl.apply(void 0, arguments);
      };
    }
    function updateInsertionEffect(create, deps) {
      return updateEffectImpl(4, 2, create, deps);
    }
    function updateLayoutEffect(create, deps) {
      return updateEffectImpl(4, 4, create, deps);
    }
    function imperativeHandleEffect(create, ref) {
      if ("function" === typeof ref) {
        create = create();
        var refCleanup = ref(create);
        return function() {
          "function" === typeof refCleanup ? refCleanup() : ref(null);
        };
      }
      if (null !== ref && void 0 !== ref)
        return create = create(), ref.current = create, function() {
          ref.current = null;
        };
    }
    function updateImperativeHandle(ref, create, deps) {
      deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
      updateEffectImpl(4, 4, imperativeHandleEffect.bind(null, create, ref), deps);
    }
    function mountDebugValue() {
    }
    function updateCallback(callback, deps) {
      var hook = updateWorkInProgressHook();
      deps = void 0 === deps ? null : deps;
      var prevState = hook.memoizedState;
      if (null !== deps && areHookInputsEqual(deps, prevState[1]))
        return prevState[0];
      hook.memoizedState = [callback, deps];
      return callback;
    }
    function updateMemo(nextCreate, deps) {
      var hook = updateWorkInProgressHook();
      deps = void 0 === deps ? null : deps;
      var prevState = hook.memoizedState;
      if (null !== deps && areHookInputsEqual(deps, prevState[1]))
        return prevState[0];
      prevState = nextCreate();
      if (shouldDoubleInvokeUserFnsInHooksDEV) {
        setIsStrictModeForDevtools(true);
        try {
          nextCreate();
        } finally {
          setIsStrictModeForDevtools(false);
        }
      }
      hook.memoizedState = [prevState, deps];
      return prevState;
    }
    function mountDeferredValueImpl(hook, value, initialValue) {
      if (void 0 === initialValue || 0 !== (renderLanes & 1073741824) && 0 === (workInProgressRootRenderLanes & 261930))
        return hook.memoizedState = value;
      hook.memoizedState = initialValue;
      hook = requestDeferredLane();
      currentlyRenderingFiber.lanes |= hook;
      workInProgressRootSkippedLanes |= hook;
      return initialValue;
    }
    function updateDeferredValueImpl(hook, prevValue, value, initialValue) {
      if (objectIs(value, prevValue)) return value;
      if (null !== currentTreeHiddenStackCursor.current)
        return hook = mountDeferredValueImpl(hook, value, initialValue), objectIs(hook, prevValue) || (didReceiveUpdate = true), hook;
      if (0 === (renderLanes & 106) || 0 !== (renderLanes & 1073741824) && 0 === (workInProgressRootRenderLanes & 261930))
        return didReceiveUpdate = true, hook.memoizedState = value;
      hook = requestDeferredLane();
      currentlyRenderingFiber.lanes |= hook;
      workInProgressRootSkippedLanes |= hook;
      return prevValue;
    }
    function startTransition(fiber, queue, pendingState, finishedState, callback) {
      var previousPriority = ReactDOMSharedInternals.p;
      ReactDOMSharedInternals.p = 0 !== previousPriority && 8 > previousPriority ? previousPriority : 8;
      var prevTransition = ReactSharedInternals.T, currentTransition = {};
      currentTransition.types = null !== prevTransition ? prevTransition.types : null;
      ReactSharedInternals.T = currentTransition;
      dispatchOptimisticSetState(fiber, false, queue, pendingState);
      try {
        var returnValue = callback(), onStartTransitionFinish = ReactSharedInternals.S;
        null !== onStartTransitionFinish && onStartTransitionFinish(currentTransition, returnValue);
        if (null !== returnValue && "object" === typeof returnValue && "function" === typeof returnValue.then) {
          var thenableForFinishedState = chainThenableValue(
            returnValue,
            finishedState
          );
          dispatchSetStateInternal(
            fiber,
            queue,
            thenableForFinishedState,
            requestUpdateLane(fiber)
          );
        } else
          dispatchSetStateInternal(
            fiber,
            queue,
            finishedState,
            requestUpdateLane(fiber)
          );
      } catch (error) {
        dispatchSetStateInternal(
          fiber,
          queue,
          { then: function() {
          }, status: "rejected", reason: error },
          requestUpdateLane()
        );
      } finally {
        ReactDOMSharedInternals.p = previousPriority, null !== prevTransition && null !== currentTransition.types && (prevTransition.types = currentTransition.types), ReactSharedInternals.T = prevTransition;
      }
    }
    function noop() {
    }
    function startHostTransition(formFiber, pendingState, action, formData) {
      if (5 !== formFiber.tag) throw Error(formatProdErrorMessage(476));
      var queue = ensureFormComponentIsStateful(formFiber).queue;
      startTransition(
        formFiber,
        queue,
        pendingState,
        sharedNotPendingObject,
        null === action ? noop : function() {
          requestFormReset$1(formFiber);
          return action(formData);
        }
      );
    }
    function ensureFormComponentIsStateful(formFiber) {
      var existingStateHook = formFiber.memoizedState;
      if (null !== existingStateHook) return existingStateHook;
      existingStateHook = {
        memoizedState: sharedNotPendingObject,
        baseState: sharedNotPendingObject,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: basicStateReducer,
          lastRenderedState: sharedNotPendingObject
        },
        next: null
      };
      var initialResetState = {};
      existingStateHook.next = {
        memoizedState: initialResetState,
        baseState: initialResetState,
        baseQueue: null,
        queue: {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: basicStateReducer,
          lastRenderedState: initialResetState
        },
        next: null
      };
      formFiber.memoizedState = existingStateHook;
      formFiber = formFiber.alternate;
      null !== formFiber && (formFiber.memoizedState = existingStateHook);
      return existingStateHook;
    }
    function requestFormReset$1(formFiber) {
      var stateHook = ensureFormComponentIsStateful(formFiber);
      null === stateHook.next && (stateHook = formFiber.alternate.memoizedState);
      dispatchSetStateInternal(
        formFiber,
        stateHook.next.queue,
        {},
        requestUpdateLane()
      );
    }
    function useHostTransitionStatus() {
      return readContext(HostTransitionContext);
    }
    function updateId() {
      return updateWorkInProgressHook().memoizedState;
    }
    function updateRefresh() {
      return updateWorkInProgressHook().memoizedState;
    }
    function refreshCache(fiber) {
      for (var provider = fiber.return; null !== provider; ) {
        switch (provider.tag) {
          case 24:
          case 3:
            var lane = requestUpdateLane();
            fiber = createUpdate(lane);
            var root$73 = enqueueUpdate(provider, fiber, lane);
            null !== root$73 && (scheduleUpdateOnFiber(root$73, provider, lane), entangleTransitions(root$73, provider, lane));
            provider = { cache: createCache() };
            fiber.payload = provider;
            return;
        }
        provider = provider.return;
      }
    }
    function dispatchReducerAction(fiber, queue, action) {
      var lane = requestUpdateLane();
      action = {
        lane,
        revertLane: 0,
        gesture: null,
        action,
        hasEagerState: false,
        eagerState: null,
        next: null
      };
      isRenderPhaseUpdate(fiber) ? enqueueRenderPhaseUpdate(queue, action) : (action = enqueueConcurrentHookUpdate(fiber, queue, action, lane), null !== action && (scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane)));
    }
    function dispatchSetState(fiber, queue, action) {
      var lane = requestUpdateLane();
      dispatchSetStateInternal(fiber, queue, action, lane);
    }
    function dispatchSetStateInternal(fiber, queue, action, lane) {
      var update = {
        lane,
        revertLane: 0,
        gesture: null,
        action,
        hasEagerState: false,
        eagerState: null,
        next: null
      };
      if (isRenderPhaseUpdate(fiber)) enqueueRenderPhaseUpdate(queue, update);
      else {
        var alternate = fiber.alternate;
        if (0 === fiber.lanes && (null === alternate || 0 === alternate.lanes) && (alternate = queue.lastRenderedReducer, null !== alternate))
          try {
            var currentState = queue.lastRenderedState, eagerState = alternate(currentState, action);
            update.hasEagerState = true;
            update.eagerState = eagerState;
            if (objectIs(eagerState, currentState))
              return enqueueUpdate$1(fiber, queue, update, 0), null === workInProgressRoot && finishQueueingConcurrentUpdates(), false;
          } catch (error) {
          } finally {
          }
        action = enqueueConcurrentHookUpdate(fiber, queue, update, lane);
        if (null !== action)
          return scheduleUpdateOnFiber(action, fiber, lane), entangleTransitionUpdate(action, queue, lane), true;
      }
      return false;
    }
    function dispatchOptimisticSetState(fiber, throwIfDuringRender, queue, action) {
      action = {
        lane: 2,
        revertLane: requestTransitionLane(),
        gesture: null,
        action,
        hasEagerState: false,
        eagerState: null,
        next: null
      };
      if (isRenderPhaseUpdate(fiber)) {
        if (throwIfDuringRender) throw Error(formatProdErrorMessage(479));
      } else
        throwIfDuringRender = enqueueConcurrentHookUpdate(
          fiber,
          queue,
          action,
          2
        ), null !== throwIfDuringRender && scheduleUpdateOnFiber(throwIfDuringRender, fiber, 2);
    }
    function isRenderPhaseUpdate(fiber) {
      var alternate = fiber.alternate;
      return fiber === currentlyRenderingFiber || null !== alternate && alternate === currentlyRenderingFiber;
    }
    function enqueueRenderPhaseUpdate(queue, update) {
      didScheduleRenderPhaseUpdateDuringThisPass = didScheduleRenderPhaseUpdate = true;
      var pending = queue.pending;
      null === pending ? update.next = update : (update.next = pending.next, pending.next = update);
      queue.pending = update;
    }
    function entangleTransitionUpdate(root2, queue, lane) {
      if (0 !== (lane & 4194048)) {
        var queueLanes = queue.lanes;
        queueLanes &= root2.pendingLanes;
        lane |= queueLanes;
        queue.lanes = lane;
        markRootEntangled(root2, lane);
      }
    }
    var ContextOnlyDispatcher = {
      readContext,
      use,
      useCallback: throwInvalidHookError,
      useContext: throwInvalidHookError,
      useEffect: throwInvalidHookError,
      useImperativeHandle: throwInvalidHookError,
      useLayoutEffect: throwInvalidHookError,
      useInsertionEffect: throwInvalidHookError,
      useMemo: throwInvalidHookError,
      useReducer: throwInvalidHookError,
      useRef: throwInvalidHookError,
      useState: throwInvalidHookError,
      useDebugValue: throwInvalidHookError,
      useDeferredValue: throwInvalidHookError,
      useTransition: throwInvalidHookError,
      useSyncExternalStore: throwInvalidHookError,
      useId: throwInvalidHookError,
      useHostTransitionStatus: throwInvalidHookError,
      useFormState: throwInvalidHookError,
      useActionState: throwInvalidHookError,
      useOptimistic: throwInvalidHookError,
      useMemoCache: throwInvalidHookError,
      useCacheRefresh: throwInvalidHookError,
      useEffectEvent: throwInvalidHookError
    };
    var HooksDispatcherOnMount = {
      readContext,
      use,
      useCallback: function(callback, deps) {
        mountWorkInProgressHook().memoizedState = [
          callback,
          void 0 === deps ? null : deps
        ];
        return callback;
      },
      useContext: readContext,
      useEffect: mountEffect,
      useImperativeHandle: function(ref, create, deps) {
        deps = null !== deps && void 0 !== deps ? deps.concat([ref]) : null;
        mountEffectImpl(
          4194308,
          4,
          imperativeHandleEffect.bind(null, create, ref),
          deps
        );
      },
      useLayoutEffect: function(create, deps) {
        return mountEffectImpl(4194308, 4, create, deps);
      },
      useInsertionEffect: function(create, deps) {
        mountEffectImpl(4, 2, create, deps);
      },
      useMemo: function(nextCreate, deps) {
        var hook = mountWorkInProgressHook();
        deps = void 0 === deps ? null : deps;
        var nextValue = nextCreate();
        if (shouldDoubleInvokeUserFnsInHooksDEV) {
          setIsStrictModeForDevtools(true);
          try {
            nextCreate();
          } finally {
            setIsStrictModeForDevtools(false);
          }
        }
        hook.memoizedState = [nextValue, deps];
        return nextValue;
      },
      useReducer: function(reducer, initialArg, init2) {
        var hook = mountWorkInProgressHook();
        if (void 0 !== init2) {
          var initialState = init2(initialArg);
          if (shouldDoubleInvokeUserFnsInHooksDEV) {
            setIsStrictModeForDevtools(true);
            try {
              init2(initialArg);
            } finally {
              setIsStrictModeForDevtools(false);
            }
          }
        } else initialState = initialArg;
        hook.memoizedState = hook.baseState = initialState;
        reducer = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: reducer,
          lastRenderedState: initialState
        };
        hook.queue = reducer;
        reducer = reducer.dispatch = dispatchReducerAction.bind(
          null,
          currentlyRenderingFiber,
          reducer
        );
        return [hook.memoizedState, reducer];
      },
      useRef: function(initialValue) {
        var hook = mountWorkInProgressHook();
        initialValue = { current: initialValue };
        return hook.memoizedState = initialValue;
      },
      useState: function(initialState) {
        initialState = mountStateImpl(initialState);
        var queue = initialState.queue, dispatch = dispatchSetState.bind(null, currentlyRenderingFiber, queue);
        queue.dispatch = dispatch;
        return [initialState.memoizedState, dispatch];
      },
      useDebugValue: mountDebugValue,
      useDeferredValue: function(value, initialValue) {
        var hook = mountWorkInProgressHook();
        return mountDeferredValueImpl(hook, value, initialValue);
      },
      useTransition: function() {
        var stateHook = mountStateImpl(false);
        stateHook = startTransition.bind(
          null,
          currentlyRenderingFiber,
          stateHook.queue,
          true,
          false
        );
        mountWorkInProgressHook().memoizedState = stateHook;
        return [false, stateHook];
      },
      useSyncExternalStore: function(subscribe2, getSnapshot, getServerSnapshot) {
        var fiber = currentlyRenderingFiber, hook = mountWorkInProgressHook();
        if (isHydrating) {
          if (void 0 === getServerSnapshot)
            throw Error(formatProdErrorMessage(407));
          getServerSnapshot = getServerSnapshot();
        } else {
          getServerSnapshot = getSnapshot();
          if (null === workInProgressRoot)
            throw Error(formatProdErrorMessage(349));
          0 !== (workInProgressRootRenderLanes & 127) || pushStoreConsistencyCheck(fiber, getSnapshot, getServerSnapshot);
        }
        hook.memoizedState = getServerSnapshot;
        var inst = { value: getServerSnapshot, getSnapshot };
        hook.queue = inst;
        mountEffect(subscribeToStore.bind(null, fiber, inst, subscribe2), [
          subscribe2
        ]);
        fiber.flags |= 2048;
        pushSimpleEffect(
          9,
          { destroy: void 0 },
          updateStoreInstance.bind(
            null,
            fiber,
            inst,
            getServerSnapshot,
            getSnapshot
          ),
          null
        );
        return getServerSnapshot;
      },
      useId: function() {
        var hook = mountWorkInProgressHook(), identifierPrefix = workInProgressRoot.identifierPrefix;
        if (isHydrating) {
          var JSCompiler_inline_result = treeContextOverflow;
          var idWithLeadingBit = treeContextId;
          JSCompiler_inline_result = (idWithLeadingBit & ~(1 << 32 - clz32(idWithLeadingBit) - 1)).toString(32) + JSCompiler_inline_result;
          identifierPrefix = "_" + identifierPrefix + "R_" + JSCompiler_inline_result;
          JSCompiler_inline_result = localIdCounter++;
          0 < JSCompiler_inline_result && (identifierPrefix += "H" + JSCompiler_inline_result.toString(32));
          identifierPrefix += "_";
        } else
          JSCompiler_inline_result = globalClientIdCounter++, identifierPrefix = "_" + identifierPrefix + "r_" + JSCompiler_inline_result.toString(32) + "_";
        return hook.memoizedState = identifierPrefix;
      },
      useHostTransitionStatus,
      useFormState: mountActionState,
      useActionState: mountActionState,
      useOptimistic: function(passthrough) {
        var hook = mountWorkInProgressHook();
        hook.memoizedState = hook.baseState = passthrough;
        var queue = {
          pending: null,
          lanes: 0,
          dispatch: null,
          lastRenderedReducer: null,
          lastRenderedState: null
        };
        hook.queue = queue;
        hook = dispatchOptimisticSetState.bind(
          null,
          currentlyRenderingFiber,
          true,
          queue
        );
        queue.dispatch = hook;
        return [passthrough, hook];
      },
      useMemoCache,
      useCacheRefresh: function() {
        return mountWorkInProgressHook().memoizedState = refreshCache.bind(
          null,
          currentlyRenderingFiber
        );
      },
      useEffectEvent: function(callback) {
        var hook = mountWorkInProgressHook(), ref = { impl: callback };
        hook.memoizedState = ref;
        return function() {
          if (0 !== (executionContext & 2))
            throw Error(formatProdErrorMessage(440));
          return ref.impl.apply(void 0, arguments);
        };
      }
    };
    var HooksDispatcherOnUpdate = {
      readContext,
      use,
      useCallback: updateCallback,
      useContext: readContext,
      useEffect: updateEffect,
      useImperativeHandle: updateImperativeHandle,
      useInsertionEffect: updateInsertionEffect,
      useLayoutEffect: updateLayoutEffect,
      useMemo: updateMemo,
      useReducer: updateReducer,
      useRef: updateRef,
      useState: function() {
        return updateReducer(basicStateReducer);
      },
      useDebugValue: mountDebugValue,
      useDeferredValue: function(value, initialValue) {
        var hook = updateWorkInProgressHook();
        return updateDeferredValueImpl(
          hook,
          currentHook.memoizedState,
          value,
          initialValue
        );
      },
      useTransition: function() {
        var booleanOrThenable = updateReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
        return [
          "boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable),
          start
        ];
      },
      useSyncExternalStore: updateSyncExternalStore,
      useId: updateId,
      useHostTransitionStatus,
      useFormState: updateActionState,
      useActionState: updateActionState,
      useOptimistic: function(passthrough, reducer) {
        var hook = updateWorkInProgressHook();
        return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
      },
      useMemoCache,
      useCacheRefresh: updateRefresh,
      useEffectEvent: updateEvent
    };
    var HooksDispatcherOnRerender = {
      readContext,
      use,
      useCallback: updateCallback,
      useContext: readContext,
      useEffect: updateEffect,
      useImperativeHandle: updateImperativeHandle,
      useInsertionEffect: updateInsertionEffect,
      useLayoutEffect: updateLayoutEffect,
      useMemo: updateMemo,
      useReducer: rerenderReducer,
      useRef: updateRef,
      useState: function() {
        return rerenderReducer(basicStateReducer);
      },
      useDebugValue: mountDebugValue,
      useDeferredValue: function(value, initialValue) {
        var hook = updateWorkInProgressHook();
        return null === currentHook ? mountDeferredValueImpl(hook, value, initialValue) : updateDeferredValueImpl(
          hook,
          currentHook.memoizedState,
          value,
          initialValue
        );
      },
      useTransition: function() {
        var booleanOrThenable = rerenderReducer(basicStateReducer)[0], start = updateWorkInProgressHook().memoizedState;
        return [
          "boolean" === typeof booleanOrThenable ? booleanOrThenable : useThenable(booleanOrThenable),
          start
        ];
      },
      useSyncExternalStore: updateSyncExternalStore,
      useId: updateId,
      useHostTransitionStatus,
      useFormState: rerenderActionState,
      useActionState: rerenderActionState,
      useOptimistic: function(passthrough, reducer) {
        var hook = updateWorkInProgressHook();
        if (null !== currentHook)
          return updateOptimisticImpl(hook, currentHook, passthrough, reducer);
        hook.baseState = passthrough;
        return [passthrough, hook.queue.dispatch];
      },
      useMemoCache,
      useCacheRefresh: updateRefresh,
      useEffectEvent: updateEvent
    };
    function applyDerivedStateFromProps(workInProgress2, ctor, getDerivedStateFromProps, nextProps) {
      ctor = workInProgress2.memoizedState;
      getDerivedStateFromProps = getDerivedStateFromProps(nextProps, ctor);
      getDerivedStateFromProps = null === getDerivedStateFromProps || void 0 === getDerivedStateFromProps ? ctor : assign({}, ctor, getDerivedStateFromProps);
      workInProgress2.memoizedState = getDerivedStateFromProps;
      0 === workInProgress2.lanes && (workInProgress2.updateQueue.baseState = getDerivedStateFromProps);
    }
    var classComponentUpdater = {
      enqueueSetState: function(inst, payload, callback) {
        inst = inst._reactInternals;
        var lane = requestUpdateLane(), update = createUpdate(lane);
        update.payload = payload;
        void 0 !== callback && null !== callback && (update.callback = callback);
        payload = enqueueUpdate(inst, update, lane);
        null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
      },
      enqueueReplaceState: function(inst, payload, callback) {
        inst = inst._reactInternals;
        var lane = requestUpdateLane(), update = createUpdate(lane);
        update.tag = 1;
        update.payload = payload;
        void 0 !== callback && null !== callback && (update.callback = callback);
        payload = enqueueUpdate(inst, update, lane);
        null !== payload && (scheduleUpdateOnFiber(payload, inst, lane), entangleTransitions(payload, inst, lane));
      },
      enqueueForceUpdate: function(inst, callback) {
        inst = inst._reactInternals;
        var lane = requestUpdateLane(), update = createUpdate(lane);
        update.tag = 2;
        void 0 !== callback && null !== callback && (update.callback = callback);
        callback = enqueueUpdate(inst, update, lane);
        null !== callback && (scheduleUpdateOnFiber(callback, inst, lane), entangleTransitions(callback, inst, lane));
      }
    };
    function checkShouldComponentUpdate(workInProgress2, ctor, oldProps, newProps, oldState, newState, nextContext) {
      workInProgress2 = workInProgress2.stateNode;
      return "function" === typeof workInProgress2.shouldComponentUpdate ? workInProgress2.shouldComponentUpdate(newProps, newState, nextContext) : ctor.prototype && ctor.prototype.isPureReactComponent ? !shallowEqual(oldProps, newProps) || !shallowEqual(oldState, newState) : true;
    }
    function callComponentWillReceiveProps(workInProgress2, instance, newProps, nextContext) {
      workInProgress2 = instance.state;
      "function" === typeof instance.componentWillReceiveProps && instance.componentWillReceiveProps(newProps, nextContext);
      "function" === typeof instance.UNSAFE_componentWillReceiveProps && instance.UNSAFE_componentWillReceiveProps(newProps, nextContext);
      instance.state !== workInProgress2 && classComponentUpdater.enqueueReplaceState(instance, instance.state, null);
    }
    function resolveClassComponentProps(Component, baseProps) {
      var newProps = baseProps;
      if ("ref" in baseProps) {
        newProps = {};
        for (var propName in baseProps)
          "ref" !== propName && (newProps[propName] = baseProps[propName]);
      }
      if (Component = Component.defaultProps) {
        newProps === baseProps && (newProps = assign({}, newProps));
        for (var propName$77 in Component)
          void 0 === newProps[propName$77] && (newProps[propName$77] = Component[propName$77]);
      }
      return newProps;
    }
    function defaultOnUncaughtError(error) {
      reportGlobalError(error);
    }
    function defaultOnCaughtError(error) {
      console.error(error);
    }
    function defaultOnRecoverableError(error) {
      reportGlobalError(error);
    }
    function logUncaughtError(root2, errorInfo) {
      try {
        var onUncaughtError = root2.onUncaughtError;
        onUncaughtError(errorInfo.value, { componentStack: errorInfo.stack });
      } catch (e$78) {
        setTimeout(function() {
          throw e$78;
        });
      }
    }
    function logCaughtError(root2, boundary, errorInfo) {
      try {
        var onCaughtError = root2.onCaughtError;
        onCaughtError(errorInfo.value, {
          componentStack: errorInfo.stack,
          errorBoundary: 1 === boundary.tag ? boundary.stateNode : null
        });
      } catch (e$79) {
        setTimeout(function() {
          throw e$79;
        });
      }
    }
    function createRootErrorUpdate(root2, errorInfo, lane) {
      lane = createUpdate(lane);
      lane.tag = 3;
      lane.payload = { element: null };
      lane.callback = function() {
        logUncaughtError(root2, errorInfo);
      };
      return lane;
    }
    function createClassErrorUpdate(lane) {
      lane = createUpdate(lane);
      lane.tag = 3;
      return lane;
    }
    function initializeClassErrorUpdate(update, root2, fiber, errorInfo) {
      var getDerivedStateFromError = fiber.type.getDerivedStateFromError;
      if ("function" === typeof getDerivedStateFromError) {
        var error = errorInfo.value;
        update.payload = function() {
          return getDerivedStateFromError(error);
        };
        update.callback = function() {
          logCaughtError(root2, fiber, errorInfo);
        };
      }
      var inst = fiber.stateNode;
      null !== inst && "function" === typeof inst.componentDidCatch && (update.callback = function() {
        logCaughtError(root2, fiber, errorInfo);
        "function" !== typeof getDerivedStateFromError && (null === legacyErrorBoundariesThatAlreadyFailed ? legacyErrorBoundariesThatAlreadyFailed = /* @__PURE__ */ new Set([this]) : legacyErrorBoundariesThatAlreadyFailed.add(this));
        var stack = errorInfo.stack;
        this.componentDidCatch(errorInfo.value, {
          componentStack: null !== stack ? stack : ""
        });
      });
    }
    function throwException(root2, returnFiber, sourceFiber, value, rootRenderLanes) {
      sourceFiber.flags |= 32768;
      if (null !== value && "object" === typeof value && "function" === typeof value.then) {
        returnFiber = sourceFiber.alternate;
        null !== returnFiber && propagateParentContextChanges(
          returnFiber,
          sourceFiber,
          rootRenderLanes,
          true
        );
        sourceFiber = suspenseHandlerStackCursor.current;
        if (null !== sourceFiber) {
          switch (sourceFiber.tag) {
            case 31:
            case 13:
            case 19:
              return null === shellBoundary ? renderDidSuspendDelayIfPossible() : null === sourceFiber.alternate && 0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 3), sourceFiber.flags &= -257, sourceFiber.flags |= 65536, sourceFiber.lanes = rootRenderLanes, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? sourceFiber.updateQueue = /* @__PURE__ */ new Set([value]) : returnFiber.add(value), attachPingListener(root2, value, rootRenderLanes)), false;
            case 22:
              return sourceFiber.flags |= 65536, value === noopSuspenseyCommitThenable ? sourceFiber.flags |= 16384 : (returnFiber = sourceFiber.updateQueue, null === returnFiber ? (returnFiber = {
                transitions: null,
                markerInstances: null,
                retryQueue: /* @__PURE__ */ new Set([value])
              }, sourceFiber.updateQueue = returnFiber) : (sourceFiber = returnFiber.retryQueue, null === sourceFiber ? returnFiber.retryQueue = /* @__PURE__ */ new Set([value]) : sourceFiber.add(value)), attachPingListener(root2, value, rootRenderLanes)), false;
          }
          throw Error(formatProdErrorMessage(435, sourceFiber.tag));
        }
        attachPingListener(root2, value, rootRenderLanes);
        renderDidSuspendDelayIfPossible();
        return false;
      }
      if (isHydrating)
        return returnFiber = suspenseHandlerStackCursor.current, null !== returnFiber ? (0 === (returnFiber.flags & 65536) && (returnFiber.flags |= 256), returnFiber.flags |= 65536, returnFiber.lanes = rootRenderLanes, value !== HydrationMismatchException && (root2 = Error(formatProdErrorMessage(422), { cause: value }), queueHydrationError(createCapturedValueAtFiber(root2, sourceFiber)))) : (value !== HydrationMismatchException && (returnFiber = Error(formatProdErrorMessage(423), {
          cause: value
        }), queueHydrationError(
          createCapturedValueAtFiber(returnFiber, sourceFiber)
        )), root2 = root2.current.alternate, root2.flags |= 65536, rootRenderLanes &= -rootRenderLanes, root2.lanes |= rootRenderLanes, value = createCapturedValueAtFiber(value, sourceFiber), rootRenderLanes = createRootErrorUpdate(
          root2.stateNode,
          value,
          rootRenderLanes
        ), enqueueCapturedUpdate(root2, rootRenderLanes), 4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2)), false;
      var wrapperError = Error(formatProdErrorMessage(520), { cause: value });
      wrapperError = createCapturedValueAtFiber(wrapperError, sourceFiber);
      null === workInProgressRootConcurrentErrors ? workInProgressRootConcurrentErrors = [wrapperError] : workInProgressRootConcurrentErrors.push(wrapperError);
      4 !== workInProgressRootExitStatus && (workInProgressRootExitStatus = 2);
      if (null === returnFiber) return true;
      value = createCapturedValueAtFiber(value, sourceFiber);
      sourceFiber = returnFiber;
      do {
        switch (sourceFiber.tag) {
          case 3:
            return sourceFiber.flags |= 65536, root2 = rootRenderLanes & -rootRenderLanes, sourceFiber.lanes |= root2, root2 = createRootErrorUpdate(sourceFiber.stateNode, value, root2), enqueueCapturedUpdate(sourceFiber, root2), false;
          case 1:
            returnFiber = sourceFiber.type;
            wrapperError = sourceFiber.stateNode;
            if (0 === (sourceFiber.flags & 128) && ("function" === typeof returnFiber.getDerivedStateFromError || null !== wrapperError && "function" === typeof wrapperError.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(wrapperError))))
              return sourceFiber.flags |= 65536, rootRenderLanes &= -rootRenderLanes, sourceFiber.lanes |= rootRenderLanes, rootRenderLanes = createClassErrorUpdate(rootRenderLanes), initializeClassErrorUpdate(
                rootRenderLanes,
                root2,
                sourceFiber,
                value
              ), enqueueCapturedUpdate(sourceFiber, rootRenderLanes), false;
            break;
          case 22:
            if (null !== sourceFiber.memoizedState)
              return sourceFiber.flags |= 65536, false;
        }
        sourceFiber = sourceFiber.return;
      } while (null !== sourceFiber);
      return false;
    }
    var SelectiveHydrationException = Error(formatProdErrorMessage(461));
    var didReceiveUpdate = false;
    function reconcileChildren(current, workInProgress2, nextChildren, renderLanes2) {
      workInProgress2.child = null === current ? mountChildFibers(workInProgress2, null, nextChildren, renderLanes2) : reconcileChildFibers(
        workInProgress2,
        current.child,
        nextChildren,
        renderLanes2
      );
    }
    function updateForwardRef(current, workInProgress2, Component, nextProps, renderLanes2) {
      Component = Component.render;
      var ref = workInProgress2.ref;
      if ("ref" in nextProps) {
        var propsWithoutRef = {};
        for (var key in nextProps)
          "ref" !== key && (propsWithoutRef[key] = nextProps[key]);
      } else propsWithoutRef = nextProps;
      prepareToReadContext(workInProgress2);
      nextProps = renderWithHooks(
        current,
        workInProgress2,
        Component,
        propsWithoutRef,
        ref,
        renderLanes2
      );
      key = checkDidRenderIdHook();
      if (null !== current && !didReceiveUpdate)
        return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
      isHydrating && key && pushMaterializedTreeId(workInProgress2);
      workInProgress2.flags |= 1;
      reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
      return workInProgress2.child;
    }
    function updateMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
      if (null === current) {
        var type = Component.type;
        if ("function" === typeof type && !shouldConstruct(type) && void 0 === type.defaultProps && null === Component.compare)
          return workInProgress2.tag = 15, workInProgress2.type = type, updateSimpleMemoComponent(
            current,
            workInProgress2,
            type,
            nextProps,
            renderLanes2
          );
        current = createFiberFromTypeAndProps(
          Component.type,
          null,
          nextProps,
          workInProgress2,
          workInProgress2.mode,
          renderLanes2
        );
        current.ref = workInProgress2.ref;
        current.return = workInProgress2;
        return workInProgress2.child = current;
      }
      type = current.child;
      if (!checkScheduledUpdateOrContext(current, renderLanes2)) {
        var prevProps = type.memoizedProps;
        Component = Component.compare;
        Component = null !== Component ? Component : shallowEqual;
        if (Component(prevProps, nextProps) && current.ref === workInProgress2.ref)
          return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
      }
      workInProgress2.flags |= 1;
      current = createWorkInProgress(type, nextProps);
      current.ref = workInProgress2.ref;
      current.return = workInProgress2;
      return workInProgress2.child = current;
    }
    function updateSimpleMemoComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
      if (null !== current) {
        var prevProps = current.memoizedProps;
        if (shallowEqual(prevProps, nextProps) && current.ref === workInProgress2.ref)
          if (didReceiveUpdate = false, workInProgress2.pendingProps = nextProps = prevProps, checkScheduledUpdateOrContext(current, renderLanes2))
            0 !== (current.flags & 131072) && (didReceiveUpdate = true);
          else
            return workInProgress2.lanes = current.lanes, bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
      }
      return updateFunctionComponent(
        current,
        workInProgress2,
        Component,
        nextProps,
        renderLanes2
      );
    }
    function updateOffscreenComponent(current, workInProgress2, renderLanes2, nextProps) {
      var nextChildren = nextProps.children, prevState = null !== current ? current.memoizedState : null;
      null === current && null === workInProgress2.stateNode && (workInProgress2.stateNode = {
        _visibility: 1,
        _pendingMarkers: null,
        _retryCache: null,
        _transitions: null
      });
      if ("hidden" === nextProps.mode) {
        if (0 !== (workInProgress2.flags & 128)) {
          prevState = null !== prevState ? prevState.baseLanes | renderLanes2 : renderLanes2;
          if (null !== current) {
            nextProps = workInProgress2.child = current.child;
            for (nextChildren = 0; null !== nextProps; )
              nextChildren = nextChildren | nextProps.lanes | nextProps.childLanes, nextProps = nextProps.sibling;
            nextProps = nextChildren & ~prevState;
          } else nextProps = 0, workInProgress2.child = null;
          return deferHiddenOffscreenComponent(
            current,
            workInProgress2,
            prevState,
            renderLanes2,
            nextProps
          );
        }
        if (0 !== (renderLanes2 & 536870912))
          workInProgress2.memoizedState = { baseLanes: 0, cachePool: null }, null !== current && pushTransition(
            workInProgress2,
            null !== prevState ? prevState.cachePool : null
          ), null !== prevState ? pushHiddenContext(workInProgress2, prevState) : reuseHiddenContextOnStack(), pushOffscreenSuspenseHandler(workInProgress2);
        else
          return nextProps = workInProgress2.lanes = 536870912, deferHiddenOffscreenComponent(
            current,
            workInProgress2,
            null !== prevState ? prevState.baseLanes | renderLanes2 : renderLanes2,
            renderLanes2,
            nextProps
          );
      } else
        null !== prevState ? (pushTransition(workInProgress2, prevState.cachePool), pushHiddenContext(workInProgress2, prevState), reuseSuspenseHandlerOnStack(), workInProgress2.memoizedState = null) : (null !== current && pushTransition(workInProgress2, null), reuseHiddenContextOnStack(), reuseSuspenseHandlerOnStack());
      reconcileChildren(current, workInProgress2, nextChildren, renderLanes2);
      return workInProgress2.child;
    }
    function bailoutOffscreenComponent(current, workInProgress2) {
      null !== current && 22 === current.tag || null !== workInProgress2.stateNode || (workInProgress2.stateNode = {
        _visibility: 1,
        _pendingMarkers: null,
        _retryCache: null,
        _transitions: null
      });
      return workInProgress2.sibling;
    }
    function deferHiddenOffscreenComponent(current, workInProgress2, nextBaseLanes, renderLanes2, remainingChildLanes) {
      var JSCompiler_inline_result = peekCacheFromPool();
      JSCompiler_inline_result = null === JSCompiler_inline_result ? null : { parent: CacheContext._currentValue, pool: JSCompiler_inline_result };
      workInProgress2.memoizedState = {
        baseLanes: nextBaseLanes,
        cachePool: JSCompiler_inline_result
      };
      null !== current && pushTransition(workInProgress2, null);
      reuseHiddenContextOnStack();
      pushOffscreenSuspenseHandler(workInProgress2);
      null !== current && propagateParentContextChanges(current, workInProgress2, renderLanes2, true);
      workInProgress2.childLanes = remainingChildLanes;
      return null;
    }
    function mountActivityChildren(workInProgress2, nextProps) {
      nextProps = mountWorkInProgressOffscreenFiber(
        { mode: nextProps.mode, children: nextProps.children },
        workInProgress2.mode
      );
      nextProps.ref = workInProgress2.ref;
      workInProgress2.child = nextProps;
      nextProps.return = workInProgress2;
      return nextProps;
    }
    function retryActivityComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
      reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
      current = mountActivityChildren(workInProgress2, workInProgress2.pendingProps);
      current.flags |= 2;
      popSuspenseHandler(workInProgress2);
      workInProgress2.memoizedState = null;
      return current;
    }
    function updateActivityComponent(current, workInProgress2, renderLanes2) {
      var nextProps = workInProgress2.pendingProps, didSuspend = 0 !== (workInProgress2.flags & 128);
      workInProgress2.flags &= -129;
      if (null === current) {
        if (isHydrating) {
          if ("hidden" === nextProps.mode)
            return current = mountActivityChildren(workInProgress2, nextProps), workInProgress2.lanes = 536870912, current.memoizedState = { baseLanes: 0, cachePool: null }, bailoutOffscreenComponent(null, current);
          pushDehydratedActivitySuspenseHandler(workInProgress2);
          (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
            current,
            rootOrSingletonContext
          ), current = null !== current && "&" === current.data ? current : null, null !== current && (workInProgress2.memoizedState = {
            dehydrated: current,
            treeContext: null !== treeContextProvider ? { id: treeContextId, overflow: treeContextOverflow } : null,
            retryLane: 536870912,
            hydrationErrors: null
          }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null;
          if (null === current) throw throwOnHydrationMismatch(workInProgress2);
          workInProgress2.lanes = 536870912;
          return null;
        }
        return mountActivityChildren(workInProgress2, nextProps);
      }
      var prevState = current.memoizedState;
      if (null !== prevState) {
        var dehydrated = prevState.dehydrated;
        pushDehydratedActivitySuspenseHandler(workInProgress2);
        if (didSuspend)
          if (workInProgress2.flags & 256)
            workInProgress2.flags &= -257, workInProgress2 = retryActivityComponentWithoutHydrating(
              current,
              workInProgress2,
              renderLanes2
            );
          else if (null !== workInProgress2.memoizedState)
            workInProgress2.child = current.child, workInProgress2.flags |= 128, workInProgress2 = null;
          else throw Error(formatProdErrorMessage(558));
        else if (didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, false), didSuspend = 0 !== (renderLanes2 & current.childLanes), didReceiveUpdate || didSuspend) {
          if (null === currentTreeHiddenStackCursor.current) {
            nextProps = workInProgressRoot;
            if (null !== nextProps && (dehydrated = getBumpedLaneForHydration(nextProps, renderLanes2), 0 !== dehydrated && dehydrated !== prevState.retryLane))
              throw prevState.retryLane = dehydrated, enqueueConcurrentRenderForLane(current, dehydrated), scheduleUpdateOnFiber(nextProps, current, dehydrated), SelectiveHydrationException;
            renderDidSuspendDelayIfPossible();
          }
          workInProgress2 = retryActivityComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        } else
          current = prevState.treeContext, nextHydratableInstance = getNextHydratable(dehydrated.nextSibling), hydrationParentFiber = workInProgress2, isHydrating = true, hydrationErrors = null, rootOrSingletonContext = false, null !== current && restoreSuspendedTreeContext(workInProgress2, current), workInProgress2 = mountActivityChildren(workInProgress2, nextProps), workInProgress2.flags |= 134221824;
        return workInProgress2;
      }
      current = createWorkInProgress(current.child, {
        mode: nextProps.mode,
        children: nextProps.children
      });
      current.ref = workInProgress2.ref;
      workInProgress2.child = current;
      current.return = workInProgress2;
      return current;
    }
    function markRef(current, workInProgress2) {
      var ref = workInProgress2.ref;
      if (null === ref)
        null !== current && null !== current.ref && (workInProgress2.flags |= 4194816);
      else {
        if ("function" !== typeof ref && "object" !== typeof ref)
          throw Error(formatProdErrorMessage(284));
        if (null === current || current.ref !== ref)
          workInProgress2.flags |= 4194816;
      }
    }
    function updateFunctionComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
      prepareToReadContext(workInProgress2);
      Component = renderWithHooks(
        current,
        workInProgress2,
        Component,
        nextProps,
        void 0,
        renderLanes2
      );
      nextProps = checkDidRenderIdHook();
      if (null !== current && !didReceiveUpdate)
        return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
      isHydrating && nextProps && pushMaterializedTreeId(workInProgress2);
      workInProgress2.flags |= 1;
      reconcileChildren(current, workInProgress2, Component, renderLanes2);
      return workInProgress2.child;
    }
    function replayFunctionComponent(current, workInProgress2, nextProps, Component, secondArg, renderLanes2) {
      prepareToReadContext(workInProgress2);
      workInProgress2.updateQueue = null;
      nextProps = renderWithHooksAgain(
        workInProgress2,
        Component,
        nextProps,
        secondArg
      );
      finishRenderingHooks(current);
      Component = checkDidRenderIdHook();
      if (null !== current && !didReceiveUpdate)
        return bailoutHooks(current, workInProgress2, renderLanes2), bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
      isHydrating && Component && pushMaterializedTreeId(workInProgress2);
      workInProgress2.flags |= 1;
      reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
      return workInProgress2.child;
    }
    function updateClassComponent(current, workInProgress2, Component, nextProps, renderLanes2) {
      prepareToReadContext(workInProgress2);
      if (null === workInProgress2.stateNode) {
        var context = emptyContextObject, contextType = Component.contextType;
        "object" === typeof contextType && null !== contextType && (context = readContext(contextType));
        context = new Component(nextProps, context);
        workInProgress2.memoizedState = null !== context.state && void 0 !== context.state ? context.state : null;
        context.updater = classComponentUpdater;
        workInProgress2.stateNode = context;
        context._reactInternals = workInProgress2;
        context = workInProgress2.stateNode;
        context.props = nextProps;
        context.state = workInProgress2.memoizedState;
        context.refs = {};
        initializeUpdateQueue(workInProgress2);
        contextType = Component.contextType;
        context.context = "object" === typeof contextType && null !== contextType ? readContext(contextType) : emptyContextObject;
        context.state = workInProgress2.memoizedState;
        contextType = Component.getDerivedStateFromProps;
        "function" === typeof contextType && (applyDerivedStateFromProps(
          workInProgress2,
          Component,
          contextType,
          nextProps
        ), context.state = workInProgress2.memoizedState);
        "function" === typeof Component.getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || (contextType = context.state, "function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount(), contextType !== context.state && classComponentUpdater.enqueueReplaceState(context, context.state, null), processUpdateQueue(workInProgress2, nextProps, context, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction(), context.state = workInProgress2.memoizedState);
        "function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308);
        nextProps = true;
      } else if (null === current) {
        context = workInProgress2.stateNode;
        var unresolvedOldProps = workInProgress2.memoizedProps, oldProps = resolveClassComponentProps(Component, unresolvedOldProps);
        context.props = oldProps;
        var oldContext = context.context, contextType$jscomp$0 = Component.contextType;
        contextType = emptyContextObject;
        "object" === typeof contextType$jscomp$0 && null !== contextType$jscomp$0 && (contextType = readContext(contextType$jscomp$0));
        var getDerivedStateFromProps = Component.getDerivedStateFromProps;
        contextType$jscomp$0 = "function" === typeof getDerivedStateFromProps || "function" === typeof context.getSnapshotBeforeUpdate;
        unresolvedOldProps = workInProgress2.pendingProps !== unresolvedOldProps;
        contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (unresolvedOldProps || oldContext !== contextType) && callComponentWillReceiveProps(
          workInProgress2,
          context,
          nextProps,
          contextType
        );
        hasForceUpdate = false;
        var oldState = workInProgress2.memoizedState;
        context.state = oldState;
        processUpdateQueue(workInProgress2, nextProps, context, renderLanes2);
        suspendIfUpdateReadFromEntangledAsyncAction();
        oldContext = workInProgress2.memoizedState;
        unresolvedOldProps || oldState !== oldContext || hasForceUpdate ? ("function" === typeof getDerivedStateFromProps && (applyDerivedStateFromProps(
          workInProgress2,
          Component,
          getDerivedStateFromProps,
          nextProps
        ), oldContext = workInProgress2.memoizedState), (oldProps = hasForceUpdate || checkShouldComponentUpdate(
          workInProgress2,
          Component,
          oldProps,
          nextProps,
          oldState,
          oldContext,
          contextType
        )) ? (contextType$jscomp$0 || "function" !== typeof context.UNSAFE_componentWillMount && "function" !== typeof context.componentWillMount || ("function" === typeof context.componentWillMount && context.componentWillMount(), "function" === typeof context.UNSAFE_componentWillMount && context.UNSAFE_componentWillMount()), "function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308)) : ("function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = oldContext), context.props = nextProps, context.state = oldContext, context.context = contextType, nextProps = oldProps) : ("function" === typeof context.componentDidMount && (workInProgress2.flags |= 4194308), nextProps = false);
      } else {
        context = workInProgress2.stateNode;
        cloneUpdateQueue(current, workInProgress2);
        contextType = workInProgress2.memoizedProps;
        contextType$jscomp$0 = resolveClassComponentProps(Component, contextType);
        context.props = contextType$jscomp$0;
        getDerivedStateFromProps = workInProgress2.pendingProps;
        oldState = context.context;
        oldContext = Component.contextType;
        oldProps = emptyContextObject;
        "object" === typeof oldContext && null !== oldContext && (oldProps = readContext(oldContext));
        unresolvedOldProps = Component.getDerivedStateFromProps;
        (oldContext = "function" === typeof unresolvedOldProps || "function" === typeof context.getSnapshotBeforeUpdate) || "function" !== typeof context.UNSAFE_componentWillReceiveProps && "function" !== typeof context.componentWillReceiveProps || (contextType !== getDerivedStateFromProps || oldState !== oldProps) && callComponentWillReceiveProps(
          workInProgress2,
          context,
          nextProps,
          oldProps
        );
        hasForceUpdate = false;
        oldState = workInProgress2.memoizedState;
        context.state = oldState;
        processUpdateQueue(workInProgress2, nextProps, context, renderLanes2);
        suspendIfUpdateReadFromEntangledAsyncAction();
        var newState = workInProgress2.memoizedState;
        contextType !== getDerivedStateFromProps || oldState !== newState || hasForceUpdate || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies) ? ("function" === typeof unresolvedOldProps && (applyDerivedStateFromProps(
          workInProgress2,
          Component,
          unresolvedOldProps,
          nextProps
        ), newState = workInProgress2.memoizedState), (contextType$jscomp$0 = hasForceUpdate || checkShouldComponentUpdate(
          workInProgress2,
          Component,
          contextType$jscomp$0,
          nextProps,
          oldState,
          newState,
          oldProps
        ) || null !== current && null !== current.dependencies && checkIfContextChanged(current.dependencies)) ? (oldContext || "function" !== typeof context.UNSAFE_componentWillUpdate && "function" !== typeof context.componentWillUpdate || ("function" === typeof context.componentWillUpdate && context.componentWillUpdate(nextProps, newState, oldProps), "function" === typeof context.UNSAFE_componentWillUpdate && context.UNSAFE_componentWillUpdate(
          nextProps,
          newState,
          oldProps
        )), "function" === typeof context.componentDidUpdate && (workInProgress2.flags |= 4), "function" === typeof context.getSnapshotBeforeUpdate && (workInProgress2.flags |= 1024)) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), workInProgress2.memoizedProps = nextProps, workInProgress2.memoizedState = newState), context.props = nextProps, context.state = newState, context.context = oldProps, nextProps = contextType$jscomp$0) : ("function" !== typeof context.componentDidUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 4), "function" !== typeof context.getSnapshotBeforeUpdate || contextType === current.memoizedProps && oldState === current.memoizedState || (workInProgress2.flags |= 1024), nextProps = false);
      }
      context = nextProps;
      markRef(current, workInProgress2);
      nextProps = 0 !== (workInProgress2.flags & 128);
      context || nextProps ? (context = workInProgress2.stateNode, Component = nextProps && "function" !== typeof Component.getDerivedStateFromError ? null : context.render(), workInProgress2.flags |= 1, null !== current && nextProps ? (workInProgress2.child = reconcileChildFibers(
        workInProgress2,
        current.child,
        null,
        renderLanes2
      ), workInProgress2.child = reconcileChildFibers(
        workInProgress2,
        null,
        Component,
        renderLanes2
      )) : reconcileChildren(current, workInProgress2, Component, renderLanes2), workInProgress2.memoizedState = context.state, current = workInProgress2.child) : current = bailoutOnAlreadyFinishedWork(
        current,
        workInProgress2,
        renderLanes2
      );
      return current;
    }
    function mountHostRootWithoutHydrating(current, workInProgress2, nextChildren, renderLanes2) {
      resetHydrationState();
      workInProgress2.flags |= 256;
      reconcileChildren(current, workInProgress2, nextChildren, renderLanes2);
      return workInProgress2.child;
    }
    var SUSPENDED_MARKER = {
      dehydrated: null,
      treeContext: null,
      retryLane: 0,
      hydrationErrors: null
    };
    function mountSuspenseOffscreenState(renderLanes2) {
      return { baseLanes: renderLanes2, cachePool: getSuspendedCache() };
    }
    function getRemainingWorkInPrimaryTree(current, primaryTreeDidDefer, renderLanes2) {
      current = null !== current ? current.childLanes & ~renderLanes2 : 0;
      primaryTreeDidDefer && (current |= workInProgressDeferredLane);
      return current;
    }
    function updateSuspenseComponent(current, workInProgress2, renderLanes2) {
      var nextProps = workInProgress2.pendingProps, showFallback = false, didSuspend = 0 !== (workInProgress2.flags & 128), JSCompiler_temp;
      (JSCompiler_temp = didSuspend) || (JSCompiler_temp = null !== current && null === current.memoizedState ? false : 0 !== (suspenseStackCursor.current & 2));
      JSCompiler_temp && (showFallback = true, workInProgress2.flags &= -129);
      JSCompiler_temp = 0 !== (workInProgress2.flags & 32);
      workInProgress2.flags &= -33;
      if (null === current) {
        if (isHydrating) {
          showFallback ? pushPrimaryTreeSuspenseHandler(workInProgress2) : reuseSuspenseHandlerOnStack();
          (current = nextHydratableInstance) ? (current = canHydrateHydrationBoundary(
            current,
            rootOrSingletonContext
          ), current = null !== current && "&" !== current.data ? current : null, null !== current && (workInProgress2.memoizedState = {
            dehydrated: current,
            treeContext: null !== treeContextProvider ? { id: treeContextId, overflow: treeContextOverflow } : null,
            retryLane: 536870912,
            hydrationErrors: null
          }, renderLanes2 = createFiberFromDehydratedFragment(current), renderLanes2.return = workInProgress2, workInProgress2.child = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null)) : current = null;
          if (null === current) throw throwOnHydrationMismatch(workInProgress2);
          isSuspenseInstanceFallback(current) ? workInProgress2.lanes = 32 : workInProgress2.lanes = 536870912;
          return null;
        }
        didSuspend = nextProps.children;
        nextProps = nextProps.fallback;
        if (showFallback)
          return reuseSuspenseHandlerOnStack(), showFallback = workInProgress2.mode, didSuspend = mountWorkInProgressOffscreenFiber(
            { mode: "hidden", children: didSuspend },
            showFallback
          ), nextProps = createFiberFromFragment(
            nextProps,
            showFallback,
            renderLanes2,
            null
          ), didSuspend.return = workInProgress2, nextProps.return = workInProgress2, didSuspend.sibling = nextProps, workInProgress2.child = didSuspend, nextProps = workInProgress2.child, nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2), nextProps.childLanes = getRemainingWorkInPrimaryTree(
            current,
            JSCompiler_temp,
            renderLanes2
          ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(null, nextProps);
        pushPrimaryTreeSuspenseHandler(workInProgress2);
        return mountSuspensePrimaryChildren(workInProgress2, didSuspend);
      }
      var prevState = current.memoizedState;
      if (null !== prevState) {
        var dehydrated$96 = prevState.dehydrated;
        if (null !== dehydrated$96)
          return updateDehydratedSuspenseComponent(
            current,
            workInProgress2,
            didSuspend,
            JSCompiler_temp,
            nextProps,
            dehydrated$96,
            prevState,
            renderLanes2
          );
      }
      if (showFallback)
        return reuseSuspenseHandlerOnStack(), showFallback = nextProps.fallback, didSuspend = workInProgress2.mode, prevState = current.child, dehydrated$96 = prevState.sibling, nextProps = createWorkInProgress(prevState, {
          mode: "hidden",
          children: nextProps.children
        }), nextProps.subtreeFlags = prevState.subtreeFlags & 1206910976, null !== dehydrated$96 ? showFallback = createWorkInProgress(dehydrated$96, showFallback) : (showFallback = createFiberFromFragment(
          showFallback,
          didSuspend,
          renderLanes2,
          null
        ), showFallback.flags |= 2), showFallback.return = workInProgress2, nextProps.return = workInProgress2, nextProps.sibling = showFallback, workInProgress2.child = nextProps, bailoutOffscreenComponent(null, nextProps), nextProps = workInProgress2.child, showFallback = current.child.memoizedState, null === showFallback ? showFallback = mountSuspenseOffscreenState(renderLanes2) : (didSuspend = showFallback.cachePool, null !== didSuspend ? (prevState = CacheContext._currentValue, didSuspend = didSuspend.parent !== prevState ? { parent: prevState, pool: prevState } : didSuspend) : didSuspend = getSuspendedCache(), showFallback = {
          baseLanes: showFallback.baseLanes | renderLanes2,
          cachePool: didSuspend
        }), nextProps.memoizedState = showFallback, nextProps.childLanes = getRemainingWorkInPrimaryTree(
          current,
          JSCompiler_temp,
          renderLanes2
        ), workInProgress2.memoizedState = SUSPENDED_MARKER, bailoutOffscreenComponent(current.child, nextProps);
      pushPrimaryTreeSuspenseHandler(workInProgress2);
      renderLanes2 = current.child;
      current = renderLanes2.sibling;
      renderLanes2 = createWorkInProgress(renderLanes2, {
        mode: "visible",
        children: nextProps.children
      });
      renderLanes2.return = workInProgress2;
      renderLanes2.sibling = null;
      null !== current && (JSCompiler_temp = workInProgress2.deletions, null === JSCompiler_temp ? (workInProgress2.deletions = [current], workInProgress2.flags |= 16) : JSCompiler_temp.push(current));
      workInProgress2.child = renderLanes2;
      workInProgress2.memoizedState = null;
      return renderLanes2;
    }
    function mountSuspensePrimaryChildren(workInProgress2, primaryChildren) {
      primaryChildren = mountWorkInProgressOffscreenFiber(
        { mode: "visible", children: primaryChildren },
        workInProgress2.mode
      );
      primaryChildren.return = workInProgress2;
      return workInProgress2.child = primaryChildren;
    }
    function mountWorkInProgressOffscreenFiber(offscreenProps, mode2) {
      offscreenProps = createFiberImplClass(22, offscreenProps, null, mode2);
      offscreenProps.lanes = 0;
      return offscreenProps;
    }
    function retrySuspenseComponentWithoutHydrating(current, workInProgress2, renderLanes2) {
      reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
      current = mountSuspensePrimaryChildren(
        workInProgress2,
        workInProgress2.pendingProps.children
      );
      current.flags |= 2;
      workInProgress2.memoizedState = null;
      return current;
    }
    function updateDehydratedSuspenseComponent(current, workInProgress2, didSuspend, didPrimaryChildrenDefer, nextProps, suspenseInstance, suspenseState, renderLanes2) {
      if (didSuspend) {
        if (workInProgress2.flags & 256)
          return pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags &= -257, retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        if (null !== workInProgress2.memoizedState)
          return reuseSuspenseHandlerOnStack(), workInProgress2.child = current.child, workInProgress2.flags |= 128, null;
        reuseSuspenseHandlerOnStack();
        suspenseInstance = nextProps.fallback;
        suspenseState = workInProgress2.mode;
        nextProps = mountWorkInProgressOffscreenFiber(
          { mode: "visible", children: nextProps.children },
          suspenseState
        );
        suspenseInstance = createFiberFromFragment(
          suspenseInstance,
          suspenseState,
          renderLanes2,
          null
        );
        suspenseInstance.flags |= 2;
        nextProps.return = workInProgress2;
        suspenseInstance.return = workInProgress2;
        nextProps.sibling = suspenseInstance;
        workInProgress2.child = nextProps;
        reconcileChildFibers(workInProgress2, current.child, null, renderLanes2);
        nextProps = workInProgress2.child;
        nextProps.memoizedState = mountSuspenseOffscreenState(renderLanes2);
        nextProps.childLanes = getRemainingWorkInPrimaryTree(
          current,
          didPrimaryChildrenDefer,
          renderLanes2
        );
        workInProgress2.memoizedState = SUSPENDED_MARKER;
        return bailoutOffscreenComponent(null, nextProps);
      }
      pushPrimaryTreeSuspenseHandler(workInProgress2);
      if (isSuspenseInstanceFallback(suspenseInstance)) {
        didPrimaryChildrenDefer = suspenseInstance.nextSibling && suspenseInstance.nextSibling.dataset;
        if (didPrimaryChildrenDefer) var digest = didPrimaryChildrenDefer.dgst;
        didPrimaryChildrenDefer = digest;
        "" !== didPrimaryChildrenDefer && (nextProps = Error(formatProdErrorMessage(419)), nextProps.stack = "", nextProps.digest = didPrimaryChildrenDefer, queueHydrationError({ value: nextProps, source: null, stack: null }));
        return retrySuspenseComponentWithoutHydrating(
          current,
          workInProgress2,
          renderLanes2
        );
      }
      didReceiveUpdate || propagateParentContextChanges(current, workInProgress2, renderLanes2, false);
      didPrimaryChildrenDefer = 0 !== (renderLanes2 & current.childLanes);
      if (didReceiveUpdate || didPrimaryChildrenDefer) {
        if (null !== currentTreeHiddenStackCursor.current)
          return retrySuspenseComponentWithoutHydrating(
            current,
            workInProgress2,
            renderLanes2
          );
        didPrimaryChildrenDefer = workInProgressRoot;
        if (null !== didPrimaryChildrenDefer && (nextProps = getBumpedLaneForHydration(
          didPrimaryChildrenDefer,
          renderLanes2
        ), 0 !== nextProps && nextProps !== suspenseState.retryLane))
          throw suspenseState.retryLane = nextProps, enqueueConcurrentRenderForLane(current, nextProps), scheduleUpdateOnFiber(didPrimaryChildrenDefer, current, nextProps), SelectiveHydrationException;
        isSuspenseInstancePending(suspenseInstance) || renderDidSuspendDelayIfPossible();
        return retrySuspenseComponentWithoutHydrating(
          current,
          workInProgress2,
          renderLanes2
        );
      }
      if (isSuspenseInstancePending(suspenseInstance))
        return workInProgress2.flags |= 192, workInProgress2.child = current.child, null;
      current = suspenseState.treeContext;
      nextHydratableInstance = getNextHydratable(suspenseInstance.nextSibling);
      hydrationParentFiber = workInProgress2;
      isHydrating = true;
      hydrationErrors = null;
      rootOrSingletonContext = false;
      null !== current && restoreSuspendedTreeContext(workInProgress2, current);
      workInProgress2 = mountSuspensePrimaryChildren(
        workInProgress2,
        nextProps.children
      );
      workInProgress2.flags |= 134221824;
      return workInProgress2;
    }
    function scheduleSuspenseWorkOnFiber(fiber, renderLanes2, propagationRoot) {
      fiber.lanes |= renderLanes2;
      var alternate = fiber.alternate;
      null !== alternate && (alternate.lanes |= renderLanes2);
      scheduleContextWorkOnParentPath(fiber.return, renderLanes2, propagationRoot);
    }
    function findLastContentRow(firstChild) {
      for (var lastContentRow = null; null !== firstChild; ) {
        var currentRow = firstChild.alternate;
        null !== currentRow && null === findFirstSuspended(currentRow) && (lastContentRow = firstChild);
        firstChild = firstChild.sibling;
      }
      return lastContentRow;
    }
    function initSuspenseListRenderState(workInProgress2, isBackwards, tail, lastContentRow, tailMode, treeForkCount2) {
      var renderState = workInProgress2.memoizedState;
      null === renderState ? workInProgress2.memoizedState = {
        isBackwards,
        rendering: null,
        renderingStartTime: 0,
        last: lastContentRow,
        tail,
        tailMode,
        treeForkCount: treeForkCount2
      } : (renderState.isBackwards = isBackwards, renderState.rendering = null, renderState.renderingStartTime = 0, renderState.last = lastContentRow, renderState.tail = tail, renderState.tailMode = tailMode, renderState.treeForkCount = treeForkCount2);
    }
    function reverseChildren(fiber) {
      var row = fiber.child;
      for (fiber.child = null; null !== row; ) {
        var nextRow = row.sibling;
        row.sibling = fiber.child;
        fiber.child = row;
        row = nextRow;
      }
    }
    function updateSuspenseListComponent(current, workInProgress2, renderLanes2) {
      var nextProps = workInProgress2.pendingProps, revealOrder = nextProps.revealOrder, tailMode = nextProps.tail;
      nextProps = nextProps.children;
      var suspenseContext = suspenseStackCursor.current;
      if (workInProgress2.flags & 128)
        return pushSuspenseListContext(workInProgress2, suspenseContext), null;
      var shouldForceFallback = 0 !== (suspenseContext & 2);
      shouldForceFallback ? (suspenseContext = suspenseContext & 1 | 2, workInProgress2.flags |= 128) : suspenseContext &= 1;
      pushSuspenseListContext(workInProgress2, suspenseContext);
      "backwards" === revealOrder && null !== current ? (reverseChildren(current), reconcileChildren(current, workInProgress2, nextProps, renderLanes2), reverseChildren(current)) : reconcileChildren(current, workInProgress2, nextProps, renderLanes2);
      nextProps = isHydrating ? treeForkCount : 0;
      if (!shouldForceFallback && null !== current && 0 !== (current.flags & 128))
        a: for (current = workInProgress2.child; null !== current; ) {
          if (13 === current.tag)
            null !== current.memoizedState && scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
          else if (19 === current.tag)
            scheduleSuspenseWorkOnFiber(current, renderLanes2, workInProgress2);
          else if (null !== current.child) {
            current.child.return = current;
            current = current.child;
            continue;
          }
          if (current === workInProgress2) break a;
          for (; null === current.sibling; ) {
            if (null === current.return || current.return === workInProgress2)
              break a;
            current = current.return;
          }
          current.sibling.return = current.return;
          current = current.sibling;
        }
      switch (revealOrder) {
        case "backwards":
          renderLanes2 = findLastContentRow(workInProgress2.child);
          null === renderLanes2 ? (revealOrder = workInProgress2.child, workInProgress2.child = null) : (revealOrder = renderLanes2.sibling, renderLanes2.sibling = null, reverseChildren(workInProgress2));
          initSuspenseListRenderState(
            workInProgress2,
            true,
            revealOrder,
            null,
            tailMode,
            nextProps
          );
          break;
        case "unstable_legacy-backwards":
          renderLanes2 = null;
          revealOrder = workInProgress2.child;
          for (workInProgress2.child = null; null !== revealOrder; ) {
            current = revealOrder.alternate;
            if (null !== current && null === findFirstSuspended(current)) {
              workInProgress2.child = revealOrder;
              break;
            }
            current = revealOrder.sibling;
            revealOrder.sibling = renderLanes2;
            renderLanes2 = revealOrder;
            revealOrder = current;
          }
          initSuspenseListRenderState(
            workInProgress2,
            true,
            renderLanes2,
            null,
            tailMode,
            nextProps
          );
          break;
        case "together":
          initSuspenseListRenderState(
            workInProgress2,
            false,
            null,
            null,
            void 0,
            nextProps
          );
          break;
        case "independent":
          workInProgress2.memoizedState = null;
          break;
        default:
          renderLanes2 = findLastContentRow(workInProgress2.child), null === renderLanes2 ? (revealOrder = workInProgress2.child, workInProgress2.child = null) : (revealOrder = renderLanes2.sibling, renderLanes2.sibling = null), initSuspenseListRenderState(
            workInProgress2,
            false,
            revealOrder,
            renderLanes2,
            tailMode,
            nextProps
          );
      }
      return workInProgress2.child;
    }
    function updateContextProvider(current, workInProgress2, renderLanes2) {
      var newProps = workInProgress2.pendingProps;
      pushProvider(workInProgress2, workInProgress2.type, newProps.value);
      reconcileChildren(current, workInProgress2, newProps.children, renderLanes2);
      return workInProgress2.child;
    }
    function bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2) {
      null !== current && (workInProgress2.dependencies = current.dependencies);
      workInProgressRootSkippedLanes |= workInProgress2.lanes;
      if (0 === (renderLanes2 & workInProgress2.childLanes))
        if (null !== current) {
          if (propagateParentContextChanges(
            current,
            workInProgress2,
            renderLanes2,
            false
          ), 0 === (renderLanes2 & workInProgress2.childLanes))
            return null;
        } else return null;
      if (null !== current && workInProgress2.child !== current.child)
        throw Error(formatProdErrorMessage(153));
      if (null !== workInProgress2.child) {
        current = workInProgress2.child;
        renderLanes2 = createWorkInProgress(current, current.pendingProps);
        workInProgress2.child = renderLanes2;
        for (renderLanes2.return = workInProgress2; null !== current.sibling; )
          current = current.sibling, renderLanes2 = renderLanes2.sibling = createWorkInProgress(current, current.pendingProps), renderLanes2.return = workInProgress2;
        renderLanes2.sibling = null;
      }
      return workInProgress2.child;
    }
    function checkScheduledUpdateOrContext(current, renderLanes2) {
      if (0 !== (current.lanes & renderLanes2)) return true;
      current = current.dependencies;
      return null !== current && checkIfContextChanged(current) ? true : false;
    }
    function attemptEarlyBailoutIfNoScheduledUpdate(current, workInProgress2, renderLanes2) {
      switch (workInProgress2.tag) {
        case 3:
          pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo);
          pushProvider(workInProgress2, CacheContext, current.memoizedState.cache);
          resetHydrationState();
          break;
        case 27:
        case 5:
          pushHostContext(workInProgress2);
          break;
        case 4:
          pushHostContainer(workInProgress2, workInProgress2.stateNode.containerInfo);
          break;
        case 10:
          pushProvider(
            workInProgress2,
            workInProgress2.type,
            workInProgress2.memoizedProps.value
          );
          break;
        case 31:
          if (null !== workInProgress2.memoizedState)
            return workInProgress2.flags |= 128, pushDehydratedActivitySuspenseHandler(workInProgress2), null;
          break;
        case 13:
          var state$108 = workInProgress2.memoizedState;
          if (null !== state$108) {
            if (null !== state$108.dehydrated)
              return pushPrimaryTreeSuspenseHandler(workInProgress2), workInProgress2.flags |= 128, null;
            state$108 = propagateParentContextChanges(
              current,
              workInProgress2,
              renderLanes2,
              false
            );
            var primaryChildLanes = workInProgress2.child.childLanes;
            if (state$108 || 0 !== (renderLanes2 & primaryChildLanes))
              return updateSuspenseComponent(current, workInProgress2, renderLanes2);
            pushPrimaryTreeSuspenseHandler(workInProgress2);
            current = bailoutOnAlreadyFinishedWork(
              current,
              workInProgress2,
              renderLanes2
            );
            return null !== current ? current.sibling : null;
          }
          pushPrimaryTreeSuspenseHandler(workInProgress2);
          break;
        case 19:
          if (workInProgress2.flags & 128)
            return updateSuspenseListComponent(
              current,
              workInProgress2,
              renderLanes2
            );
          primaryChildLanes = 0 !== (current.flags & 128);
          state$108 = 0 !== (renderLanes2 & workInProgress2.childLanes);
          state$108 || (propagateParentContextChanges(
            current,
            workInProgress2,
            renderLanes2,
            false
          ), state$108 = 0 !== (renderLanes2 & workInProgress2.childLanes));
          if (primaryChildLanes) {
            if (state$108)
              return updateSuspenseListComponent(
                current,
                workInProgress2,
                renderLanes2
              );
            workInProgress2.flags |= 128;
          }
          primaryChildLanes = workInProgress2.memoizedState;
          null !== primaryChildLanes && (primaryChildLanes.rendering = null, primaryChildLanes.tail = null, primaryChildLanes.lastEffect = null);
          pushSuspenseListContext(workInProgress2, suspenseStackCursor.current);
          if (state$108) break;
          else return null;
        case 22:
          return workInProgress2.lanes = 0, updateOffscreenComponent(
            current,
            workInProgress2,
            renderLanes2,
            workInProgress2.pendingProps
          );
        case 24:
          pushProvider(workInProgress2, CacheContext, current.memoizedState.cache);
      }
      return bailoutOnAlreadyFinishedWork(current, workInProgress2, renderLanes2);
    }
    function beginWork(current, workInProgress2, renderLanes2) {
      if (null !== current)
        if (current.memoizedProps !== workInProgress2.pendingProps)
          didReceiveUpdate = true;
        else {
          if (!checkScheduledUpdateOrContext(current, renderLanes2) && 0 === (workInProgress2.flags & 128))
            return didReceiveUpdate = false, attemptEarlyBailoutIfNoScheduledUpdate(
              current,
              workInProgress2,
              renderLanes2
            );
          didReceiveUpdate = 0 !== (current.flags & 131072) ? true : false;
        }
      else
        didReceiveUpdate = false, isHydrating && 0 !== (workInProgress2.flags & 1048576) && pushTreeId(workInProgress2, treeForkCount, workInProgress2.index);
      workInProgress2.lanes = 0;
      switch (workInProgress2.tag) {
        case 16:
          a: {
            var props = workInProgress2.pendingProps;
            current = resolveLazy(workInProgress2.elementType);
            workInProgress2.type = current;
            if ("function" === typeof current)
              shouldConstruct(current) ? (props = resolveClassComponentProps(current, props), workInProgress2.tag = 1, workInProgress2 = updateClassComponent(
                null,
                workInProgress2,
                current,
                props,
                renderLanes2
              )) : (workInProgress2.tag = 0, workInProgress2 = updateFunctionComponent(
                null,
                workInProgress2,
                current,
                props,
                renderLanes2
              ));
            else {
              if (void 0 !== current && null !== current) {
                var $$typeof = current.$$typeof;
                if ($$typeof === REACT_FORWARD_REF_TYPE) {
                  workInProgress2.tag = 11;
                  workInProgress2 = updateForwardRef(
                    null,
                    workInProgress2,
                    current,
                    props,
                    renderLanes2
                  );
                  break a;
                } else if ($$typeof === REACT_MEMO_TYPE) {
                  workInProgress2.tag = 14;
                  workInProgress2 = updateMemoComponent(
                    null,
                    workInProgress2,
                    current,
                    props,
                    renderLanes2
                  );
                  break a;
                } else if ($$typeof === REACT_CONTEXT_TYPE) {
                  workInProgress2.tag = 10;
                  workInProgress2.type = current;
                  workInProgress2 = updateContextProvider(
                    null,
                    workInProgress2,
                    renderLanes2
                  );
                  break a;
                }
              }
              workInProgress2 = getComponentNameFromType(current) || current;
              throw Error(formatProdErrorMessage(306, workInProgress2, ""));
            }
          }
          return workInProgress2;
        case 0:
          return updateFunctionComponent(
            current,
            workInProgress2,
            workInProgress2.type,
            workInProgress2.pendingProps,
            renderLanes2
          );
        case 1:
          return props = workInProgress2.type, $$typeof = resolveClassComponentProps(
            props,
            workInProgress2.pendingProps
          ), updateClassComponent(
            current,
            workInProgress2,
            props,
            $$typeof,
            renderLanes2
          );
        case 3:
          a: {
            pushHostContainer(
              workInProgress2,
              workInProgress2.stateNode.containerInfo
            );
            if (null === current) throw Error(formatProdErrorMessage(387));
            props = workInProgress2.pendingProps;
            var prevState = workInProgress2.memoizedState;
            $$typeof = prevState.element;
            cloneUpdateQueue(current, workInProgress2);
            processUpdateQueue(workInProgress2, props, null, renderLanes2);
            var nextState = workInProgress2.memoizedState;
            props = nextState.cache;
            pushProvider(workInProgress2, CacheContext, props);
            props !== prevState.cache && propagateContextChanges(
              workInProgress2,
              [CacheContext],
              renderLanes2,
              true
            );
            suspendIfUpdateReadFromEntangledAsyncAction();
            props = nextState.element;
            if (prevState.isDehydrated)
              if (prevState = {
                element: props,
                isDehydrated: false,
                cache: nextState.cache
              }, workInProgress2.updateQueue.baseState = prevState, workInProgress2.memoizedState = prevState, workInProgress2.flags & 256) {
                workInProgress2 = mountHostRootWithoutHydrating(
                  current,
                  workInProgress2,
                  props,
                  renderLanes2
                );
                break a;
              } else if (props !== $$typeof) {
                $$typeof = createCapturedValueAtFiber(
                  Error(formatProdErrorMessage(424)),
                  workInProgress2
                );
                queueHydrationError($$typeof);
                workInProgress2 = mountHostRootWithoutHydrating(
                  current,
                  workInProgress2,
                  props,
                  renderLanes2
                );
                break a;
              } else {
                current = workInProgress2.stateNode.containerInfo;
                switch (current.nodeType) {
                  case 9:
                    current = current.body;
                    break;
                  default:
                    current = "HTML" === current.nodeName ? current.ownerDocument.body : current;
                }
                nextHydratableInstance = getNextHydratable(current.firstChild);
                hydrationParentFiber = workInProgress2;
                isHydrating = true;
                hydrationErrors = null;
                rootOrSingletonContext = true;
                renderLanes2 = mountChildFibers(
                  workInProgress2,
                  null,
                  props,
                  renderLanes2
                );
                for (workInProgress2.child = renderLanes2; renderLanes2; )
                  renderLanes2.flags = renderLanes2.flags & -3 | 134221824, renderLanes2 = renderLanes2.sibling;
              }
            else {
              resetHydrationState();
              if (props === $$typeof) {
                workInProgress2 = bailoutOnAlreadyFinishedWork(
                  current,
                  workInProgress2,
                  renderLanes2
                );
                break a;
              }
              reconcileChildren(current, workInProgress2, props, renderLanes2);
            }
            workInProgress2 = workInProgress2.child;
          }
          return workInProgress2;
        case 26:
          return markRef(current, workInProgress2), null === current ? (renderLanes2 = getResource(
            workInProgress2.type,
            null,
            workInProgress2.pendingProps,
            null
          )) ? workInProgress2.memoizedState = renderLanes2 : isHydrating || (workInProgress2.stateNode = createHoistableInstance(
            workInProgress2.type,
            workInProgress2.pendingProps,
            rootInstanceStackCursor.current,
            workInProgress2
          )) : workInProgress2.memoizedState = getResource(
            workInProgress2.type,
            current.memoizedProps,
            workInProgress2.pendingProps,
            current.memoizedState
          ), null;
        case 27:
          return pushHostContext(workInProgress2), null === current && isHydrating && (props = workInProgress2.stateNode = resolveSingletonInstance(
            workInProgress2.type,
            workInProgress2.pendingProps,
            rootInstanceStackCursor.current
          ), hydrationParentFiber = workInProgress2, rootOrSingletonContext = true, $$typeof = nextHydratableInstance, isSingletonScope(workInProgress2.type) ? (previousHydratableOnEnteringScopedSingleton = $$typeof, nextHydratableInstance = getNextHydratable(props.firstChild)) : nextHydratableInstance = $$typeof), reconcileChildren(
            current,
            workInProgress2,
            workInProgress2.pendingProps.children,
            renderLanes2
          ), markRef(current, workInProgress2), null === current && (workInProgress2.flags |= 4194304), workInProgress2.child;
        case 5:
          if (null === current && isHydrating) {
            if ($$typeof = props = nextHydratableInstance)
              props = canHydrateInstance(
                props,
                workInProgress2.type,
                workInProgress2.pendingProps,
                rootOrSingletonContext
              ), null !== props ? (workInProgress2.stateNode = props, hydrationParentFiber = workInProgress2, nextHydratableInstance = getNextHydratable(props.firstChild), rootOrSingletonContext = false, $$typeof = true) : $$typeof = false;
            $$typeof || throwOnHydrationMismatch(workInProgress2);
          }
          pushHostContext(workInProgress2);
          $$typeof = workInProgress2.type;
          prevState = workInProgress2.pendingProps;
          nextState = null !== current ? current.memoizedProps : null;
          props = prevState.children;
          shouldSetTextContent($$typeof, prevState) ? props = null : null !== nextState && shouldSetTextContent($$typeof, nextState) && (workInProgress2.flags |= 32);
          null !== workInProgress2.memoizedState && ($$typeof = renderWithHooks(
            current,
            workInProgress2,
            TransitionAwareHostComponent,
            null,
            null,
            renderLanes2
          ), HostTransitionContext._currentValue = $$typeof);
          markRef(current, workInProgress2);
          reconcileChildren(current, workInProgress2, props, renderLanes2);
          return workInProgress2.child;
        case 6:
          if (null === current && isHydrating) {
            if (current = renderLanes2 = nextHydratableInstance)
              renderLanes2 = canHydrateTextInstance(
                renderLanes2,
                workInProgress2.pendingProps,
                rootOrSingletonContext
              ), null !== renderLanes2 ? (workInProgress2.stateNode = renderLanes2, hydrationParentFiber = workInProgress2, nextHydratableInstance = null, current = true) : current = false;
            current || throwOnHydrationMismatch(workInProgress2);
          }
          return null;
        case 13:
          return updateSuspenseComponent(current, workInProgress2, renderLanes2);
        case 4:
          return pushHostContainer(
            workInProgress2,
            workInProgress2.stateNode.containerInfo
          ), props = workInProgress2.pendingProps, null === current ? workInProgress2.child = reconcileChildFibers(
            workInProgress2,
            null,
            props,
            renderLanes2
          ) : reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
        case 11:
          return updateForwardRef(
            current,
            workInProgress2,
            workInProgress2.type,
            workInProgress2.pendingProps,
            renderLanes2
          );
        case 7:
          return props = workInProgress2.pendingProps, markRef(current, workInProgress2), reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
        case 8:
          return reconcileChildren(
            current,
            workInProgress2,
            workInProgress2.pendingProps.children,
            renderLanes2
          ), workInProgress2.child;
        case 12:
          return reconcileChildren(
            current,
            workInProgress2,
            workInProgress2.pendingProps.children,
            renderLanes2
          ), workInProgress2.child;
        case 10:
          return updateContextProvider(current, workInProgress2, renderLanes2);
        case 9:
          return $$typeof = workInProgress2.type._context, props = workInProgress2.pendingProps.children, prepareToReadContext(workInProgress2), $$typeof = readContext($$typeof), props = props($$typeof), workInProgress2.flags |= 1, reconcileChildren(current, workInProgress2, props, renderLanes2), workInProgress2.child;
        case 14:
          return updateMemoComponent(
            current,
            workInProgress2,
            workInProgress2.type,
            workInProgress2.pendingProps,
            renderLanes2
          );
        case 15:
          return updateSimpleMemoComponent(
            current,
            workInProgress2,
            workInProgress2.type,
            workInProgress2.pendingProps,
            renderLanes2
          );
        case 19:
          return updateSuspenseListComponent(current, workInProgress2, renderLanes2);
        case 31:
          return updateActivityComponent(current, workInProgress2, renderLanes2);
        case 22:
          return updateOffscreenComponent(
            current,
            workInProgress2,
            renderLanes2,
            workInProgress2.pendingProps
          );
        case 24:
          return prepareToReadContext(workInProgress2), props = readContext(CacheContext), null === current ? ($$typeof = peekCacheFromPool(), null === $$typeof && ($$typeof = workInProgressRoot, prevState = createCache(), $$typeof.pooledCache = prevState, prevState.refCount++, null !== prevState && ($$typeof.pooledCacheLanes |= renderLanes2), $$typeof = prevState), workInProgress2.memoizedState = { parent: props, cache: $$typeof }, initializeUpdateQueue(workInProgress2), pushProvider(workInProgress2, CacheContext, $$typeof)) : (0 !== (current.lanes & renderLanes2) && (cloneUpdateQueue(current, workInProgress2), processUpdateQueue(workInProgress2, null, null, renderLanes2), suspendIfUpdateReadFromEntangledAsyncAction()), $$typeof = current.memoizedState, prevState = workInProgress2.memoizedState, $$typeof.parent !== props ? ($$typeof = { parent: props, cache: props }, workInProgress2.memoizedState = $$typeof, 0 === workInProgress2.lanes && (workInProgress2.memoizedState = workInProgress2.updateQueue.baseState = $$typeof), pushProvider(workInProgress2, CacheContext, props)) : (props = prevState.cache, pushProvider(workInProgress2, CacheContext, props), props !== $$typeof.cache && propagateContextChanges(
            workInProgress2,
            [CacheContext],
            renderLanes2,
            true
          ))), reconcileChildren(
            current,
            workInProgress2,
            workInProgress2.pendingProps.children,
            renderLanes2
          ), workInProgress2.child;
        case 30:
          return null === workInProgress2.stateNode && (workInProgress2.stateNode = {
            autoName: null,
            paired: null,
            clones: null,
            ref: null
          }), props = workInProgress2.pendingProps, null != props.name && "auto" !== props.name ? workInProgress2.flags |= null === current ? 18882560 : 18874368 : isHydrating && pushMaterializedTreeId(workInProgress2), null !== current && current.memoizedProps.name !== props.name ? workInProgress2.flags |= 4194816 : markRef(current, workInProgress2), reconcileChildren(current, workInProgress2, props.children, renderLanes2), workInProgress2.child;
        case 29:
          throw workInProgress2.pendingProps;
      }
      throw Error(formatProdErrorMessage(156, workInProgress2.tag));
    }
    function markUpdate(workInProgress2) {
      workInProgress2.flags |= 4;
    }
    function preloadInstanceAndSuspendIfNeeded(workInProgress2, type, oldProps, newProps, renderLanes2) {
      var JSCompiler_temp;
      if (JSCompiler_temp = 0 !== (workInProgress2.mode & 32))
        JSCompiler_temp = null === oldProps ? maySuspendCommit(type, newProps) : maySuspendCommit(type, newProps) && (newProps.src !== oldProps.src || newProps.srcSet !== oldProps.srcSet);
      if (JSCompiler_temp) {
        if (workInProgress2.flags |= 16777216, (renderLanes2 & 335544128) === renderLanes2)
          if (workInProgress2.stateNode.complete) workInProgress2.flags |= 8192;
          else if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
          else
            throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
      } else workInProgress2.flags &= -16777217;
    }
    function preloadResourceAndSuspendIfNeeded(workInProgress2, resource) {
      if ("stylesheet" !== resource.type || 0 !== (resource.state.loading & 4))
        workInProgress2.flags &= -16777217;
      else if (workInProgress2.flags |= 16777216, !preloadResource(resource))
        if (shouldRemainOnPreviousScreen()) workInProgress2.flags |= 8192;
        else
          throw suspendedThenable = noopSuspenseyCommitThenable, SuspenseyCommitException;
    }
    function scheduleRetryEffect(workInProgress2, retryQueue) {
      null !== retryQueue && (workInProgress2.flags |= 4);
      workInProgress2.flags & 16384 && (retryQueue = 22 !== workInProgress2.tag ? claimNextRetryLane() : 536870912, workInProgress2.lanes |= retryQueue, workInProgressSuspendedRetryLanes |= retryQueue);
    }
    function cutOffTailIfNeeded(renderState, hasRenderedATailFallback) {
      if (!isHydrating)
        switch (renderState.tailMode) {
          case "visible":
            break;
          case "collapsed":
            for (var tailNode = renderState.tail, lastTailNode = null; null !== tailNode; )
              null !== tailNode.alternate && (lastTailNode = tailNode), tailNode = tailNode.sibling;
            null === lastTailNode ? hasRenderedATailFallback || null === renderState.tail ? renderState.tail = null : renderState.tail.sibling = null : lastTailNode.sibling = null;
            break;
          default:
            hasRenderedATailFallback = renderState.tail;
            for (tailNode = null; null !== hasRenderedATailFallback; )
              null !== hasRenderedATailFallback.alternate && (tailNode = hasRenderedATailFallback), hasRenderedATailFallback = hasRenderedATailFallback.sibling;
            null === tailNode ? renderState.tail = null : tailNode.sibling = null;
        }
    }
    function bubbleProperties(completedWork) {
      var didBailout = null !== completedWork.alternate && completedWork.alternate.child === completedWork.child, newChildLanes = 0, subtreeFlags = 0;
      if (didBailout)
        for (var child$113 = completedWork.child; null !== child$113; )
          newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags & 1206910976, subtreeFlags |= child$113.flags & 1206910976, child$113.return = completedWork, child$113 = child$113.sibling;
      else
        for (child$113 = completedWork.child; null !== child$113; )
          newChildLanes |= child$113.lanes | child$113.childLanes, subtreeFlags |= child$113.subtreeFlags, subtreeFlags |= child$113.flags, child$113.return = completedWork, child$113 = child$113.sibling;
      completedWork.subtreeFlags |= subtreeFlags;
      completedWork.childLanes = newChildLanes;
      return didBailout;
    }
    function completeWork(current, workInProgress2, renderLanes2) {
      var newProps = workInProgress2.pendingProps;
      popTreeContext(workInProgress2);
      switch (workInProgress2.tag) {
        case 16:
        case 15:
        case 0:
        case 11:
        case 7:
        case 8:
        case 12:
        case 9:
        case 14:
          return bubbleProperties(workInProgress2), null;
        case 1:
          return bubbleProperties(workInProgress2), null;
        case 3:
          renderLanes2 = workInProgress2.stateNode;
          newProps = null;
          null !== current && (newProps = current.memoizedState.cache);
          workInProgress2.memoizedState.cache !== newProps && (workInProgress2.flags |= 2048);
          popProvider(CacheContext);
          popHostContainer();
          renderLanes2.pendingContext && (renderLanes2.context = renderLanes2.pendingContext, renderLanes2.pendingContext = null);
          if (null === current || null === current.child)
            popHydrationState(workInProgress2) ? markUpdate(workInProgress2) : null === current || current.memoizedState.isDehydrated && 0 === (workInProgress2.flags & 256) || (workInProgress2.flags |= 1024, upgradeHydrationErrorsToRecoverable());
          bubbleProperties(workInProgress2);
          return null;
        case 26:
          var type = workInProgress2.type, nextResource = workInProgress2.memoizedState;
          null === current ? (markUpdate(workInProgress2), null !== nextResource ? (bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
            workInProgress2,
            type,
            null,
            newProps,
            renderLanes2
          ))) : nextResource ? nextResource !== current.memoizedState ? (markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadResourceAndSuspendIfNeeded(workInProgress2, nextResource)) : (bubbleProperties(workInProgress2), workInProgress2.flags &= -16777217) : (current = current.memoizedProps, current !== newProps && markUpdate(workInProgress2), bubbleProperties(workInProgress2), preloadInstanceAndSuspendIfNeeded(
            workInProgress2,
            type,
            current,
            newProps,
            renderLanes2
          ));
          return null;
        case 27:
          popHostContext(workInProgress2);
          renderLanes2 = rootInstanceStackCursor.current;
          type = workInProgress2.type;
          if (null !== current && null != workInProgress2.stateNode)
            current.memoizedProps !== newProps && markUpdate(workInProgress2);
          else {
            if (!newProps) {
              if (null === workInProgress2.stateNode)
                throw Error(formatProdErrorMessage(166));
              bubbleProperties(workInProgress2);
              workInProgress2.subtreeFlags &= -33554433;
              return null;
            }
            current = contextStackCursor.current;
            popHydrationState(workInProgress2) ? prepareToHydrateHostInstance(workInProgress2, current) : (current = resolveSingletonInstance(type, newProps, renderLanes2), workInProgress2.stateNode = current, markUpdate(workInProgress2));
          }
          bubbleProperties(workInProgress2);
          workInProgress2.subtreeFlags &= -33554433;
          return null;
        case 5:
          popHostContext(workInProgress2);
          type = workInProgress2.type;
          if (null !== current && null != workInProgress2.stateNode)
            current.memoizedProps !== newProps && markUpdate(workInProgress2);
          else {
            if (!newProps) {
              if (null === workInProgress2.stateNode)
                throw Error(formatProdErrorMessage(166));
              bubbleProperties(workInProgress2);
              workInProgress2.subtreeFlags &= -33554433;
              return null;
            }
            nextResource = contextStackCursor.current;
            if (popHydrationState(workInProgress2))
              prepareToHydrateHostInstance(workInProgress2, nextResource);
            else {
              var ownerDocument = getOwnerDocumentFromRootContainer(
                rootInstanceStackCursor.current
              );
              switch (nextResource) {
                case 1:
                  nextResource = ownerDocument.createElementNS(
                    "http://www.w3.org/2000/svg",
                    type
                  );
                  break;
                case 2:
                  nextResource = ownerDocument.createElementNS(
                    "http://www.w3.org/1998/Math/MathML",
                    type
                  );
                  break;
                default:
                  switch (type) {
                    case "svg":
                      nextResource = ownerDocument.createElementNS(
                        "http://www.w3.org/2000/svg",
                        type
                      );
                      break;
                    case "math":
                      nextResource = ownerDocument.createElementNS(
                        "http://www.w3.org/1998/Math/MathML",
                        type
                      );
                      break;
                    case "script":
                      nextResource = ownerDocument.createElement("div");
                      nextResource.innerHTML = "<script><\/script>";
                      nextResource = nextResource.removeChild(
                        nextResource.firstChild
                      );
                      break;
                    case "select":
                      nextResource = "string" === typeof newProps.is ? ownerDocument.createElement("select", {
                        is: newProps.is
                      }) : ownerDocument.createElement("select");
                      newProps.multiple ? nextResource.multiple = true : newProps.size && (nextResource.size = newProps.size);
                      break;
                    default:
                      nextResource = "string" === typeof newProps.is ? ownerDocument.createElement(type, { is: newProps.is }) : ownerDocument.createElement(type);
                  }
              }
              nextResource[internalInstanceKey] = workInProgress2;
              nextResource[internalPropsKey] = newProps;
              a: for (ownerDocument = workInProgress2.child; null !== ownerDocument; ) {
                if (5 === ownerDocument.tag || 6 === ownerDocument.tag)
                  nextResource.appendChild(ownerDocument.stateNode);
                else if (4 !== ownerDocument.tag && 27 !== ownerDocument.tag && null !== ownerDocument.child) {
                  ownerDocument.child.return = ownerDocument;
                  ownerDocument = ownerDocument.child;
                  continue;
                }
                if (ownerDocument === workInProgress2) break a;
                for (; null === ownerDocument.sibling; ) {
                  if (null === ownerDocument.return || ownerDocument.return === workInProgress2)
                    break a;
                  ownerDocument = ownerDocument.return;
                }
                ownerDocument.sibling.return = ownerDocument.return;
                ownerDocument = ownerDocument.sibling;
              }
              workInProgress2.stateNode = nextResource;
              a: switch (setInitialProperties(nextResource, type, newProps), type) {
                case "button":
                case "input":
                case "select":
                case "textarea":
                  newProps = !!newProps.autoFocus;
                  break a;
                case "img":
                  newProps = true;
                  break a;
                default:
                  newProps = false;
              }
              newProps && markUpdate(workInProgress2);
            }
          }
          bubbleProperties(workInProgress2);
          workInProgress2.subtreeFlags &= -33554433;
          preloadInstanceAndSuspendIfNeeded(
            workInProgress2,
            workInProgress2.type,
            null === current ? null : current.memoizedProps,
            workInProgress2.pendingProps,
            renderLanes2
          );
          return null;
        case 6:
          if (current && null != workInProgress2.stateNode)
            current.memoizedProps !== newProps && markUpdate(workInProgress2);
          else {
            if ("string" !== typeof newProps && null === workInProgress2.stateNode)
              throw Error(formatProdErrorMessage(166));
            current = rootInstanceStackCursor.current;
            if (popHydrationState(workInProgress2)) {
              current = workInProgress2.stateNode;
              renderLanes2 = workInProgress2.memoizedProps;
              newProps = null;
              type = hydrationParentFiber;
              if (null !== type)
                switch (type.tag) {
                  case 27:
                  case 5:
                    newProps = type.memoizedProps;
                }
              current[internalInstanceKey] = workInProgress2;
              current = current.nodeValue === renderLanes2 || null !== newProps && true === newProps.suppressHydrationWarning || checkForUnmatchedText(current.nodeValue, renderLanes2) ? true : false;
              current || throwOnHydrationMismatch(workInProgress2, true);
            } else
              current = getOwnerDocumentFromRootContainer(current).createTextNode(
                newProps
              ), current[internalInstanceKey] = workInProgress2, workInProgress2.stateNode = current;
          }
          bubbleProperties(workInProgress2);
          return null;
        case 31:
          renderLanes2 = workInProgress2.memoizedState;
          if (null === current || null !== current.memoizedState) {
            newProps = popHydrationState(workInProgress2);
            if (null !== renderLanes2) {
              if (null === current) {
                if (!newProps) throw Error(formatProdErrorMessage(318));
                current = workInProgress2.memoizedState;
                current = null !== current ? current.dehydrated : null;
                if (!current) throw Error(formatProdErrorMessage(557));
                current[internalInstanceKey] = workInProgress2;
              } else
                resetHydrationState(), 0 === (workInProgress2.flags & 128) && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
              bubbleProperties(workInProgress2);
              current = false;
            } else
              renderLanes2 = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = renderLanes2), current = true;
            if (!current) {
              if (workInProgress2.flags & 256)
                return popSuspenseHandler(workInProgress2), workInProgress2;
              popSuspenseHandler(workInProgress2);
              return null;
            }
            if (0 !== (workInProgress2.flags & 128))
              throw Error(formatProdErrorMessage(558));
          }
          bubbleProperties(workInProgress2);
          return null;
        case 13:
          newProps = workInProgress2.memoizedState;
          if (null === current || null !== current.memoizedState && null !== current.memoizedState.dehydrated) {
            type = popHydrationState(workInProgress2);
            if (null !== newProps && null !== newProps.dehydrated) {
              if (null === current) {
                if (!type) throw Error(formatProdErrorMessage(318));
                type = workInProgress2.memoizedState;
                type = null !== type ? type.dehydrated : null;
                if (!type) throw Error(formatProdErrorMessage(317));
                type[internalInstanceKey] = workInProgress2;
              } else
                resetHydrationState(), 0 === (workInProgress2.flags & 128) && (workInProgress2.memoizedState = null), workInProgress2.flags |= 4;
              bubbleProperties(workInProgress2);
              type = false;
            } else
              type = upgradeHydrationErrorsToRecoverable(), null !== current && null !== current.memoizedState && (current.memoizedState.hydrationErrors = type), type = true;
            if (!type) {
              if (workInProgress2.flags & 256)
                return popSuspenseHandler(workInProgress2), workInProgress2;
              popSuspenseHandler(workInProgress2);
              return null;
            }
          }
          popSuspenseHandler(workInProgress2);
          if (0 !== (workInProgress2.flags & 128))
            return workInProgress2.lanes = renderLanes2, workInProgress2;
          renderLanes2 = null !== newProps;
          current = null !== current && null !== current.memoizedState;
          renderLanes2 && (newProps = workInProgress2.child, type = null, null !== newProps.alternate && null !== newProps.alternate.memoizedState && null !== newProps.alternate.memoizedState.cachePool && (type = newProps.alternate.memoizedState.cachePool.pool), nextResource = null, null !== newProps.memoizedState && null !== newProps.memoizedState.cachePool && (nextResource = newProps.memoizedState.cachePool.pool), nextResource !== type && (newProps.flags |= 2048));
          renderLanes2 !== current && renderLanes2 && (workInProgress2.child.flags |= 8192);
          scheduleRetryEffect(workInProgress2, workInProgress2.updateQueue);
          bubbleProperties(workInProgress2);
          return null;
        case 4:
          return popHostContainer(), null === current && listenToAllSupportedEvents(workInProgress2.stateNode.containerInfo), workInProgress2.flags |= 67108864, bubbleProperties(workInProgress2), null;
        case 10:
          return popProvider(workInProgress2.type), bubbleProperties(workInProgress2), null;
        case 19:
          popSuspenseListContext(workInProgress2);
          newProps = workInProgress2.memoizedState;
          if (null === newProps) return bubbleProperties(workInProgress2), null;
          type = 0 !== (workInProgress2.flags & 128);
          nextResource = newProps.rendering;
          if (null === nextResource)
            if (type) cutOffTailIfNeeded(newProps, false);
            else {
              if (0 !== workInProgressRootExitStatus || null !== current && 0 !== (current.flags & 128))
                for (current = workInProgress2.child; null !== current; ) {
                  nextResource = findFirstSuspended(current);
                  if (null !== nextResource) {
                    workInProgress2.flags |= 128;
                    cutOffTailIfNeeded(newProps, false);
                    current = nextResource.updateQueue;
                    workInProgress2.updateQueue = current;
                    scheduleRetryEffect(workInProgress2, current);
                    workInProgress2.subtreeFlags = 0;
                    current = renderLanes2;
                    for (renderLanes2 = workInProgress2.child; null !== renderLanes2; )
                      resetWorkInProgress(renderLanes2, current), renderLanes2 = renderLanes2.sibling;
                    pushSuspenseListContext(
                      workInProgress2,
                      suspenseStackCursor.current & 1 | 2
                    );
                    isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount);
                    return workInProgress2.child;
                  }
                  current = current.sibling;
                }
              null !== newProps.tail && now() > workInProgressRootRenderTargetTime && (workInProgress2.flags |= 128, type = true, cutOffTailIfNeeded(newProps, false), workInProgress2.lanes = 4194304);
            }
          else {
            if (!type)
              if (current = findFirstSuspended(nextResource), null !== current) {
                if (workInProgress2.flags |= 128, type = true, current = current.updateQueue, workInProgress2.updateQueue = current, scheduleRetryEffect(workInProgress2, current), cutOffTailIfNeeded(newProps, true), null === newProps.tail && "collapsed" !== newProps.tailMode && "visible" !== newProps.tailMode && !nextResource.alternate && !isHydrating)
                  return bubbleProperties(workInProgress2), null;
              } else
                2 * now() - newProps.renderingStartTime > workInProgressRootRenderTargetTime && 536870912 !== renderLanes2 && (workInProgress2.flags |= 128, type = true, cutOffTailIfNeeded(newProps, false), workInProgress2.lanes = 4194304);
            newProps.isBackwards ? (nextResource.sibling = workInProgress2.child, workInProgress2.child = nextResource) : (current = newProps.last, null !== current ? current.sibling = nextResource : workInProgress2.child = nextResource, newProps.last = nextResource);
          }
          if (null !== newProps.tail) {
            current = newProps.tail;
            a: {
              for (renderLanes2 = current; null !== renderLanes2; ) {
                if (null !== renderLanes2.alternate) {
                  renderLanes2 = false;
                  break a;
                }
                renderLanes2 = renderLanes2.sibling;
              }
              renderLanes2 = true;
            }
            newProps.rendering = current;
            newProps.tail = current.sibling;
            newProps.renderingStartTime = now();
            current.sibling = null;
            nextResource = suspenseStackCursor.current;
            nextResource = type ? nextResource & 1 | 2 : nextResource & 1;
            "visible" === newProps.tailMode || "collapsed" === newProps.tailMode || !renderLanes2 || isHydrating ? pushSuspenseListContext(workInProgress2, nextResource) : (renderLanes2 = nextResource, push(suspenseHandlerStackCursor, workInProgress2), push(suspenseStackCursor, renderLanes2), null === shellBoundary && (shellBoundary = workInProgress2));
            isHydrating && pushTreeFork(workInProgress2, newProps.treeForkCount);
            return current;
          }
          bubbleProperties(workInProgress2);
          return null;
        case 22:
        case 23:
          return popSuspenseHandler(workInProgress2), popHiddenContext(), newProps = null !== workInProgress2.memoizedState, null !== current ? null !== current.memoizedState !== newProps && (workInProgress2.flags |= 8192) : newProps && (workInProgress2.flags |= 8192), newProps ? 0 !== (renderLanes2 & 536870912) && 0 === (workInProgress2.flags & 128) && (bubbleProperties(workInProgress2), workInProgress2.subtreeFlags & 6 && (workInProgress2.flags |= 8192)) : bubbleProperties(workInProgress2), renderLanes2 = workInProgress2.updateQueue, null !== renderLanes2 && scheduleRetryEffect(workInProgress2, renderLanes2.retryQueue), renderLanes2 = null, null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (renderLanes2 = current.memoizedState.cachePool.pool), newProps = null, null !== workInProgress2.memoizedState && null !== workInProgress2.memoizedState.cachePool && (newProps = workInProgress2.memoizedState.cachePool.pool), newProps !== renderLanes2 && (workInProgress2.flags |= 2048), null !== current && pop(resumedCache), null;
        case 24:
          return renderLanes2 = null, null !== current && (renderLanes2 = current.memoizedState.cache), workInProgress2.memoizedState.cache !== renderLanes2 && (workInProgress2.flags |= 2048), popProvider(CacheContext), bubbleProperties(workInProgress2), null;
        case 25:
          return null;
        case 30:
          return workInProgress2.flags |= 33554432, bubbleProperties(workInProgress2), null;
      }
      throw Error(formatProdErrorMessage(156, workInProgress2.tag));
    }
    function unwindWork(current, workInProgress2) {
      popTreeContext(workInProgress2);
      switch (workInProgress2.tag) {
        case 1:
          return current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 3:
          return popProvider(CacheContext), popHostContainer(), current = workInProgress2.flags, 0 !== (current & 65536) && 0 === (current & 128) ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 26:
        case 27:
        case 5:
          return popHostContext(workInProgress2), null;
        case 31:
          if (null !== workInProgress2.memoizedState) {
            popSuspenseHandler(workInProgress2);
            if (null === workInProgress2.alternate)
              throw Error(formatProdErrorMessage(340));
            resetHydrationState();
          }
          current = workInProgress2.flags;
          return current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 13:
          popSuspenseHandler(workInProgress2);
          current = workInProgress2.memoizedState;
          if (null !== current && null !== current.dehydrated) {
            if (null === workInProgress2.alternate)
              throw Error(formatProdErrorMessage(340));
            resetHydrationState();
          }
          current = workInProgress2.flags;
          return current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 19:
          return popSuspenseListContext(workInProgress2), current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, current = workInProgress2.memoizedState, null !== current && (current.rendering = null, current.tail = null), workInProgress2.flags |= 4, workInProgress2) : null;
        case 4:
          return popHostContainer(), null;
        case 10:
          return popProvider(workInProgress2.type), null;
        case 22:
        case 23:
          return popSuspenseHandler(workInProgress2), popHiddenContext(), null !== current && pop(resumedCache), current = workInProgress2.flags, current & 65536 ? (workInProgress2.flags = current & -65537 | 128, workInProgress2) : null;
        case 24:
          return popProvider(CacheContext), null;
        case 25:
          return null;
        default:
          return null;
      }
    }
    function unwindInterruptedWork(current, interruptedWork) {
      popTreeContext(interruptedWork);
      switch (interruptedWork.tag) {
        case 3:
          popProvider(CacheContext);
          popHostContainer();
          break;
        case 26:
        case 27:
        case 5:
          popHostContext(interruptedWork);
          break;
        case 4:
          popHostContainer();
          break;
        case 31:
          null !== interruptedWork.memoizedState && popSuspenseHandler(interruptedWork);
          break;
        case 13:
          popSuspenseHandler(interruptedWork);
          break;
        case 19:
          popSuspenseListContext(interruptedWork);
          break;
        case 10:
          popProvider(interruptedWork.type);
          break;
        case 22:
        case 23:
          popSuspenseHandler(interruptedWork);
          popHiddenContext();
          null !== current && pop(resumedCache);
          break;
        case 24:
          popProvider(CacheContext);
      }
    }
    function commitHookEffectListMount(flags, finishedWork) {
      try {
        var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
        if (null !== lastEffect) {
          var firstEffect = lastEffect.next;
          updateQueue = firstEffect;
          do {
            if ((updateQueue.tag & flags) === flags) {
              lastEffect = void 0;
              var create = updateQueue.create, inst = updateQueue.inst;
              lastEffect = create();
              inst.destroy = lastEffect;
            }
            updateQueue = updateQueue.next;
          } while (updateQueue !== firstEffect);
        }
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitHookEffectListUnmount(flags, finishedWork, nearestMountedAncestor$jscomp$0) {
      try {
        var updateQueue = finishedWork.updateQueue, lastEffect = null !== updateQueue ? updateQueue.lastEffect : null;
        if (null !== lastEffect) {
          var firstEffect = lastEffect.next;
          updateQueue = firstEffect;
          do {
            if ((updateQueue.tag & flags) === flags) {
              var inst = updateQueue.inst, destroy = inst.destroy;
              if (void 0 !== destroy) {
                inst.destroy = void 0;
                lastEffect = finishedWork;
                var nearestMountedAncestor = nearestMountedAncestor$jscomp$0, destroy_ = destroy;
                try {
                  destroy_();
                } catch (error) {
                  captureCommitPhaseError(
                    lastEffect,
                    nearestMountedAncestor,
                    error
                  );
                }
              }
            }
            updateQueue = updateQueue.next;
          } while (updateQueue !== firstEffect);
        }
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitClassCallbacks(finishedWork) {
      var updateQueue = finishedWork.updateQueue;
      if (null !== updateQueue) {
        var instance = finishedWork.stateNode;
        try {
          commitCallbacks(updateQueue, instance);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
    }
    function safelyCallComponentWillUnmount(current, nearestMountedAncestor, instance) {
      instance.props = resolveClassComponentProps(
        current.type,
        current.memoizedProps
      );
      instance.state = current.memoizedState;
      try {
        instance.componentWillUnmount();
      } catch (error) {
        captureCommitPhaseError(current, nearestMountedAncestor, error);
      }
    }
    function safelyAttachRef(current, nearestMountedAncestor) {
      try {
        var ref = current.ref;
        if (null !== ref) {
          switch (current.tag) {
            case 26:
            case 27:
            case 5:
              var instanceToUse = current.stateNode;
              break;
            case 30:
              var instance = current.stateNode, name = getViewTransitionName(current.memoizedProps, instance);
              if (null === instance.ref || instance.ref.name !== name)
                instance.ref = createViewTransitionInstance(name);
              instanceToUse = instance.ref;
              break;
            case 7:
              if (null === current.stateNode) {
                var fragmentInstance = new FragmentInstance(current);
                traverseVisibleInstancesAndTextInstances(
                  current.child,
                  false,
                  addFragmentHandleToFiber,
                  fragmentInstance,
                  void 0,
                  void 0
                );
                current.stateNode = fragmentInstance;
              }
              instanceToUse = current.stateNode;
              break;
            default:
              instanceToUse = current.stateNode;
          }
          "function" === typeof ref ? current.refCleanup = ref(instanceToUse) : ref.current = instanceToUse;
        }
      } catch (error) {
        captureCommitPhaseError(current, nearestMountedAncestor, error);
      }
    }
    function safelyDetachRef(current, nearestMountedAncestor) {
      var ref = current.ref, refCleanup = current.refCleanup;
      if (null !== ref)
        if ("function" === typeof refCleanup)
          try {
            refCleanup();
          } catch (error) {
            captureCommitPhaseError(current, nearestMountedAncestor, error);
          } finally {
            current.refCleanup = null, current = current.alternate, null != current && (current.refCleanup = null);
          }
        else if ("function" === typeof ref)
          try {
            ref(null);
          } catch (error$148) {
            captureCommitPhaseError(current, nearestMountedAncestor, error$148);
          }
        else ref.current = null;
    }
    function commitNewChildToFragmentInstances(fiber, parentFragmentInstances) {
      if ((5 === fiber.tag || 27 === fiber.tag || 6 === fiber.tag) && null === fiber.alternate && null !== parentFragmentInstances)
        for (var i = 0; i < parentFragmentInstances.length; i++)
          commitNewChildToFragmentInstance(
            fiber.stateNode,
            parentFragmentInstances[i]
          );
    }
    function commitFragmentInstanceInsertionEffects(fiber) {
      for (var parent = fiber.return; null !== parent; ) {
        isFragmentInstanceParent(parent) && commitNewChildToFragmentInstance(fiber.stateNode, parent.stateNode);
        if (isFragmentInstanceHostBoundary(parent)) break;
        parent = parent.return;
      }
    }
    function commitFragmentInstanceDeletionEffects(fiber) {
      for (var parent = fiber.return; null !== parent; ) {
        isFragmentInstanceParent(parent) && deleteChildFromFragmentInstance(fiber.stateNode, parent.stateNode);
        if (isFragmentInstanceHostBoundary(parent)) break;
        parent = parent.return;
      }
    }
    function isFragmentInstanceHostBoundary(fiber) {
      return 5 === fiber.tag || 3 === fiber.tag || 27 === fiber.tag;
    }
    function isFragmentInstanceParent(fiber) {
      return fiber && 7 === fiber.tag && null !== fiber.stateNode;
    }
    function commitHostMount(finishedWork) {
      var type = finishedWork.type, props = finishedWork.memoizedProps, instance = finishedWork.stateNode;
      try {
        a: switch (type) {
          case "button":
          case "input":
          case "select":
          case "textarea":
            props.autoFocus && instance.focus();
            break a;
          case "img":
            props.src ? instance.src = props.src : props.srcSet && (instance.srcset = props.srcSet);
        }
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function commitHostUpdate(finishedWork, newProps, oldProps) {
      try {
        var domElement = finishedWork.stateNode;
        updateProperties(domElement, finishedWork.type, oldProps, newProps);
        domElement[internalPropsKey] = newProps;
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    function isHostParent(fiber) {
      return 5 === fiber.tag || 3 === fiber.tag || 26 === fiber.tag || 27 === fiber.tag && isSingletonScope(fiber.type) || 4 === fiber.tag;
    }
    function getHostSibling(fiber) {
      a: for (; ; ) {
        for (; null === fiber.sibling; ) {
          if (null === fiber.return || isHostParent(fiber.return)) return null;
          fiber = fiber.return;
        }
        fiber.sibling.return = fiber.return;
        for (fiber = fiber.sibling; 5 !== fiber.tag && 6 !== fiber.tag && 18 !== fiber.tag; ) {
          if (27 === fiber.tag && isSingletonScope(fiber.type)) continue a;
          if (fiber.flags & 2) continue a;
          if (null === fiber.child || 4 === fiber.tag) continue a;
          else fiber.child.return = fiber, fiber = fiber.child;
        }
        if (!(fiber.flags & 2)) return fiber.stateNode;
      }
    }
    function insertOrAppendPlacementNodeIntoContainer(node, before, parent, parentFragmentInstances) {
      var tag = node.tag;
      if (5 === tag || 6 === tag)
        tag = node.stateNode, before ? (9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent).insertBefore(tag, before) : (before = 9 === parent.nodeType ? parent.body : "HTML" === parent.nodeName ? parent.ownerDocument.body : parent, before.appendChild(tag), parent = parent._reactRootContainer, null !== parent && void 0 !== parent || null !== before.onclick || (before.onclick = noop$1)), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = true;
      else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode, before = null)), node = node.child, null !== node))
        for (insertOrAppendPlacementNodeIntoContainer(
          node,
          before,
          parent,
          parentFragmentInstances
        ), node = node.sibling; null !== node; )
          insertOrAppendPlacementNodeIntoContainer(
            node,
            before,
            parent,
            parentFragmentInstances
          ), node = node.sibling;
    }
    function insertOrAppendPlacementNode(node, before, parent, parentFragmentInstances) {
      var tag = node.tag;
      if (5 === tag || 6 === tag)
        tag = node.stateNode, before ? parent.insertBefore(tag, before) : parent.appendChild(tag), commitNewChildToFragmentInstances(node, parentFragmentInstances), viewTransitionMutationContext = true;
      else if (4 !== tag && (27 === tag && (commitNewChildToFragmentInstances(node, parentFragmentInstances), parentFragmentInstances = null, isSingletonScope(node.type) && (parent = node.stateNode)), node = node.child, null !== node))
        for (insertOrAppendPlacementNode(
          node,
          before,
          parent,
          parentFragmentInstances
        ), node = node.sibling; null !== node; )
          insertOrAppendPlacementNode(
            node,
            before,
            parent,
            parentFragmentInstances
          ), node = node.sibling;
    }
    function commitHostSingletonAcquisition(finishedWork) {
      var singleton = finishedWork.stateNode, props = finishedWork.memoizedProps;
      try {
        for (var type = finishedWork.type, attributes = singleton.attributes; attributes.length; )
          singleton.removeAttributeNode(attributes[0]);
        setInitialProperties(singleton, type, props);
        singleton[internalInstanceKey] = finishedWork;
        singleton[internalPropsKey] = props;
      } catch (error) {
        captureCommitPhaseError(finishedWork, finishedWork.return, error);
      }
    }
    var shouldStartViewTransition = false;
    var appearingViewTransitions = null;
    function trackEnterViewTransitions(placement) {
      if (30 === placement.tag || 0 !== (placement.subtreeFlags & 33554432))
        shouldStartViewTransition = true;
    }
    var viewTransitionCancelableChildren = null;
    function pushViewTransitionCancelableScope() {
      var prevChildren = viewTransitionCancelableChildren;
      viewTransitionCancelableChildren = null;
      return prevChildren;
    }
    var viewTransitionHostInstanceIdx = 0;
    function applyViewTransitionToHostInstances(fiber, name, className, collectMeasurements, stopAtNestedViewTransitions) {
      viewTransitionHostInstanceIdx = 0;
      return applyViewTransitionToHostInstancesRecursive(
        fiber.child,
        name,
        className,
        collectMeasurements,
        stopAtNestedViewTransitions
      );
    }
    function applyViewTransitionToHostInstancesRecursive(child, name, className, collectMeasurements, stopAtNestedViewTransitions) {
      for (var inViewport = false; null !== child; ) {
        if (5 === child.tag) {
          var instance = child.stateNode;
          if (null !== collectMeasurements) {
            var measurement = measureInstance(instance);
            collectMeasurements.push(measurement);
            measurement.view && (inViewport = true);
          } else
            inViewport || measureInstance(instance).view && (inViewport = true);
          shouldStartViewTransition = true;
          applyViewTransitionName(
            instance,
            0 === viewTransitionHostInstanceIdx ? name : name + "_" + viewTransitionHostInstanceIdx,
            className
          );
          viewTransitionHostInstanceIdx++;
        } else if (22 !== child.tag || null === child.memoizedState)
          30 === child.tag && stopAtNestedViewTransitions || applyViewTransitionToHostInstancesRecursive(
            child.child,
            name,
            className,
            collectMeasurements,
            stopAtNestedViewTransitions
          ) && (inViewport = true);
        child = child.sibling;
      }
      return inViewport;
    }
    function restoreViewTransitionOnHostInstances(child, stopAtNestedViewTransitions) {
      for (; null !== child; ) {
        if (5 === child.tag)
          restoreViewTransitionName(child.stateNode, child.memoizedProps);
        else if (22 !== child.tag || null === child.memoizedState)
          30 === child.tag && stopAtNestedViewTransitions || restoreViewTransitionOnHostInstances(
            child.child,
            stopAtNestedViewTransitions
          );
        child = child.sibling;
      }
    }
    function commitAppearingPairViewTransitions(placement) {
      if (0 !== (placement.subtreeFlags & 18874368))
        for (placement = placement.child; null !== placement; ) {
          if (22 !== placement.tag || null === placement.memoizedState) {
            if (commitAppearingPairViewTransitions(placement), 30 === placement.tag && 0 !== (placement.flags & 18874368) && placement.stateNode.paired) {
              var props = placement.memoizedProps;
              if (null == props.name || "auto" === props.name)
                throw Error(formatProdErrorMessage(544));
              var name = props.name;
              props = getViewTransitionClassName(props.default, props.share);
              "none" !== props && (applyViewTransitionToHostInstances(
                placement,
                name,
                props,
                null,
                false
              ) || restoreViewTransitionOnHostInstances(placement.child, false));
            }
          }
          placement = placement.sibling;
        }
    }
    function commitEnterViewTransitions(placement, gesture) {
      if (30 === placement.tag) {
        var state = placement.stateNode, props = placement.memoizedProps, name = getViewTransitionName(props, state), className = getViewTransitionClassName(
          props.default,
          state.paired ? props.share : props.enter
        );
        "none" !== className ? applyViewTransitionToHostInstances(placement, name, className, null, false) ? (commitAppearingPairViewTransitions(placement), state.paired || gesture || scheduleViewTransitionEvent(placement, props.onEnter)) : restoreViewTransitionOnHostInstances(placement.child, false) : commitAppearingPairViewTransitions(placement);
      } else if (0 !== (placement.subtreeFlags & 33554432))
        for (placement = placement.child; null !== placement; )
          commitEnterViewTransitions(placement, gesture), placement = placement.sibling;
      else commitAppearingPairViewTransitions(placement);
    }
    function commitDeletedPairViewTransitions(deletion) {
      if (null !== appearingViewTransitions && 0 !== appearingViewTransitions.size) {
        var pairs = appearingViewTransitions;
        if (0 !== (deletion.subtreeFlags & 18874368))
          for (deletion = deletion.child; null !== deletion; ) {
            if (22 !== deletion.tag || null === deletion.memoizedState) {
              if (30 === deletion.tag && 0 !== (deletion.flags & 18874368)) {
                var props = deletion.memoizedProps, name = props.name;
                if (null != name && "auto" !== name) {
                  var pair = pairs.get(name);
                  if (void 0 !== pair) {
                    var className = getViewTransitionClassName(
                      props.default,
                      props.share
                    );
                    "none" !== className && (applyViewTransitionToHostInstances(
                      deletion,
                      name,
                      className,
                      null,
                      false
                    ) ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, scheduleViewTransitionEvent(deletion, props.onShare)) : restoreViewTransitionOnHostInstances(deletion.child, false));
                    pairs.delete(name);
                    if (0 === pairs.size) break;
                  }
                }
              }
              commitDeletedPairViewTransitions(deletion);
            }
            deletion = deletion.sibling;
          }
      }
    }
    function commitExitViewTransitions(deletion) {
      if (30 === deletion.tag) {
        var props = deletion.memoizedProps, name = getViewTransitionName(props, deletion.stateNode), pair = null !== appearingViewTransitions ? appearingViewTransitions.get(name) : void 0, className = getViewTransitionClassName(
          props.default,
          void 0 !== pair ? props.share : props.exit
        );
        "none" !== className && (applyViewTransitionToHostInstances(deletion, name, className, null, false) ? void 0 !== pair ? (className = deletion.stateNode, pair.paired = className, className.paired = pair, appearingViewTransitions.delete(name), scheduleViewTransitionEvent(deletion, props.onShare)) : scheduleViewTransitionEvent(deletion, props.onExit) : restoreViewTransitionOnHostInstances(deletion.child, false));
        null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
      } else if (0 !== (deletion.subtreeFlags & 33554432))
        for (deletion = deletion.child; null !== deletion; )
          commitExitViewTransitions(deletion), deletion = deletion.sibling;
      else
        null !== appearingViewTransitions && commitDeletedPairViewTransitions(deletion);
    }
    function commitNestedViewTransitions(changedParent) {
      for (changedParent = changedParent.child; null !== changedParent; ) {
        if (30 === changedParent.tag) {
          var props = changedParent.memoizedProps, name = getViewTransitionName(props, changedParent.stateNode);
          props = getViewTransitionClassName(props.default, props.update);
          changedParent.flags &= -5;
          "none" !== props && applyViewTransitionToHostInstances(
            changedParent,
            name,
            props,
            changedParent.memoizedState = [],
            false
          );
        } else
          0 !== (changedParent.subtreeFlags & 33554432) && commitNestedViewTransitions(changedParent);
        changedParent = changedParent.sibling;
      }
    }
    function restorePairedViewTransitions(parent) {
      if (0 !== (parent.subtreeFlags & 18874368))
        for (parent = parent.child; null !== parent; ) {
          if (22 !== parent.tag || null === parent.memoizedState) {
            if (30 === parent.tag && 0 !== (parent.flags & 18874368)) {
              var instance = parent.stateNode;
              null !== instance.paired && (instance.paired = null, restoreViewTransitionOnHostInstances(parent.child, false));
            }
            restorePairedViewTransitions(parent);
          }
          parent = parent.sibling;
        }
    }
    function restoreEnterOrExitViewTransitions(fiber) {
      if (30 === fiber.tag)
        fiber.stateNode.paired = null, restoreViewTransitionOnHostInstances(fiber.child, false), restorePairedViewTransitions(fiber);
      else if (0 !== (fiber.subtreeFlags & 33554432))
        for (fiber = fiber.child; null !== fiber; )
          restoreEnterOrExitViewTransitions(fiber), fiber = fiber.sibling;
      else restorePairedViewTransitions(fiber);
    }
    function restoreNestedViewTransitions(changedParent) {
      for (changedParent = changedParent.child; null !== changedParent; )
        30 === changedParent.tag ? restoreViewTransitionOnHostInstances(changedParent.child, false) : 0 !== (changedParent.subtreeFlags & 33554432) && restoreNestedViewTransitions(changedParent), changedParent = changedParent.sibling;
    }
    function measureViewTransitionHostInstancesRecursive(parentViewTransition, child, newName, oldName, className, previousMeasurements, stopAtNestedViewTransitions) {
      for (var inViewport = false; null !== child; ) {
        if (5 === child.tag) {
          var instance = child.stateNode;
          if (null !== previousMeasurements && viewTransitionHostInstanceIdx < previousMeasurements.length) {
            var previousMeasurement = previousMeasurements[viewTransitionHostInstanceIdx], nextMeasurement = measureInstance(instance);
            if (previousMeasurement.view || nextMeasurement.view) inViewport = true;
            var JSCompiler_temp;
            if (JSCompiler_temp = 0 === (parentViewTransition.flags & 4))
              if (nextMeasurement.clip) JSCompiler_temp = true;
              else {
                JSCompiler_temp = previousMeasurement.rect;
                var newRect = nextMeasurement.rect;
                JSCompiler_temp = JSCompiler_temp.y !== newRect.y || JSCompiler_temp.x !== newRect.x || JSCompiler_temp.height !== newRect.height || JSCompiler_temp.width !== newRect.width;
              }
            JSCompiler_temp && (parentViewTransition.flags |= 4);
            nextMeasurement.abs ? nextMeasurement = !previousMeasurement.abs : (previousMeasurement = previousMeasurement.rect, nextMeasurement = nextMeasurement.rect, nextMeasurement = previousMeasurement.height !== nextMeasurement.height || previousMeasurement.width !== nextMeasurement.width);
            nextMeasurement && (parentViewTransition.flags |= 32);
          } else parentViewTransition.flags |= 32;
          0 !== (parentViewTransition.flags & 4) && applyViewTransitionName(
            instance,
            0 === viewTransitionHostInstanceIdx ? newName : newName + "_" + viewTransitionHostInstanceIdx,
            className
          );
          inViewport && 0 !== (parentViewTransition.flags & 4) || (null === viewTransitionCancelableChildren && (viewTransitionCancelableChildren = []), viewTransitionCancelableChildren.push(
            instance,
            0 === viewTransitionHostInstanceIdx ? oldName : oldName + "_" + viewTransitionHostInstanceIdx,
            child.memoizedProps
          ));
          viewTransitionHostInstanceIdx++;
        } else if (22 !== child.tag || null === child.memoizedState)
          30 === child.tag && stopAtNestedViewTransitions ? parentViewTransition.flags |= child.flags & 32 : measureViewTransitionHostInstancesRecursive(
            parentViewTransition,
            child.child,
            newName,
            oldName,
            className,
            previousMeasurements,
            stopAtNestedViewTransitions
          ) && (inViewport = true);
        child = child.sibling;
      }
      return inViewport;
    }
    function measureNestedViewTransitions(changedParent, gesture) {
      for (changedParent = changedParent.child; null !== changedParent; ) {
        if (30 === changedParent.tag) {
          var props = changedParent.memoizedProps, state = changedParent.stateNode, name = getViewTransitionName(props, state), className = getViewTransitionClassName(props.default, props.update);
          if (gesture) {
            state = state.clones;
            var previousMeasurements = null === state ? null : state.map(measureClonedInstance);
          } else
            previousMeasurements = changedParent.memoizedState, changedParent.memoizedState = null;
          state = changedParent;
          var child = changedParent.child;
          viewTransitionHostInstanceIdx = 0;
          name = measureViewTransitionHostInstancesRecursive(
            state,
            child,
            name,
            name,
            className,
            previousMeasurements,
            false
          );
          0 !== (changedParent.flags & 4) && name && (gesture || scheduleViewTransitionEvent(changedParent, props.onUpdate));
        } else
          0 !== (changedParent.subtreeFlags & 33554432) && measureNestedViewTransitions(changedParent, gesture);
        changedParent = changedParent.sibling;
      }
    }
    var offscreenSubtreeIsHidden = false;
    var offscreenSubtreeWasHidden = false;
    var offscreenDirectParentIsHidden = false;
    var needsFormReset = false;
    var PossiblyWeakSet = "function" === typeof WeakSet ? WeakSet : Set;
    var nextEffect = null;
    var viewTransitionContextChanged = false;
    var inUpdateViewTransition = false;
    var rootViewTransitionAffected = false;
    var rootViewTransitionNameCanceled = false;
    function commitBeforeMutationEffects(root2, firstChild, committedLanes) {
      root2 = root2.containerInfo;
      eventsEnabled = _enabled;
      root2 = getActiveElementDeep(root2);
      if (hasSelectionCapabilities(root2)) {
        if ("selectionStart" in root2)
          var JSCompiler_temp = {
            start: root2.selectionStart,
            end: root2.selectionEnd
          };
        else
          a: {
            JSCompiler_temp = (JSCompiler_temp = root2.ownerDocument) && JSCompiler_temp.defaultView || window;
            var selection = JSCompiler_temp.getSelection && JSCompiler_temp.getSelection();
            if (selection && 0 !== selection.rangeCount) {
              JSCompiler_temp = selection.anchorNode;
              var anchorOffset = selection.anchorOffset, focusNode = selection.focusNode;
              selection = selection.focusOffset;
              try {
                JSCompiler_temp.nodeType, focusNode.nodeType;
              } catch (e$21) {
                JSCompiler_temp = null;
                break a;
              }
              var length = 0, start = -1, end = -1, indexWithinAnchor = 0, indexWithinFocus = 0, node = root2, parentNode = null;
              b: for (; ; ) {
                for (var next; ; ) {
                  node !== JSCompiler_temp || 0 !== anchorOffset && 3 !== node.nodeType || (start = length + anchorOffset);
                  node !== focusNode || 0 !== selection && 3 !== node.nodeType || (end = length + selection);
                  3 === node.nodeType && (length += node.nodeValue.length);
                  if (null === (next = node.firstChild)) break;
                  parentNode = node;
                  node = next;
                }
                for (; ; ) {
                  if (node === root2) break b;
                  parentNode === JSCompiler_temp && ++indexWithinAnchor === anchorOffset && (start = length);
                  parentNode === focusNode && ++indexWithinFocus === selection && (end = length);
                  if (null !== (next = node.nextSibling)) break;
                  node = parentNode;
                  parentNode = node.parentNode;
                }
                node = next;
              }
              JSCompiler_temp = -1 === start || -1 === end ? null : { start, end };
            } else JSCompiler_temp = null;
          }
        JSCompiler_temp = JSCompiler_temp || { start: 0, end: 0 };
      } else JSCompiler_temp = null;
      selectionInformation = { focusedElem: root2, selectionRange: JSCompiler_temp };
      _enabled = false;
      committedLanes = (committedLanes & 335544064) === committedLanes;
      nextEffect = firstChild;
      for (firstChild = committedLanes ? 9270 : 1024; null !== nextEffect; ) {
        root2 = nextEffect;
        if (committedLanes && (JSCompiler_temp = root2.deletions, null !== JSCompiler_temp))
          for (anchorOffset = 0; anchorOffset < JSCompiler_temp.length; anchorOffset++)
            committedLanes && commitExitViewTransitions(JSCompiler_temp[anchorOffset]);
        if (null === root2.alternate && 0 !== (root2.flags & 2))
          committedLanes && trackEnterViewTransitions(root2), commitBeforeMutationEffects_complete(committedLanes);
        else {
          if (22 === root2.tag) {
            if (JSCompiler_temp = root2.alternate, null !== root2.memoizedState) {
              null !== JSCompiler_temp && null === JSCompiler_temp.memoizedState && committedLanes && commitExitViewTransitions(JSCompiler_temp);
              commitBeforeMutationEffects_complete(committedLanes);
              continue;
            } else if (null !== JSCompiler_temp && null !== JSCompiler_temp.memoizedState) {
              committedLanes && trackEnterViewTransitions(root2);
              commitBeforeMutationEffects_complete(committedLanes);
              continue;
            }
          }
          JSCompiler_temp = root2.child;
          0 !== (root2.subtreeFlags & firstChild) && null !== JSCompiler_temp ? (JSCompiler_temp.return = root2, nextEffect = JSCompiler_temp) : (committedLanes && commitNestedViewTransitions(root2), commitBeforeMutationEffects_complete(committedLanes));
        }
      }
      appearingViewTransitions = null;
    }
    function commitBeforeMutationEffects_complete(isViewTransitionEligible$jscomp$0) {
      for (; null !== nextEffect; ) {
        var fiber = nextEffect, isViewTransitionEligible = isViewTransitionEligible$jscomp$0, current = fiber.alternate, flags = fiber.flags;
        switch (fiber.tag) {
          case 0:
          case 11:
          case 15:
            break;
          case 1:
            if (0 !== (flags & 1024) && null !== current) {
              isViewTransitionEligible = void 0;
              flags = current.memoizedProps;
              current = current.memoizedState;
              var instance = fiber.stateNode;
              try {
                var resolvedPrevProps = resolveClassComponentProps(
                  fiber.type,
                  flags
                );
                isViewTransitionEligible = instance.getSnapshotBeforeUpdate(
                  resolvedPrevProps,
                  current
                );
                instance.__reactInternalSnapshotBeforeUpdate = isViewTransitionEligible;
              } catch (error) {
                captureCommitPhaseError(fiber, fiber.return, error);
              }
            }
            break;
          case 3:
            if (0 !== (flags & 1024)) {
              if (current = fiber.stateNode.containerInfo, isViewTransitionEligible = current.nodeType, 9 === isViewTransitionEligible)
                clearContainerSparingly(current);
              else if (1 === isViewTransitionEligible)
                switch (current.nodeName) {
                  case "HEAD":
                  case "HTML":
                  case "BODY":
                    clearContainerSparingly(current);
                    break;
                  default:
                    current.textContent = "";
                }
            }
            break;
          case 5:
          case 26:
          case 27:
          case 6:
          case 4:
          case 17:
            break;
          case 30:
            isViewTransitionEligible && null !== current && (isViewTransitionEligible = getViewTransitionName(
              current.memoizedProps,
              current.stateNode
            ), flags = fiber.memoizedProps, flags = getViewTransitionClassName(flags.default, flags.update), "none" !== flags && applyViewTransitionToHostInstances(
              current,
              isViewTransitionEligible,
              flags,
              current.memoizedState = [],
              true
            ));
            break;
          default:
            if (0 !== (flags & 1024)) throw Error(formatProdErrorMessage(163));
        }
        current = fiber.sibling;
        if (null !== current) {
          current.return = fiber.return;
          nextEffect = current;
          break;
        }
        nextEffect = fiber.return;
      }
    }
    function commitLayoutEffectOnFiber(finishedRoot, current, finishedWork) {
      var flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          flags & 4 && commitHookEffectListMount(5, finishedWork);
          break;
        case 1:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          if (flags & 4)
            if (finishedRoot = finishedWork.stateNode, null === current)
              try {
                finishedRoot.componentDidMount();
              } catch (error) {
                captureCommitPhaseError(finishedWork, finishedWork.return, error);
              }
            else {
              var prevProps = resolveClassComponentProps(
                finishedWork.type,
                current.memoizedProps
              );
              current = current.memoizedState;
              try {
                finishedRoot.componentDidUpdate(
                  prevProps,
                  current,
                  finishedRoot.__reactInternalSnapshotBeforeUpdate
                );
              } catch (error$146) {
                captureCommitPhaseError(
                  finishedWork,
                  finishedWork.return,
                  error$146
                );
              }
            }
          flags & 64 && commitClassCallbacks(finishedWork);
          flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 3:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          if (flags & 64 && (finishedRoot = finishedWork.updateQueue, null !== finishedRoot)) {
            current = null;
            if (null !== finishedWork.child)
              switch (finishedWork.child.tag) {
                case 27:
                case 5:
                  current = finishedWork.child.stateNode;
                  break;
                case 1:
                  current = finishedWork.child.stateNode;
              }
            try {
              commitCallbacks(finishedRoot, current);
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          }
          break;
        case 27:
          null === current && flags & 4 && commitHostSingletonAcquisition(finishedWork);
        case 26:
        case 5:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          null === current && flags & 4 && commitHostMount(finishedWork);
          flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 12:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          break;
        case 31:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
          break;
        case 13:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
          flags & 64 && (finishedRoot = finishedWork.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot && (finishedWork = retryDehydratedSuspenseBoundary.bind(
            null,
            finishedWork
          ), registerSuspenseInstanceRetry(finishedRoot, finishedWork))));
          break;
        case 22:
          flags = null !== finishedWork.memoizedState || offscreenSubtreeIsHidden;
          if (!flags) {
            var newOffscreenSubtreeWasHidden = null !== current && null !== current.memoizedState || offscreenSubtreeWasHidden;
            current = offscreenSubtreeIsHidden;
            prevProps = offscreenSubtreeWasHidden;
            offscreenSubtreeIsHidden = flags;
            (offscreenSubtreeWasHidden = newOffscreenSubtreeWasHidden) && !prevProps ? (flags = 2, 0 !== (finishedWork.subtreeFlags & 8772) && (flags |= 1), recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              flags
            )) : recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
            offscreenSubtreeIsHidden = current;
            offscreenSubtreeWasHidden = prevProps;
          }
          break;
        case 30:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
          flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
          break;
        case 7:
          flags & 512 && safelyAttachRef(finishedWork, finishedWork.return);
        default:
          recursivelyTraverseLayoutEffects(finishedRoot, finishedWork);
      }
    }
    function hideOrUnhideAllChildren(parentFiber, isHidden) {
      for (parentFiber = parentFiber.child; null !== parentFiber; )
        hideOrUnhideAllChildrenOnFiber(parentFiber, isHidden), parentFiber = parentFiber.sibling;
    }
    function hideOrUnhideAllChildrenOnFiber(fiber, isHidden) {
      switch (fiber.tag) {
        case 5:
        case 26:
          try {
            var instance = fiber.stateNode;
            if (isHidden) {
              var style2 = instance.style;
              "function" === typeof style2.setProperty ? style2.setProperty("display", "none", "important") : style2.display = "none";
            } else {
              var instance$jscomp$0 = fiber.stateNode, styleProp = fiber.memoizedProps.style, display = void 0 !== styleProp && null !== styleProp && styleProp.hasOwnProperty("display") ? styleProp.display : null;
              instance$jscomp$0.style.display = null == display || "boolean" === typeof display ? "" : ("" + display).trim();
            }
          } catch (error) {
            captureCommitPhaseError(fiber, fiber.return, error);
          }
          hideOrUnhideNearestPortals(fiber, isHidden);
          break;
        case 6:
          try {
            fiber.stateNode.nodeValue = isHidden ? "" : fiber.memoizedProps, viewTransitionMutationContext = true;
          } catch (error) {
            captureCommitPhaseError(fiber, fiber.return, error);
          }
          break;
        case 18:
          try {
            var instance$jscomp$1 = fiber.stateNode;
            isHidden ? hideOrUnhideDehydratedBoundary(instance$jscomp$1, true) : hideOrUnhideDehydratedBoundary(fiber.stateNode, false);
          } catch (error) {
            captureCommitPhaseError(fiber, fiber.return, error);
          }
          break;
        case 22:
        case 23:
          null === fiber.memoizedState && hideOrUnhideAllChildren(fiber, isHidden);
          break;
        default:
          hideOrUnhideAllChildren(fiber, isHidden);
      }
    }
    function hideOrUnhideNearestPortals(parentFiber, isHidden$jscomp$0) {
      if (parentFiber.subtreeFlags & 67108864)
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          a: {
            var fiber = parentFiber, isHidden = isHidden$jscomp$0;
            switch (fiber.tag) {
              case 4:
                hideOrUnhideAllChildrenOnFiber(fiber, isHidden);
                break a;
              case 22:
                null === fiber.memoizedState && hideOrUnhideNearestPortals(fiber, isHidden);
                break a;
              default:
                hideOrUnhideNearestPortals(fiber, isHidden);
            }
          }
          parentFiber = parentFiber.sibling;
        }
    }
    function detachFiberAfterEffects(fiber) {
      var alternate = fiber.alternate;
      null !== alternate && (fiber.alternate = null, detachFiberAfterEffects(alternate));
      fiber.child = null;
      fiber.deletions = null;
      fiber.sibling = null;
      5 === fiber.tag && (alternate = fiber.stateNode, null !== alternate && detachDeletedInstance(alternate));
      fiber.stateNode = null;
      fiber.return = null;
      fiber.dependencies = null;
      fiber.memoizedProps = null;
      fiber.memoizedState = null;
      fiber.pendingProps = null;
      fiber.stateNode = null;
      fiber.updateQueue = null;
    }
    var hostParent = null;
    var hostParentIsContainer = false;
    function recursivelyTraverseDeletionEffects(finishedRoot, nearestMountedAncestor, parent) {
      for (parent = parent.child; null !== parent; )
        commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, parent), parent = parent.sibling;
    }
    function commitDeletionEffectsOnFiber(finishedRoot, nearestMountedAncestor, deletedFiber) {
      if (injectedHook && "function" === typeof injectedHook.onCommitFiberUnmount)
        try {
          injectedHook.onCommitFiberUnmount(rendererID, deletedFiber);
        } catch (err) {
        }
      switch (deletedFiber.tag) {
        case 26:
          offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          deletedFiber.memoizedState ? deletedFiber.memoizedState.count-- : deletedFiber.stateNode && !offscreenSubtreeWasHidden && (deletedFiber = deletedFiber.stateNode, deletedFiber.parentNode.removeChild(deletedFiber));
          break;
        case 27:
          offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
          commitFragmentInstanceDeletionEffects(deletedFiber);
          var prevHostParent = hostParent, prevHostParentIsContainer = hostParentIsContainer;
          isSingletonScope(deletedFiber.type) && (hostParent = deletedFiber.stateNode, hostParentIsContainer = false);
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          releaseSingletonInstance(
            deletedFiber.stateNode,
            deletedFiber.type,
            deletedFiber.memoizedProps
          );
          hostParent = prevHostParent;
          hostParentIsContainer = prevHostParentIsContainer;
          break;
        case 5:
          offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor), commitFragmentInstanceDeletionEffects(deletedFiber);
        case 6:
          6 === deletedFiber.tag && commitFragmentInstanceDeletionEffects(deletedFiber);
          prevHostParent = hostParent;
          prevHostParentIsContainer = hostParentIsContainer;
          hostParent = null;
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          hostParent = prevHostParent;
          hostParentIsContainer = prevHostParentIsContainer;
          if (null !== hostParent)
            if (hostParentIsContainer)
              try {
                (9 === hostParent.nodeType ? hostParent.body : "HTML" === hostParent.nodeName ? hostParent.ownerDocument.body : hostParent).removeChild(deletedFiber.stateNode), viewTransitionMutationContext = true;
              } catch (error) {
                captureCommitPhaseError(
                  deletedFiber,
                  nearestMountedAncestor,
                  error
                );
              }
            else
              try {
                hostParent.removeChild(deletedFiber.stateNode), viewTransitionMutationContext = true;
              } catch (error) {
                captureCommitPhaseError(
                  deletedFiber,
                  nearestMountedAncestor,
                  error
                );
              }
          break;
        case 18:
          null !== hostParent && (hostParentIsContainer ? (finishedRoot = hostParent, clearHydrationBoundary(
            9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot,
            deletedFiber.stateNode
          ), retryIfBlockedOn(finishedRoot)) : clearHydrationBoundary(hostParent, deletedFiber.stateNode));
          break;
        case 4:
          prevHostParent = hostParent;
          prevHostParentIsContainer = hostParentIsContainer;
          hostParent = deletedFiber.stateNode.containerInfo;
          hostParentIsContainer = true;
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          hostParent = prevHostParent;
          hostParentIsContainer = prevHostParentIsContainer;
          break;
        case 0:
        case 11:
        case 14:
        case 15:
          commitHookEffectListUnmount(2, deletedFiber, nearestMountedAncestor);
          offscreenSubtreeWasHidden || commitHookEffectListUnmount(4, deletedFiber, nearestMountedAncestor);
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          break;
        case 1:
          offscreenSubtreeWasHidden || (safelyDetachRef(deletedFiber, nearestMountedAncestor), prevHostParent = deletedFiber.stateNode, "function" === typeof prevHostParent.componentWillUnmount && safelyCallComponentWillUnmount(
            deletedFiber,
            nearestMountedAncestor,
            prevHostParent
          ));
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          break;
        case 21:
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          break;
        case 22:
          offscreenSubtreeWasHidden = (prevHostParent = offscreenSubtreeWasHidden) || null !== deletedFiber.memoizedState;
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          offscreenSubtreeWasHidden = prevHostParent;
          break;
        case 30:
          safelyDetachRef(deletedFiber, nearestMountedAncestor);
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          break;
        case 7:
          offscreenSubtreeWasHidden || safelyDetachRef(deletedFiber, nearestMountedAncestor);
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
          break;
        default:
          recursivelyTraverseDeletionEffects(
            finishedRoot,
            nearestMountedAncestor,
            deletedFiber
          );
      }
    }
    function commitActivityHydrationCallbacks(finishedRoot, finishedWork) {
      if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot))) {
        finishedRoot = finishedRoot.dehydrated;
        try {
          retryIfBlockedOn(finishedRoot);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
      }
    }
    function commitSuspenseHydrationCallbacks(finishedRoot, finishedWork) {
      if (null === finishedWork.memoizedState && (finishedRoot = finishedWork.alternate, null !== finishedRoot && (finishedRoot = finishedRoot.memoizedState, null !== finishedRoot && (finishedRoot = finishedRoot.dehydrated, null !== finishedRoot))))
        try {
          retryIfBlockedOn(finishedRoot);
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
    }
    function getRetryCache(finishedWork) {
      switch (finishedWork.tag) {
        case 31:
        case 13:
        case 19:
          var retryCache = finishedWork.stateNode;
          null === retryCache && (retryCache = finishedWork.stateNode = new PossiblyWeakSet());
          return retryCache;
        case 22:
          return finishedWork = finishedWork.stateNode, retryCache = finishedWork._retryCache, null === retryCache && (retryCache = finishedWork._retryCache = new PossiblyWeakSet()), retryCache;
        default:
          throw Error(formatProdErrorMessage(435, finishedWork.tag));
      }
    }
    function attachSuspenseRetryListeners(finishedWork, wakeables) {
      var retryCache = getRetryCache(finishedWork);
      wakeables.forEach(function(wakeable) {
        if (!retryCache.has(wakeable)) {
          retryCache.add(wakeable);
          var retry = resolveRetryWakeable.bind(null, finishedWork, wakeable);
          wakeable.then(retry, retry);
        }
      });
    }
    function recursivelyTraverseMutationEffects(root$jscomp$0, parentFiber, lanes) {
      var deletions = parentFiber.deletions;
      if (null !== deletions)
        for (var i = 0; i < deletions.length; i++) {
          var childToDelete = deletions[i], root2 = root$jscomp$0, returnFiber = parentFiber, parent = returnFiber;
          a: for (; null !== parent; ) {
            switch (parent.tag) {
              case 27:
                if (isSingletonScope(parent.type)) {
                  hostParent = parent.stateNode;
                  hostParentIsContainer = false;
                  break a;
                }
                break;
              case 5:
                hostParent = parent.stateNode;
                hostParentIsContainer = false;
                break a;
              case 3:
              case 4:
                hostParent = parent.stateNode.containerInfo;
                hostParentIsContainer = true;
                break a;
            }
            parent = parent.return;
          }
          if (null === hostParent) throw Error(formatProdErrorMessage(160));
          commitDeletionEffectsOnFiber(root2, returnFiber, childToDelete);
          hostParent = null;
          hostParentIsContainer = false;
          root2 = childToDelete.alternate;
          null !== root2 && (root2.return = null);
          childToDelete.return = null;
        }
      if (parentFiber.subtreeFlags & 13886)
        for (parentFiber = parentFiber.child; null !== parentFiber; )
          commitMutationEffectsOnFiber(parentFiber, root$jscomp$0, lanes), parentFiber = parentFiber.sibling;
    }
    var currentHoistableRoot = null;
    function commitMutationEffectsOnFiber(finishedWork, root2, lanes) {
      var current = finishedWork.alternate, flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          if (flags & 4 && (current = finishedWork.updateQueue, current = null !== current ? current.events : null, null !== current))
            for (var ii = 0; ii < current.length; ii++) {
              var _eventPayloads$ii2 = current[ii];
              _eventPayloads$ii2.ref.impl = _eventPayloads$ii2.nextImpl;
            }
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          flags & 4 && (commitHookEffectListUnmount(3, finishedWork, finishedWork.return), commitHookEffectListMount(3, finishedWork), commitHookEffectListUnmount(5, finishedWork, finishedWork.return));
          break;
        case 1:
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
          flags & 64 && offscreenSubtreeIsHidden && (finishedWork = finishedWork.updateQueue, null !== finishedWork && (root2 = finishedWork.callbacks, null !== root2 && (lanes = finishedWork.shared.hiddenCallbacks, finishedWork.shared.hiddenCallbacks = null === lanes ? root2 : lanes.concat(root2))));
          break;
        case 26:
          ii = currentHoistableRoot;
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
          if (flags & 4)
            if (flags = null !== current ? current.memoizedState : null, lanes = finishedWork.memoizedState, null === current)
              if (null === lanes)
                if (null === finishedWork.stateNode)
                  if (offscreenSubtreeIsHidden)
                    finishedWork.stateNode = createHoistableInstance(
                      finishedWork.type,
                      finishedWork.memoizedProps,
                      root2.containerInfo,
                      finishedWork
                    );
                  else {
                    a: {
                      root2 = finishedWork.type;
                      lanes = finishedWork.memoizedProps;
                      flags = ii.ownerDocument || ii;
                      b: switch (root2) {
                        case "title":
                          current = flags.getElementsByTagName("title")[0];
                          if (!current || current[internalHoistableMarker] || current[internalInstanceKey] || "http://www.w3.org/2000/svg" === current.namespaceURI || current.hasAttribute("itemprop"))
                            current = flags.createElement(root2), flags.head.insertBefore(
                              current,
                              flags.querySelector("head > title")
                            );
                          setInitialProperties(current, root2, lanes);
                          current[internalInstanceKey] = finishedWork;
                          markNodeAsHoistable(current);
                          root2 = current;
                          break a;
                        case "link":
                          if (ii = getHydratableHoistableCache(
                            "link",
                            "href",
                            flags
                          ).get(root2 + (lanes.href || ""))) {
                            for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++)
                              if (current = ii[_eventPayloads$ii2], current.getAttribute("href") === (null == lanes.href || "" === lanes.href ? null : lanes.href) && current.getAttribute("rel") === (null == lanes.rel ? null : lanes.rel) && current.getAttribute("title") === (null == lanes.title ? null : lanes.title) && current.getAttribute("crossorigin") === (null == lanes.crossOrigin ? null : lanes.crossOrigin)) {
                                ii.splice(_eventPayloads$ii2, 1);
                                break b;
                              }
                          }
                          current = flags.createElement(root2);
                          setInitialProperties(current, root2, lanes);
                          flags.head.appendChild(current);
                          break;
                        case "meta":
                          if (ii = getHydratableHoistableCache(
                            "meta",
                            "content",
                            flags
                          ).get(root2 + (lanes.content || ""))) {
                            for (_eventPayloads$ii2 = 0; _eventPayloads$ii2 < ii.length; _eventPayloads$ii2++)
                              if (current = ii[_eventPayloads$ii2], current.getAttribute("content") === (null == lanes.content ? null : "" + lanes.content) && current.getAttribute("name") === (null == lanes.name ? null : lanes.name) && current.getAttribute("property") === (null == lanes.property ? null : lanes.property) && current.getAttribute("http-equiv") === (null == lanes.httpEquiv ? null : lanes.httpEquiv) && current.getAttribute("charset") === (null == lanes.charSet ? null : lanes.charSet)) {
                                ii.splice(_eventPayloads$ii2, 1);
                                break b;
                              }
                          }
                          current = flags.createElement(root2);
                          setInitialProperties(current, root2, lanes);
                          flags.head.appendChild(current);
                          break;
                        default:
                          throw Error(formatProdErrorMessage(468, root2));
                      }
                      current[internalInstanceKey] = finishedWork;
                      markNodeAsHoistable(current);
                      root2 = current;
                    }
                    finishedWork.stateNode = root2;
                  }
                else
                  offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode);
              else
                finishedWork.stateNode = acquireResource(
                  ii,
                  lanes,
                  finishedWork.memoizedProps
                );
            else
              flags !== lanes ? (null === flags ? (root2 = current.stateNode, null === root2 || offscreenSubtreeWasHidden || root2.parentNode.removeChild(root2)) : flags.count--, null === lanes ? offscreenSubtreeIsHidden || mountHoistable(ii, finishedWork.type, finishedWork.stateNode) : acquireResource(ii, lanes, finishedWork.memoizedProps)) : null === lanes && null !== finishedWork.stateNode && commitHostUpdate(
                finishedWork,
                finishedWork.memoizedProps,
                current.memoizedProps
              );
          break;
        case 27:
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
          null !== current && flags & 4 && commitHostUpdate(
            finishedWork,
            finishedWork.memoizedProps,
            current.memoizedProps
          );
          break;
        case 5:
          ii = offscreenDirectParentIsHidden;
          offscreenDirectParentIsHidden = false;
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          offscreenDirectParentIsHidden = ii;
          commitReconciliationEffects(finishedWork);
          flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
          if (finishedWork.flags & 32) {
            root2 = finishedWork.stateNode;
            try {
              setTextContent(root2, ""), viewTransitionMutationContext = true;
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          }
          flags & 4 && null != finishedWork.stateNode && (root2 = finishedWork.memoizedProps, commitHostUpdate(
            finishedWork,
            root2,
            null !== current ? current.memoizedProps : root2
          ));
          flags & 1024 && (needsFormReset = true);
          break;
        case 6:
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          if (flags & 4) {
            if (null === finishedWork.stateNode)
              throw Error(formatProdErrorMessage(162));
            root2 = finishedWork.memoizedProps;
            lanes = finishedWork.stateNode;
            try {
              lanes.nodeValue = root2, viewTransitionMutationContext = true;
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          }
          break;
        case 3:
          viewTransitionMutationContext = false;
          tagCaches = null;
          ii = currentHoistableRoot;
          currentHoistableRoot = getHoistableRoot(root2.containerInfo);
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          currentHoistableRoot = ii;
          commitReconciliationEffects(finishedWork);
          if (flags & 4 && null !== current && current.memoizedState.isDehydrated)
            try {
              retryIfBlockedOn(root2.containerInfo);
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          needsFormReset && (needsFormReset = false, recursivelyResetForms(finishedWork));
          viewTransitionMutationContext = false;
          break;
        case 4:
          flags = offscreenDirectParentIsHidden;
          offscreenDirectParentIsHidden = offscreenSubtreeIsHidden;
          current = pushMutationContext();
          ii = currentHoistableRoot;
          currentHoistableRoot = getHoistableRoot(
            finishedWork.stateNode.containerInfo
          );
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          currentHoistableRoot = ii;
          viewTransitionMutationContext && inUpdateViewTransition && (rootViewTransitionAffected = true);
          viewTransitionMutationContext = current;
          offscreenDirectParentIsHidden = flags;
          break;
        case 12:
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          break;
        case 31:
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root2)));
          break;
        case 13:
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          finishedWork.child.flags & 8192 && null !== finishedWork.memoizedState !== (null !== current && null !== current.memoizedState) && (globalMostRecentFallbackTime = now());
          flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root2)));
          break;
        case 22:
          ii = null !== finishedWork.memoizedState;
          _eventPayloads$ii2 = null !== current && null !== current.memoizedState;
          var prevOffscreenSubtreeIsHidden = offscreenSubtreeIsHidden, prevOffscreenSubtreeWasHidden = offscreenSubtreeWasHidden, prevOffscreenDirectParentIsHidden$166 = offscreenDirectParentIsHidden;
          offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden || ii;
          offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166 || ii;
          offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden || _eventPayloads$ii2;
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          offscreenSubtreeWasHidden = prevOffscreenSubtreeWasHidden;
          offscreenDirectParentIsHidden = prevOffscreenDirectParentIsHidden$166;
          offscreenSubtreeIsHidden = prevOffscreenSubtreeIsHidden;
          commitReconciliationEffects(finishedWork);
          flags & 8192 && (root2 = finishedWork.stateNode, root2._visibility = ii ? root2._visibility & -2 : root2._visibility | 1, !ii || null === current || _eventPayloads$ii2 || offscreenSubtreeIsHidden || offscreenSubtreeWasHidden || (root2 = _eventPayloads$ii2 || offscreenSubtreeWasHidden, lanes = offscreenSubtreeIsHidden, current = offscreenSubtreeWasHidden, offscreenSubtreeIsHidden = ii || offscreenSubtreeIsHidden, offscreenSubtreeWasHidden = root2, recursivelyTraverseDisappearLayoutEffects(finishedWork, 2), offscreenSubtreeIsHidden = lanes, offscreenSubtreeWasHidden = current), !ii && offscreenDirectParentIsHidden || hideOrUnhideAllChildren(finishedWork, ii));
          flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (lanes = root2.retryQueue, null !== lanes && (root2.retryQueue = null, attachSuspenseRetryListeners(finishedWork, lanes))));
          break;
        case 19:
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          flags & 4 && (root2 = finishedWork.updateQueue, null !== root2 && (finishedWork.updateQueue = null, attachSuspenseRetryListeners(finishedWork, root2)));
          break;
        case 30:
          flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return));
          flags = pushMutationContext();
          ii = inUpdateViewTransition;
          _eventPayloads$ii2 = (lanes & 335544064) === lanes;
          prevOffscreenSubtreeIsHidden = finishedWork.memoizedProps;
          inUpdateViewTransition = _eventPayloads$ii2 && "none" !== getViewTransitionClassName(
            prevOffscreenSubtreeIsHidden.default,
            prevOffscreenSubtreeIsHidden.update
          );
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes);
          commitReconciliationEffects(finishedWork);
          _eventPayloads$ii2 && null !== current && viewTransitionMutationContext && (finishedWork.flags |= 4);
          inUpdateViewTransition = ii;
          viewTransitionMutationContext = flags;
          break;
        case 21:
          break;
        case 7:
          flags & 512 && (offscreenSubtreeWasHidden || null === current || safelyDetachRef(current, current.return)), current && null !== current.stateNode && (current.stateNode._fragmentFiber = finishedWork);
        default:
          recursivelyTraverseMutationEffects(root2, finishedWork, lanes), commitReconciliationEffects(finishedWork);
      }
    }
    function commitReconciliationEffects(finishedWork) {
      var flags = finishedWork.flags;
      if (flags & 2) {
        try {
          for (var hostParentFiber, parentFiber = finishedWork.return; null !== parentFiber; ) {
            if (isHostParent(parentFiber)) {
              hostParentFiber = parentFiber;
              break;
            }
            parentFiber = parentFiber.return;
          }
          parentFiber = null;
          for (var parent = finishedWork.return; null !== parent; ) {
            if (isFragmentInstanceParent(parent)) {
              var fragmentInstance = parent.stateNode;
              null === parentFiber ? parentFiber = [fragmentInstance] : parentFiber.push(fragmentInstance);
            }
            if (isFragmentInstanceHostBoundary(parent)) break;
            parent = parent.return;
          }
          var JSCompiler_inline_result = parentFiber;
          if (null == hostParentFiber) throw Error(formatProdErrorMessage(160));
          switch (hostParentFiber.tag) {
            case 27:
              var parent$jscomp$0 = hostParentFiber.stateNode, before = getHostSibling(finishedWork);
              insertOrAppendPlacementNode(
                finishedWork,
                before,
                parent$jscomp$0,
                JSCompiler_inline_result
              );
              break;
            case 5:
              var parent$149 = hostParentFiber.stateNode;
              hostParentFiber.flags & 32 && (setTextContent(parent$149, ""), hostParentFiber.flags &= -33);
              var before$150 = getHostSibling(finishedWork);
              insertOrAppendPlacementNode(
                finishedWork,
                before$150,
                parent$149,
                JSCompiler_inline_result
              );
              break;
            case 3:
            case 4:
              var parent$151 = hostParentFiber.stateNode.containerInfo, before$152 = getHostSibling(finishedWork);
              insertOrAppendPlacementNodeIntoContainer(
                finishedWork,
                before$152,
                parent$151,
                JSCompiler_inline_result
              );
              break;
            default:
              throw Error(formatProdErrorMessage(161));
          }
        } catch (error) {
          captureCommitPhaseError(finishedWork, finishedWork.return, error);
        }
        finishedWork.flags &= -3;
      }
      flags & 4096 && (finishedWork.flags &= -4097);
    }
    function recursivelyResetForms(parentFiber) {
      if (parentFiber.subtreeFlags & 1024)
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          var fiber = parentFiber;
          recursivelyResetForms(fiber);
          5 === fiber.tag && fiber.flags & 1024 && (fiber = fiber.stateNode, _enabled = true, fiber.reset(), _enabled = false);
          parentFiber = parentFiber.sibling;
        }
    }
    function recursivelyTraverseAfterMutationEffects(root2, parentFiber) {
      if (parentFiber.subtreeFlags & 9270)
        for (parentFiber = parentFiber.child; null !== parentFiber; )
          commitAfterMutationEffectsOnFiber(parentFiber, root2), parentFiber = parentFiber.sibling;
      else measureNestedViewTransitions(parentFiber, false);
    }
    function commitAfterMutationEffectsOnFiber(finishedWork, root2) {
      var current = finishedWork.alternate;
      if (null === current) commitEnterViewTransitions(finishedWork, false);
      else
        switch (finishedWork.tag) {
          case 3:
            rootViewTransitionNameCanceled = viewTransitionContextChanged = false;
            pushViewTransitionCancelableScope();
            recursivelyTraverseAfterMutationEffects(root2, finishedWork);
            if (!viewTransitionContextChanged && !rootViewTransitionAffected) {
              finishedWork = viewTransitionCancelableChildren;
              if (null !== finishedWork)
                for (var i = 0; i < finishedWork.length; i += 3) {
                  current = finishedWork[i];
                  var oldName = finishedWork[i + 1];
                  restoreViewTransitionName(current, finishedWork[i + 2]);
                  current = current.ownerDocument.documentElement;
                  null !== current && current.animate(
                    { opacity: [0, 0], pointerEvents: ["none", "none"] },
                    {
                      duration: 0,
                      fill: "forwards",
                      pseudoElement: "::view-transition-group(" + oldName + ")"
                    }
                  );
                }
              finishedWork = root2.containerInfo;
              finishedWork = 9 === finishedWork.nodeType ? finishedWork.documentElement : finishedWork.ownerDocument.documentElement;
              null !== finishedWork && "" === finishedWork.style.viewTransitionName && (finishedWork.style.viewTransitionName = "none", finishedWork.animate(
                { opacity: [0, 0], pointerEvents: ["none", "none"] },
                {
                  duration: 0,
                  fill: "forwards",
                  pseudoElement: "::view-transition-group(root)"
                }
              ), finishedWork.animate(
                { width: [0, 0], height: [0, 0] },
                {
                  duration: 0,
                  fill: "forwards",
                  pseudoElement: "::view-transition"
                }
              ));
              rootViewTransitionNameCanceled = true;
            }
            viewTransitionCancelableChildren = null;
            break;
          case 5:
            recursivelyTraverseAfterMutationEffects(root2, finishedWork);
            break;
          case 4:
            i = viewTransitionContextChanged;
            viewTransitionContextChanged = false;
            recursivelyTraverseAfterMutationEffects(root2, finishedWork);
            viewTransitionContextChanged && (rootViewTransitionAffected = true);
            viewTransitionContextChanged = i;
            break;
          case 22:
            null === finishedWork.memoizedState && (null !== current.memoizedState ? commitEnterViewTransitions(finishedWork, false) : recursivelyTraverseAfterMutationEffects(root2, finishedWork));
            break;
          case 30:
            i = viewTransitionContextChanged;
            oldName = pushViewTransitionCancelableScope();
            viewTransitionContextChanged = false;
            recursivelyTraverseAfterMutationEffects(root2, finishedWork);
            viewTransitionContextChanged && (finishedWork.flags |= 4);
            var props = finishedWork.memoizedProps, state = finishedWork.stateNode;
            root2 = getViewTransitionName(props, state);
            state = getViewTransitionName(current.memoizedProps, state);
            var className = getViewTransitionClassName(props.default, props.update);
            "none" === className ? root2 = false : (props = current.memoizedState, current.memoizedState = null, current = finishedWork.child, viewTransitionHostInstanceIdx = 0, root2 = measureViewTransitionHostInstancesRecursive(
              finishedWork,
              current,
              root2,
              state,
              className,
              props,
              true
            ), viewTransitionHostInstanceIdx !== (null === props ? 0 : props.length) && (finishedWork.flags |= 32));
            0 !== (finishedWork.flags & 4) && root2 ? (scheduleViewTransitionEvent(
              finishedWork,
              finishedWork.memoizedProps.onUpdate
            ), viewTransitionCancelableChildren = oldName) : null !== oldName && (oldName.push.apply(oldName, viewTransitionCancelableChildren), viewTransitionCancelableChildren = oldName);
            viewTransitionContextChanged = 0 !== (finishedWork.flags & 32) ? true : i;
            break;
          default:
            recursivelyTraverseAfterMutationEffects(root2, finishedWork);
        }
    }
    function recursivelyTraverseLayoutEffects(root2, parentFiber) {
      if (parentFiber.subtreeFlags & 8772)
        for (parentFiber = parentFiber.child; null !== parentFiber; )
          commitLayoutEffectOnFiber(root2, parentFiber.alternate, parentFiber), parentFiber = parentFiber.sibling;
    }
    function recursivelyTraverseDisappearLayoutEffects(parentFiber, layoutEffectTraversalFlags$jscomp$0) {
      for (parentFiber = parentFiber.child; null !== parentFiber; ) {
        var finishedWork = parentFiber, layoutEffectTraversalFlags = layoutEffectTraversalFlags$jscomp$0;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 14:
          case 15:
            commitHookEffectListUnmount(4, finishedWork, finishedWork.return);
            recursivelyTraverseDisappearLayoutEffects(
              finishedWork,
              layoutEffectTraversalFlags
            );
            break;
          case 1:
            safelyDetachRef(finishedWork, finishedWork.return);
            var instance = finishedWork.stateNode;
            "function" === typeof instance.componentWillUnmount && safelyCallComponentWillUnmount(
              finishedWork,
              finishedWork.return,
              instance
            );
            recursivelyTraverseDisappearLayoutEffects(
              finishedWork,
              layoutEffectTraversalFlags
            );
            break;
          case 27:
            0 !== (layoutEffectTraversalFlags & 2) && releaseSingletonInstance(
              finishedWork.stateNode,
              finishedWork.type,
              finishedWork.memoizedProps
            );
          case 5:
            safelyDetachRef(finishedWork, finishedWork.return);
            5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceDeletionEffects(finishedWork);
            recursivelyTraverseDisappearLayoutEffects(
              finishedWork,
              layoutEffectTraversalFlags
            );
            break;
          case 6:
            commitFragmentInstanceDeletionEffects(finishedWork);
            break;
          case 26:
            safelyDetachRef(finishedWork, finishedWork.return);
            instance = finishedWork.stateNode;
            null !== finishedWork.memoizedState || null === instance || offscreenSubtreeWasHidden || instance.parentNode.removeChild(instance);
            recursivelyTraverseDisappearLayoutEffects(
              finishedWork,
              layoutEffectTraversalFlags
            );
            break;
          case 22:
            null === finishedWork.memoizedState && recursivelyTraverseDisappearLayoutEffects(
              finishedWork,
              layoutEffectTraversalFlags
            );
            break;
          case 30:
            safelyDetachRef(finishedWork, finishedWork.return);
            recursivelyTraverseDisappearLayoutEffects(
              finishedWork,
              layoutEffectTraversalFlags
            );
            break;
          case 7:
            safelyDetachRef(finishedWork, finishedWork.return);
          default:
            recursivelyTraverseDisappearLayoutEffects(
              finishedWork,
              layoutEffectTraversalFlags
            );
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function recursivelyTraverseReappearLayoutEffects(finishedRoot$jscomp$0, parentFiber, layoutEffectTraversalFlags) {
      layoutEffectTraversalFlags = 0 !== (parentFiber.subtreeFlags & 8772) ? layoutEffectTraversalFlags : layoutEffectTraversalFlags & -2;
      for (parentFiber = parentFiber.child; null !== parentFiber; ) {
        var current = parentFiber.alternate, finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags, includeWorkInProgressEffects = 0 !== (layoutEffectTraversalFlags & 1);
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
            commitHookEffectListMount(4, finishedWork);
            break;
          case 1:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
            current = finishedWork;
            finishedRoot = current.stateNode;
            if ("function" === typeof finishedRoot.componentDidMount)
              try {
                finishedRoot.componentDidMount();
              } catch (error) {
                captureCommitPhaseError(current, current.return, error);
              }
            current = finishedWork;
            finishedRoot = current.updateQueue;
            if (null !== finishedRoot) {
              var instance = current.stateNode;
              try {
                var hiddenCallbacks = finishedRoot.shared.hiddenCallbacks;
                if (null !== hiddenCallbacks)
                  for (finishedRoot.shared.hiddenCallbacks = null, finishedRoot = 0; finishedRoot < hiddenCallbacks.length; finishedRoot++)
                    callCallback(hiddenCallbacks[finishedRoot], instance);
              } catch (error) {
                captureCommitPhaseError(current, current.return, error);
              }
            }
            includeWorkInProgressEffects && flags & 64 && commitClassCallbacks(finishedWork);
            safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 27:
            0 !== (layoutEffectTraversalFlags & 2) && commitHostSingletonAcquisition(finishedWork);
          case 5:
            5 !== finishedWork.tag && 27 !== finishedWork.tag || commitFragmentInstanceInsertionEffects(finishedWork);
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
            includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
            safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 6:
            commitFragmentInstanceInsertionEffects(finishedWork);
            break;
          case 26:
            instance = finishedWork.stateNode;
            null !== finishedWork.memoizedState || null === instance || offscreenSubtreeIsHidden || mountHoistable(
              getHoistableRoot(instance.ownerDocument),
              finishedWork.type,
              instance
            );
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
            includeWorkInProgressEffects && null === current && flags & 4 && commitHostMount(finishedWork);
            safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 12:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
            break;
          case 31:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
            includeWorkInProgressEffects && flags & 4 && commitActivityHydrationCallbacks(finishedRoot, finishedWork);
            break;
          case 13:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
            includeWorkInProgressEffects && flags & 4 && commitSuspenseHydrationCallbacks(finishedRoot, finishedWork);
            break;
          case 22:
            null === finishedWork.memoizedState && recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
            safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 30:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
            safelyAttachRef(finishedWork, finishedWork.return);
            break;
          case 7:
            safelyAttachRef(finishedWork, finishedWork.return);
          default:
            recursivelyTraverseReappearLayoutEffects(
              finishedRoot,
              finishedWork,
              layoutEffectTraversalFlags
            );
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function commitOffscreenPassiveMountEffects(current, finishedWork) {
      var previousCache = null;
      null !== current && null !== current.memoizedState && null !== current.memoizedState.cachePool && (previousCache = current.memoizedState.cachePool.pool);
      current = null;
      null !== finishedWork.memoizedState && null !== finishedWork.memoizedState.cachePool && (current = finishedWork.memoizedState.cachePool.pool);
      current !== previousCache && (null != current && current.refCount++, null != previousCache && releaseCache(previousCache));
    }
    function commitCachePassiveMountEffect(current, finishedWork) {
      current = null;
      null !== finishedWork.alternate && (current = finishedWork.alternate.memoizedState.cache);
      finishedWork = finishedWork.memoizedState.cache;
      finishedWork !== current && (finishedWork.refCount++, null != current && releaseCache(current));
    }
    function recursivelyTraversePassiveMountEffects(root2, parentFiber, committedLanes, committedTransitions) {
      var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
      if (parentFiber.subtreeFlags & (isViewTransitionEligible ? 10262 : 10256))
        for (parentFiber = parentFiber.child; null !== parentFiber; )
          commitPassiveMountOnFiber(
            root2,
            parentFiber,
            committedLanes,
            committedTransitions
          ), parentFiber = parentFiber.sibling;
      else isViewTransitionEligible && restoreNestedViewTransitions(parentFiber);
    }
    function commitPassiveMountOnFiber(finishedRoot, finishedWork, committedLanes, committedTransitions) {
      var isViewTransitionEligible = (committedLanes & 335544064) === committedLanes;
      isViewTransitionEligible && null === finishedWork.alternate && null !== finishedWork.return && null !== finishedWork.return.alternate && restoreEnterOrExitViewTransitions(finishedWork);
      var flags = finishedWork.flags;
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          flags & 2048 && commitHookEffectListMount(9, finishedWork);
          break;
        case 1:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          break;
        case 3:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          isViewTransitionEligible && rootViewTransitionNameCanceled && (finishedRoot = finishedRoot.containerInfo, finishedRoot = 9 === finishedRoot.nodeType ? finishedRoot.body : "HTML" === finishedRoot.nodeName ? finishedRoot.ownerDocument.body : finishedRoot, "root" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""), finishedRoot = finishedRoot.ownerDocument.documentElement, null !== finishedRoot && "none" === finishedRoot.style.viewTransitionName && (finishedRoot.style.viewTransitionName = ""));
          flags & 2048 && (flags = null, null !== finishedWork.alternate && (flags = finishedWork.alternate.memoizedState.cache), finishedWork = finishedWork.memoizedState.cache, finishedWork !== flags && (finishedWork.refCount++, null != flags && releaseCache(flags)));
          break;
        case 12:
          if (flags & 2048) {
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
            flags = finishedWork.stateNode;
            try {
              var _finishedWork$memoize2 = finishedWork.memoizedProps, id = _finishedWork$memoize2.id, onPostCommit = _finishedWork$memoize2.onPostCommit;
              "function" === typeof onPostCommit && onPostCommit(
                id,
                null === finishedWork.alternate ? "mount" : "update",
                flags.passiveEffectDuration,
                -0
              );
            } catch (error) {
              captureCommitPhaseError(finishedWork, finishedWork.return, error);
            }
          } else
            recursivelyTraversePassiveMountEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions
            );
          break;
        case 31:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          break;
        case 13:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          break;
        case 23:
          break;
        case 22:
          _finishedWork$memoize2 = finishedWork.stateNode;
          id = finishedWork.alternate;
          null !== finishedWork.memoizedState ? (isViewTransitionEligible && null !== id && null === id.memoizedState && restoreEnterOrExitViewTransitions(id), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          ) : recursivelyTraverseAtomicPassiveEffects(
            finishedRoot,
            finishedWork
          )) : (isViewTransitionEligible && null !== id && null !== id.memoizedState && restoreEnterOrExitViewTransitions(finishedWork), _finishedWork$memoize2._visibility & 2 ? recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          ) : (_finishedWork$memoize2._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions,
            0 !== (finishedWork.subtreeFlags & 10256) || false
          )));
          flags & 2048 && commitOffscreenPassiveMountEffects(id, finishedWork);
          break;
        case 24:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
          break;
        case 30:
          isViewTransitionEligible && (flags = finishedWork.alternate, null !== flags && (restoreViewTransitionOnHostInstances(flags.child, true), restoreViewTransitionOnHostInstances(finishedWork.child, true)));
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
          break;
        default:
          recursivelyTraversePassiveMountEffects(
            finishedRoot,
            finishedWork,
            committedLanes,
            committedTransitions
          );
      }
    }
    function recursivelyTraverseReconnectPassiveEffects(finishedRoot$jscomp$0, parentFiber, committedLanes$jscomp$0, committedTransitions$jscomp$0, includeWorkInProgressEffects) {
      includeWorkInProgressEffects = includeWorkInProgressEffects && (0 !== (parentFiber.subtreeFlags & 10256) || false);
      for (parentFiber = parentFiber.child; null !== parentFiber; ) {
        var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, committedLanes = committedLanes$jscomp$0, committedTransitions = committedTransitions$jscomp$0, flags = finishedWork.flags;
        switch (finishedWork.tag) {
          case 0:
          case 11:
          case 15:
            recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            );
            commitHookEffectListMount(8, finishedWork);
            break;
          case 23:
            break;
          case 22:
            var instance = finishedWork.stateNode;
            null !== finishedWork.memoizedState ? instance._visibility & 2 ? recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            ) : recursivelyTraverseAtomicPassiveEffects(
              finishedRoot,
              finishedWork
            ) : (instance._visibility |= 2, recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            ));
            includeWorkInProgressEffects && flags & 2048 && commitOffscreenPassiveMountEffects(
              finishedWork.alternate,
              finishedWork
            );
            break;
          case 24:
            recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            );
            includeWorkInProgressEffects && flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
            break;
          default:
            recursivelyTraverseReconnectPassiveEffects(
              finishedRoot,
              finishedWork,
              committedLanes,
              committedTransitions,
              includeWorkInProgressEffects
            );
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function recursivelyTraverseAtomicPassiveEffects(finishedRoot$jscomp$0, parentFiber) {
      if (parentFiber.subtreeFlags & 10256)
        for (parentFiber = parentFiber.child; null !== parentFiber; ) {
          var finishedRoot = finishedRoot$jscomp$0, finishedWork = parentFiber, flags = finishedWork.flags;
          switch (finishedWork.tag) {
            case 22:
              recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
              flags & 2048 && commitOffscreenPassiveMountEffects(
                finishedWork.alternate,
                finishedWork
              );
              break;
            case 24:
              recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
              flags & 2048 && commitCachePassiveMountEffect(finishedWork.alternate, finishedWork);
              break;
            default:
              recursivelyTraverseAtomicPassiveEffects(finishedRoot, finishedWork);
          }
          parentFiber = parentFiber.sibling;
        }
    }
    var suspenseyCommitFlag = 8192;
    function recursivelyAccumulateSuspenseyCommit(parentFiber, committedLanes, suspendedState) {
      if (parentFiber.subtreeFlags & suspenseyCommitFlag)
        for (parentFiber = parentFiber.child; null !== parentFiber; )
          accumulateSuspenseyCommitOnFiber(
            parentFiber,
            committedLanes,
            suspendedState
          ), parentFiber = parentFiber.sibling;
    }
    function accumulateSuspenseyCommitOnFiber(fiber, committedLanes, suspendedState) {
      switch (fiber.tag) {
        case 26:
          recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          );
          fiber.flags & suspenseyCommitFlag && (null !== fiber.memoizedState ? suspendResource(
            suspendedState,
            currentHoistableRoot,
            fiber.memoizedState,
            fiber.memoizedProps
          ) : (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber)));
          break;
        case 5:
          recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          );
          fiber.flags & suspenseyCommitFlag && (fiber = fiber.stateNode, (committedLanes & 335544128) === committedLanes && suspendInstance(suspendedState, fiber));
          break;
        case 3:
        case 4:
          var previousHoistableRoot = currentHoistableRoot;
          currentHoistableRoot = getHoistableRoot(fiber.stateNode.containerInfo);
          recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          );
          currentHoistableRoot = previousHoistableRoot;
          break;
        case 22:
          null === fiber.memoizedState && (previousHoistableRoot = fiber.alternate, null !== previousHoistableRoot && null !== previousHoistableRoot.memoizedState ? (previousHoistableRoot = suspenseyCommitFlag, suspenseyCommitFlag = 16777216, recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          ), suspenseyCommitFlag = previousHoistableRoot) : recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          ));
          break;
        case 30:
          if (0 !== (fiber.flags & suspenseyCommitFlag) && (previousHoistableRoot = fiber.memoizedProps.name, null != previousHoistableRoot && "auto" !== previousHoistableRoot)) {
            var state = fiber.stateNode;
            state.paired = null;
            null === appearingViewTransitions && (appearingViewTransitions = /* @__PURE__ */ new Map());
            appearingViewTransitions.set(previousHoistableRoot, state);
          }
          recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          );
          break;
        default:
          recursivelyAccumulateSuspenseyCommit(
            fiber,
            committedLanes,
            suspendedState
          );
      }
    }
    function detachAlternateSiblings(parentFiber) {
      var previousFiber = parentFiber.alternate;
      if (null !== previousFiber && (parentFiber = previousFiber.child, null !== parentFiber)) {
        previousFiber.child = null;
        do
          previousFiber = parentFiber.sibling, parentFiber.sibling = null, parentFiber = previousFiber;
        while (null !== parentFiber);
      }
    }
    function recursivelyTraversePassiveUnmountEffects(parentFiber) {
      var deletions = parentFiber.deletions;
      if (0 !== (parentFiber.flags & 16)) {
        if (null !== deletions)
          for (var i = 0; i < deletions.length; i++) {
            var childToDelete = deletions[i];
            nextEffect = childToDelete;
            commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
              childToDelete,
              parentFiber
            );
          }
        detachAlternateSiblings(parentFiber);
      }
      if (parentFiber.subtreeFlags & 10256)
        for (parentFiber = parentFiber.child; null !== parentFiber; )
          commitPassiveUnmountOnFiber(parentFiber), parentFiber = parentFiber.sibling;
    }
    function commitPassiveUnmountOnFiber(finishedWork) {
      switch (finishedWork.tag) {
        case 0:
        case 11:
        case 15:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
          finishedWork.flags & 2048 && commitHookEffectListUnmount(9, finishedWork, finishedWork.return);
          break;
        case 3:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
          break;
        case 12:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
          break;
        case 22:
          var instance = finishedWork.stateNode;
          null !== finishedWork.memoizedState && instance._visibility & 2 && (null === finishedWork.return || 13 !== finishedWork.return.tag) ? (instance._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(finishedWork)) : recursivelyTraversePassiveUnmountEffects(finishedWork);
          break;
        default:
          recursivelyTraversePassiveUnmountEffects(finishedWork);
      }
    }
    function recursivelyTraverseDisconnectPassiveEffects(parentFiber) {
      var deletions = parentFiber.deletions;
      if (0 !== (parentFiber.flags & 16)) {
        if (null !== deletions)
          for (var i = 0; i < deletions.length; i++) {
            var childToDelete = deletions[i];
            nextEffect = childToDelete;
            commitPassiveUnmountEffectsInsideOfDeletedTree_begin(
              childToDelete,
              parentFiber
            );
          }
        detachAlternateSiblings(parentFiber);
      }
      for (parentFiber = parentFiber.child; null !== parentFiber; ) {
        deletions = parentFiber;
        switch (deletions.tag) {
          case 0:
          case 11:
          case 15:
            commitHookEffectListUnmount(8, deletions, deletions.return);
            recursivelyTraverseDisconnectPassiveEffects(deletions);
            break;
          case 22:
            i = deletions.stateNode;
            i._visibility & 2 && (i._visibility &= -3, recursivelyTraverseDisconnectPassiveEffects(deletions));
            break;
          default:
            recursivelyTraverseDisconnectPassiveEffects(deletions);
        }
        parentFiber = parentFiber.sibling;
      }
    }
    function commitPassiveUnmountEffectsInsideOfDeletedTree_begin(deletedSubtreeRoot, nearestMountedAncestor) {
      for (; null !== nextEffect; ) {
        var fiber = nextEffect;
        switch (fiber.tag) {
          case 0:
          case 11:
          case 15:
            commitHookEffectListUnmount(8, fiber, nearestMountedAncestor);
            break;
          case 23:
          case 22:
            if (null !== fiber.memoizedState && null !== fiber.memoizedState.cachePool) {
              var cache = fiber.memoizedState.cachePool.pool;
              null != cache && cache.refCount++;
            }
            break;
          case 24:
            releaseCache(fiber.memoizedState.cache);
        }
        cache = fiber.child;
        if (null !== cache) cache.return = fiber, nextEffect = cache;
        else
          a: for (fiber = deletedSubtreeRoot; null !== nextEffect; ) {
            cache = nextEffect;
            var sibling = cache.sibling, returnFiber = cache.return;
            detachFiberAfterEffects(cache);
            if (cache === fiber) {
              nextEffect = null;
              break a;
            }
            if (null !== sibling) {
              sibling.return = returnFiber;
              nextEffect = sibling;
              break a;
            }
            nextEffect = returnFiber;
          }
      }
    }
    var DefaultAsyncDispatcher = {
      getCacheForType: function(resourceType) {
        var cache = readContext(CacheContext), cacheForType = cache.data.get(resourceType);
        void 0 === cacheForType && (cacheForType = resourceType(), cache.data.set(resourceType, cacheForType));
        return cacheForType;
      },
      cacheSignal: function() {
        return readContext(CacheContext).controller.signal;
      }
    };
    var PossiblyWeakMap = "function" === typeof WeakMap ? WeakMap : Map;
    var executionContext = 0;
    var workInProgressRoot = null;
    var workInProgress = null;
    var workInProgressRootRenderLanes = 0;
    var workInProgressSuspendedReason = 0;
    var workInProgressThrownValue = null;
    var workInProgressRootDidSkipSuspendedSiblings = false;
    var workInProgressRootIsPrerendering = false;
    var workInProgressRootDidAttachPingListener = false;
    var entangledRenderLanes = 0;
    var workInProgressRootExitStatus = 0;
    var workInProgressRootSkippedLanes = 0;
    var workInProgressRootInterleavedUpdatedLanes = 0;
    var workInProgressRootPingedLanes = 0;
    var workInProgressDeferredLane = 0;
    var workInProgressSuspendedRetryLanes = 0;
    var workInProgressRootConcurrentErrors = null;
    var workInProgressRootRecoverableErrors = null;
    var workInProgressRootDidIncludeRecursiveRenderUpdate = false;
    var globalMostRecentFallbackTime = 0;
    var globalMostRecentTransitionTime = 0;
    var workInProgressRootRenderTargetTime = Infinity;
    var workInProgressTransitions = null;
    var legacyErrorBoundariesThatAlreadyFailed = null;
    var pendingEffectsStatus = 0;
    var pendingEffectsRoot = null;
    var pendingFinishedWork = null;
    var pendingEffectsLanes = 0;
    var pendingEffectsRemainingLanes = 0;
    var pendingPassiveTransitions = null;
    var pendingRecoverableErrors = null;
    var pendingViewTransition = null;
    var pendingViewTransitionEvents = null;
    var pendingTransitionTypes = null;
    var nestedUpdateCount = 0;
    var rootWithNestedUpdates = null;
    function requestUpdateLane() {
      return 0 !== (executionContext & 2) && 0 !== workInProgressRootRenderLanes ? workInProgressRootRenderLanes & -workInProgressRootRenderLanes : null !== ReactSharedInternals.T ? requestTransitionLane() : resolveUpdatePriority();
    }
    function requestDeferredLane() {
      if (0 === workInProgressDeferredLane)
        if (0 === (workInProgressRootRenderLanes & 536870912) || isHydrating) {
          var lane = nextTransitionDeferredLane;
          nextTransitionDeferredLane <<= 1;
          0 === (nextTransitionDeferredLane & 3932160) && (nextTransitionDeferredLane = 262144);
          workInProgressDeferredLane = lane;
        } else workInProgressDeferredLane = 536870912;
      lane = suspenseHandlerStackCursor.current;
      null !== lane && (lane.flags |= 32);
      return workInProgressDeferredLane;
    }
    function scheduleViewTransitionEvent(fiber, callback) {
      if (null != callback) {
        var state = fiber.stateNode, instance = state.ref;
        null === instance && (instance = state.ref = createViewTransitionInstance(
          getViewTransitionName(fiber.memoizedProps, state)
        ));
        null === pendingViewTransitionEvents && (pendingViewTransitionEvents = []);
        pendingViewTransitionEvents.push(callback.bind(null, instance));
      }
    }
    function scheduleUpdateOnFiber(root2, fiber, lane) {
      if (root2 === workInProgressRoot && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root2.cancelPendingCommit)
        prepareFreshStack(root2, 0), markRootSuspended(
          root2,
          workInProgressRootRenderLanes,
          workInProgressDeferredLane,
          false
        );
      markRootUpdated$1(root2, lane);
      if (0 === (executionContext & 2) || root2 !== workInProgressRoot)
        root2 === workInProgressRoot && (0 === (executionContext & 2) && (workInProgressRootInterleavedUpdatedLanes |= lane), 4 === workInProgressRootExitStatus && markRootSuspended(
          root2,
          workInProgressRootRenderLanes,
          workInProgressDeferredLane,
          false
        )), ensureRootIsScheduled(root2);
    }
    function performWorkOnRoot(root$jscomp$0, lanes, forceSync) {
      if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
      var shouldTimeSlice = !forceSync && 0 === (lanes & 127) && 0 === (lanes & root$jscomp$0.expiredLanes) || checkIfRootIsPrerendering(root$jscomp$0, lanes), exitStatus = shouldTimeSlice ? renderRootConcurrent(root$jscomp$0, lanes) : renderRootSync(root$jscomp$0, lanes, true), renderWasConcurrent = shouldTimeSlice;
      do {
        if (0 === exitStatus) {
          workInProgressRootIsPrerendering && !shouldTimeSlice && markRootSuspended(root$jscomp$0, lanes, 0, false);
          break;
        } else {
          forceSync = root$jscomp$0.current.alternate;
          if (renderWasConcurrent && !isRenderConsistentWithExternalStores(forceSync)) {
            exitStatus = renderRootSync(root$jscomp$0, lanes, false);
            renderWasConcurrent = false;
            continue;
          }
          if (2 === exitStatus) {
            renderWasConcurrent = lanes;
            if (root$jscomp$0.errorRecoveryDisabledLanes & renderWasConcurrent)
              var JSCompiler_inline_result = 0;
            else
              JSCompiler_inline_result = root$jscomp$0.pendingLanes & -536870913, JSCompiler_inline_result = 0 !== JSCompiler_inline_result ? JSCompiler_inline_result : JSCompiler_inline_result & 536870912 ? 536870912 : 0;
            if (0 !== JSCompiler_inline_result) {
              lanes = JSCompiler_inline_result;
              a: {
                var root2 = root$jscomp$0;
                exitStatus = workInProgressRootConcurrentErrors;
                var wasRootDehydrated = root2.current.memoizedState.isDehydrated;
                wasRootDehydrated && (prepareFreshStack(root2, JSCompiler_inline_result).flags |= 256);
                JSCompiler_inline_result = renderRootSync(
                  root2,
                  JSCompiler_inline_result,
                  false
                );
                if (2 !== JSCompiler_inline_result && 6 !== JSCompiler_inline_result) {
                  if (workInProgressRootDidAttachPingListener && !wasRootDehydrated) {
                    root2.errorRecoveryDisabledLanes |= renderWasConcurrent;
                    workInProgressRootInterleavedUpdatedLanes |= renderWasConcurrent;
                    exitStatus = 4;
                    break a;
                  }
                  renderWasConcurrent = workInProgressRootRecoverableErrors;
                  workInProgressRootRecoverableErrors = exitStatus;
                  null !== renderWasConcurrent && (null === workInProgressRootRecoverableErrors ? workInProgressRootRecoverableErrors = renderWasConcurrent : workInProgressRootRecoverableErrors.push.apply(
                    workInProgressRootRecoverableErrors,
                    renderWasConcurrent
                  ));
                }
                exitStatus = JSCompiler_inline_result;
              }
              renderWasConcurrent = false;
              if (2 !== exitStatus) continue;
            }
          }
          if (1 === exitStatus) {
            prepareFreshStack(root$jscomp$0, 0);
            markRootSuspended(root$jscomp$0, lanes, 0, true);
            break;
          }
          a: {
            shouldTimeSlice = root$jscomp$0;
            renderWasConcurrent = exitStatus;
            switch (renderWasConcurrent) {
              case 0:
              case 1:
                throw Error(formatProdErrorMessage(345));
              case 4:
                if ((lanes & 4194048) !== lanes && (lanes & 62914560) !== lanes)
                  break;
              case 6:
                markRootSuspended(
                  shouldTimeSlice,
                  lanes,
                  workInProgressDeferredLane,
                  !workInProgressRootDidSkipSuspendedSiblings
                );
                break a;
              case 2:
                workInProgressRootRecoverableErrors = null;
                break;
              case 3:
              case 5:
                break;
              default:
                throw Error(formatProdErrorMessage(329));
            }
            if ((lanes & 62914560) === lanes && (exitStatus = globalMostRecentFallbackTime + 300 - now(), 10 < exitStatus)) {
              markRootSuspended(
                shouldTimeSlice,
                lanes,
                workInProgressDeferredLane,
                !workInProgressRootDidSkipSuspendedSiblings
              );
              if (0 !== getNextLanes(shouldTimeSlice, 0, true)) break a;
              pendingEffectsLanes = lanes;
              shouldTimeSlice.timeoutHandle = scheduleTimeout(
                completeRootWhenReady.bind(
                  null,
                  shouldTimeSlice,
                  forceSync,
                  workInProgressRootRecoverableErrors,
                  workInProgressTransitions,
                  workInProgressRootDidIncludeRecursiveRenderUpdate,
                  lanes,
                  workInProgressDeferredLane,
                  workInProgressRootInterleavedUpdatedLanes,
                  workInProgressSuspendedRetryLanes,
                  workInProgressRootDidSkipSuspendedSiblings,
                  renderWasConcurrent,
                  "Throttled",
                  -0,
                  0
                ),
                exitStatus
              );
              break a;
            }
            completeRootWhenReady(
              shouldTimeSlice,
              forceSync,
              workInProgressRootRecoverableErrors,
              workInProgressTransitions,
              workInProgressRootDidIncludeRecursiveRenderUpdate,
              lanes,
              workInProgressDeferredLane,
              workInProgressRootInterleavedUpdatedLanes,
              workInProgressSuspendedRetryLanes,
              workInProgressRootDidSkipSuspendedSiblings,
              renderWasConcurrent,
              null,
              -0,
              0
            );
          }
        }
        break;
      } while (1);
      ensureRootIsScheduled(root$jscomp$0);
    }
    function completeRootWhenReady(root2, finishedWork, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedCommitReason, completedRenderStartTime, completedRenderEndTime) {
      root2.timeoutHandle = -1;
      var subtreeFlags = finishedWork.subtreeFlags, isViewTransitionEligible = (lanes & 335544064) === lanes;
      suspendedCommitReason = null;
      if (isViewTransitionEligible || subtreeFlags & 8192 || 16785408 === (subtreeFlags & 16785408)) {
        if (suspendedCommitReason = {
          stylesheets: null,
          count: 0,
          imgCount: 0,
          imgBytes: 0,
          suspenseyImages: [],
          waitingForImages: true,
          waitingForViewTransition: false,
          unsuspend: noop$1
        }, appearingViewTransitions = null, accumulateSuspenseyCommitOnFiber(
          finishedWork,
          lanes,
          suspendedCommitReason
        ), isViewTransitionEligible && (subtreeFlags = suspendedCommitReason, isViewTransitionEligible = root2.containerInfo, isViewTransitionEligible = (9 === isViewTransitionEligible.nodeType ? isViewTransitionEligible : isViewTransitionEligible.ownerDocument).__reactViewTransition, null != isViewTransitionEligible && (subtreeFlags.count++, subtreeFlags.waitingForViewTransition = true, subtreeFlags = onUnsuspend.bind(subtreeFlags), isViewTransitionEligible.finished.then(subtreeFlags, subtreeFlags))), subtreeFlags = (lanes & 62914560) === lanes ? globalMostRecentFallbackTime - now() : (lanes & 4194048) === lanes ? globalMostRecentTransitionTime - now() : 0, subtreeFlags = waitForCommitToBeReady(
          suspendedCommitReason,
          subtreeFlags
        ), null !== subtreeFlags) {
          pendingEffectsLanes = lanes;
          root2.cancelPendingCommit = subtreeFlags(
            completeRoot.bind(
              null,
              root2,
              finishedWork,
              lanes,
              recoverableErrors,
              transitions,
              didIncludeRenderPhaseUpdate,
              spawnedLane,
              updatedLanes,
              suspendedRetryLanes,
              didSkipSuspendedSiblings,
              exitStatus,
              suspendedCommitReason,
              null,
              completedRenderStartTime,
              completedRenderEndTime
            )
          );
          markRootSuspended(root2, lanes, spawnedLane, !didSkipSuspendedSiblings);
          return;
        }
      }
      completeRoot(
        root2,
        finishedWork,
        lanes,
        recoverableErrors,
        transitions,
        didIncludeRenderPhaseUpdate,
        spawnedLane,
        updatedLanes,
        suspendedRetryLanes,
        didSkipSuspendedSiblings,
        exitStatus,
        suspendedCommitReason
      );
    }
    function isRenderConsistentWithExternalStores(finishedWork) {
      for (var node = finishedWork; ; ) {
        var tag = node.tag;
        if ((0 === tag || 11 === tag || 15 === tag) && node.flags & 16384 && (tag = node.updateQueue, null !== tag && (tag = tag.stores, null !== tag)))
          for (var i = 0; i < tag.length; i++) {
            var check = tag[i], getSnapshot = check.getSnapshot;
            check = check.value;
            try {
              if (!objectIs(getSnapshot(), check)) return false;
            } catch (error) {
              return false;
            }
          }
        tag = node.child;
        if (node.subtreeFlags & 16384 && null !== tag)
          tag.return = node, node = tag;
        else {
          if (node === finishedWork) break;
          for (; null === node.sibling; ) {
            if (null === node.return || node.return === finishedWork) return true;
            node = node.return;
          }
          node.sibling.return = node.return;
          node = node.sibling;
        }
      }
      return true;
    }
    function markRootSuspended(root2, suspendedLanes, spawnedLane, didAttemptEntireTree) {
      suspendedLanes = getEntangledLanes(root2, suspendedLanes);
      suspendedLanes &= ~workInProgressRootPingedLanes;
      suspendedLanes &= ~workInProgressRootInterleavedUpdatedLanes;
      root2.suspendedLanes |= suspendedLanes;
      root2.pingedLanes &= ~suspendedLanes;
      didAttemptEntireTree && (root2.warmLanes |= suspendedLanes);
      didAttemptEntireTree = root2.expirationTimes;
      for (var lanes = suspendedLanes; 0 < lanes; ) {
        var index$6 = 31 - clz32(lanes), lane = 1 << index$6;
        didAttemptEntireTree[index$6] = -1;
        lanes &= ~lane;
      }
      0 !== spawnedLane && markSpawnedDeferredLane(root2, spawnedLane, suspendedLanes);
    }
    function flushSyncWork$1() {
      return 0 === (executionContext & 6) ? (flushSyncWorkAcrossRoots_impl(0, false), false) : true;
    }
    function resetWorkInProgressStack() {
      if (null !== workInProgress) {
        if (0 === workInProgressSuspendedReason)
          var interruptedWork = workInProgress.return;
        else
          interruptedWork = workInProgress, lastContextDependency = currentlyRenderingFiber$1 = null, resetHooksOnUnwind(interruptedWork), thenableState$1 = null, thenableIndexCounter$1 = 0, interruptedWork = workInProgress;
        for (; null !== interruptedWork; )
          unwindInterruptedWork(interruptedWork.alternate, interruptedWork), interruptedWork = interruptedWork.return;
        workInProgress = null;
      }
    }
    function prepareFreshStack(root2, lanes) {
      var timeoutHandle = root2.timeoutHandle;
      -1 !== timeoutHandle && (root2.timeoutHandle = -1, cancelTimeout(timeoutHandle));
      timeoutHandle = root2.cancelPendingCommit;
      null !== timeoutHandle && (root2.cancelPendingCommit = null, timeoutHandle());
      pendingEffectsLanes = 0;
      resetWorkInProgressStack();
      workInProgressRoot = root2;
      workInProgress = timeoutHandle = createWorkInProgress(root2.current, null);
      workInProgressRootRenderLanes = lanes;
      workInProgressSuspendedReason = 0;
      workInProgressThrownValue = null;
      workInProgressRootDidSkipSuspendedSiblings = false;
      workInProgressRootIsPrerendering = checkIfRootIsPrerendering(root2, lanes);
      workInProgressRootDidAttachPingListener = false;
      workInProgressSuspendedRetryLanes = workInProgressDeferredLane = workInProgressRootPingedLanes = workInProgressRootInterleavedUpdatedLanes = workInProgressRootSkippedLanes = workInProgressRootExitStatus = 0;
      workInProgressRootRecoverableErrors = workInProgressRootConcurrentErrors = null;
      workInProgressRootDidIncludeRecursiveRenderUpdate = false;
      entangledRenderLanes = getEntangledLanes(root2, lanes);
      finishQueueingConcurrentUpdates();
      return timeoutHandle;
    }
    function handleThrow(root2, thrownValue) {
      currentlyRenderingFiber = null;
      ReactSharedInternals.H = ContextOnlyDispatcher;
      thrownValue === SuspenseException || thrownValue === SuspenseActionException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 3) : thrownValue === SuspenseyCommitException ? (thrownValue = getSuspendedThenable(), workInProgressSuspendedReason = 4) : workInProgressSuspendedReason = thrownValue === SelectiveHydrationException ? 8 : null !== thrownValue && "object" === typeof thrownValue && "function" === typeof thrownValue.then ? 6 : 1;
      workInProgressThrownValue = thrownValue;
      null === workInProgress && (workInProgressRootExitStatus = 1, logUncaughtError(
        root2,
        createCapturedValueAtFiber(thrownValue, root2.current)
      ));
    }
    function shouldRemainOnPreviousScreen() {
      var handler = suspenseHandlerStackCursor.current;
      return null === handler ? true : (workInProgressRootRenderLanes & 4194048) === workInProgressRootRenderLanes ? null === shellBoundary ? true : false : (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes || 0 !== (workInProgressRootRenderLanes & 536870912) ? handler === shellBoundary : false;
    }
    function pushDispatcher() {
      var prevDispatcher = ReactSharedInternals.H;
      ReactSharedInternals.H = ContextOnlyDispatcher;
      return null === prevDispatcher ? ContextOnlyDispatcher : prevDispatcher;
    }
    function pushAsyncDispatcher() {
      var prevAsyncDispatcher = ReactSharedInternals.A;
      ReactSharedInternals.A = DefaultAsyncDispatcher;
      return prevAsyncDispatcher;
    }
    function renderDidSuspendDelayIfPossible() {
      workInProgressRootExitStatus = 4;
      workInProgressRootDidSkipSuspendedSiblings || (workInProgressRootRenderLanes & 4194048) !== workInProgressRootRenderLanes && null !== suspenseHandlerStackCursor.current || (workInProgressRootIsPrerendering = true);
      0 === (workInProgressRootSkippedLanes & 134217727) && 0 === (workInProgressRootInterleavedUpdatedLanes & 134217727) || null === workInProgressRoot || markRootSuspended(
        workInProgressRoot,
        workInProgressRootRenderLanes,
        workInProgressDeferredLane,
        false
      );
    }
    function renderRootSync(root2, lanes, shouldYieldForPrerendering) {
      var prevExecutionContext = executionContext;
      executionContext |= 2;
      var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
      if (workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes)
        workInProgressTransitions = null, prepareFreshStack(root2, lanes);
      lanes = false;
      var exitStatus = workInProgressRootExitStatus;
      a: do
        try {
          if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
            var unitOfWork = workInProgress, thrownValue = workInProgressThrownValue;
            switch (workInProgressSuspendedReason) {
              case 8:
                resetWorkInProgressStack();
                exitStatus = 6;
                break a;
              case 3:
              case 2:
              case 9:
              case 6:
                null === suspenseHandlerStackCursor.current && (lanes = true);
                var reason = workInProgressSuspendedReason;
                workInProgressSuspendedReason = 0;
                workInProgressThrownValue = null;
                throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason);
                if (shouldYieldForPrerendering && workInProgressRootIsPrerendering) {
                  exitStatus = 0;
                  break a;
                }
                break;
              default:
                reason = workInProgressSuspendedReason, workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, reason);
            }
          }
          workLoopSync();
          exitStatus = workInProgressRootExitStatus;
          break;
        } catch (thrownValue$184) {
          handleThrow(root2, thrownValue$184);
        }
      while (1);
      lanes && root2.shellSuspendCounter++;
      lastContextDependency = currentlyRenderingFiber$1 = null;
      executionContext = prevExecutionContext;
      ReactSharedInternals.H = prevDispatcher;
      ReactSharedInternals.A = prevAsyncDispatcher;
      null === workInProgress && (workInProgressRoot = null, workInProgressRootRenderLanes = 0, finishQueueingConcurrentUpdates());
      return exitStatus;
    }
    function workLoopSync() {
      for (; null !== workInProgress; ) performUnitOfWork(workInProgress);
    }
    function renderRootConcurrent(root2, lanes) {
      var prevExecutionContext = executionContext;
      executionContext |= 2;
      var prevDispatcher = pushDispatcher(), prevAsyncDispatcher = pushAsyncDispatcher();
      workInProgressRoot !== root2 || workInProgressRootRenderLanes !== lanes ? (workInProgressTransitions = null, workInProgressRootRenderTargetTime = now() + 500, prepareFreshStack(root2, lanes)) : workInProgressRootIsPrerendering = checkIfRootIsPrerendering(
        root2,
        lanes
      );
      a: do
        try {
          if (0 !== workInProgressSuspendedReason && null !== workInProgress) {
            lanes = workInProgress;
            var thrownValue = workInProgressThrownValue;
            b: switch (workInProgressSuspendedReason) {
              case 1:
                workInProgressSuspendedReason = 0;
                workInProgressThrownValue = null;
                throwAndUnwindWorkLoop(root2, lanes, thrownValue, 1);
                break;
              case 2:
              case 9:
                if (isThenableResolved(thrownValue)) {
                  workInProgressSuspendedReason = 0;
                  workInProgressThrownValue = null;
                  replaySuspendedUnitOfWork(lanes);
                  break;
                }
                lanes = function() {
                  2 !== workInProgressSuspendedReason && 9 !== workInProgressSuspendedReason || workInProgressRoot !== root2 || (workInProgressSuspendedReason = 7);
                  ensureRootIsScheduled(root2);
                };
                thrownValue.then(lanes, lanes);
                break a;
              case 3:
                workInProgressSuspendedReason = 7;
                break a;
              case 4:
                workInProgressSuspendedReason = 5;
                break a;
              case 7:
                isThenableResolved(thrownValue) ? (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, replaySuspendedUnitOfWork(lanes)) : (workInProgressSuspendedReason = 0, workInProgressThrownValue = null, throwAndUnwindWorkLoop(root2, lanes, thrownValue, 7));
                break;
              case 5:
                var resource = null;
                switch (workInProgress.tag) {
                  case 26:
                    resource = workInProgress.memoizedState;
                  case 5:
                  case 27:
                    var hostFiber = workInProgress;
                    if (resource ? preloadResource(resource) : hostFiber.stateNode.complete) {
                      workInProgressSuspendedReason = 0;
                      workInProgressThrownValue = null;
                      var sibling = hostFiber.sibling;
                      if (null !== sibling) workInProgress = sibling;
                      else {
                        var returnFiber = hostFiber.return;
                        null !== returnFiber ? (workInProgress = returnFiber, completeUnitOfWork(returnFiber)) : workInProgress = null;
                      }
                      break b;
                    }
                }
                workInProgressSuspendedReason = 0;
                workInProgressThrownValue = null;
                throwAndUnwindWorkLoop(root2, lanes, thrownValue, 5);
                break;
              case 6:
                workInProgressSuspendedReason = 0;
                workInProgressThrownValue = null;
                throwAndUnwindWorkLoop(root2, lanes, thrownValue, 6);
                break;
              case 8:
                resetWorkInProgressStack();
                workInProgressRootExitStatus = 6;
                break a;
              default:
                throw Error(formatProdErrorMessage(462));
            }
          }
          workLoopConcurrentByScheduler();
          break;
        } catch (thrownValue$186) {
          handleThrow(root2, thrownValue$186);
        }
      while (1);
      lastContextDependency = currentlyRenderingFiber$1 = null;
      ReactSharedInternals.H = prevDispatcher;
      ReactSharedInternals.A = prevAsyncDispatcher;
      executionContext = prevExecutionContext;
      if (null !== workInProgress) return 0;
      workInProgressRoot = null;
      workInProgressRootRenderLanes = 0;
      finishQueueingConcurrentUpdates();
      return workInProgressRootExitStatus;
    }
    function workLoopConcurrentByScheduler() {
      for (; null !== workInProgress && !shouldYield(); )
        performUnitOfWork(workInProgress);
    }
    function performUnitOfWork(unitOfWork) {
      var next = beginWork(unitOfWork.alternate, unitOfWork, entangledRenderLanes);
      unitOfWork.memoizedProps = unitOfWork.pendingProps;
      null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
    }
    function replaySuspendedUnitOfWork(unitOfWork) {
      var next = unitOfWork;
      var current = next.alternate;
      switch (next.tag) {
        case 15:
        case 0:
          next = replayFunctionComponent(
            current,
            next,
            next.pendingProps,
            next.type,
            void 0,
            workInProgressRootRenderLanes
          );
          break;
        case 11:
          next = replayFunctionComponent(
            current,
            next,
            next.pendingProps,
            next.type.render,
            next.ref,
            workInProgressRootRenderLanes
          );
          break;
        case 5:
          resetHooksOnUnwind(next);
          var fiber = next;
          fiber === hydrationParentFiber && (isHydrating ? (popToNextHostParent(fiber), 5 === fiber.tag && null != fiber.stateNode && (nextHydratableInstance = fiber.stateNode)) : (popToNextHostParent(fiber), isHydrating = true));
        default:
          unwindInterruptedWork(current, next), next = workInProgress = resetWorkInProgress(next, entangledRenderLanes), next = beginWork(current, next, entangledRenderLanes);
      }
      unitOfWork.memoizedProps = unitOfWork.pendingProps;
      null === next ? completeUnitOfWork(unitOfWork) : workInProgress = next;
    }
    function throwAndUnwindWorkLoop(root2, unitOfWork, thrownValue, suspendedReason) {
      lastContextDependency = currentlyRenderingFiber$1 = null;
      resetHooksOnUnwind(unitOfWork);
      thenableState$1 = null;
      thenableIndexCounter$1 = 0;
      var returnFiber = unitOfWork.return;
      try {
        if (throwException(
          root2,
          returnFiber,
          unitOfWork,
          thrownValue,
          workInProgressRootRenderLanes
        )) {
          workInProgressRootExitStatus = 1;
          logUncaughtError(
            root2,
            createCapturedValueAtFiber(thrownValue, root2.current)
          );
          workInProgress = null;
          return;
        }
      } catch (error) {
        if (null !== returnFiber) throw workInProgress = returnFiber, error;
        workInProgressRootExitStatus = 1;
        logUncaughtError(
          root2,
          createCapturedValueAtFiber(thrownValue, root2.current)
        );
        workInProgress = null;
        return;
      }
      if (unitOfWork.flags & 32768) {
        if (isHydrating || 1 === suspendedReason) root2 = true;
        else if (workInProgressRootIsPrerendering || 0 !== (workInProgressRootRenderLanes & 536870912))
          root2 = false;
        else if (workInProgressRootDidSkipSuspendedSiblings = root2 = true, 2 === suspendedReason || 9 === suspendedReason || 3 === suspendedReason || 6 === suspendedReason)
          suspendedReason = suspenseHandlerStackCursor.current, null !== suspendedReason && 13 === suspendedReason.tag && (suspendedReason.flags |= 16384);
        unwindUnitOfWork(unitOfWork, root2);
      } else completeUnitOfWork(unitOfWork);
    }
    function completeUnitOfWork(unitOfWork) {
      var completedWork = unitOfWork;
      do {
        if (0 !== (completedWork.flags & 32768)) {
          unwindUnitOfWork(
            completedWork,
            workInProgressRootDidSkipSuspendedSiblings
          );
          return;
        }
        unitOfWork = completedWork.return;
        var next = completeWork(
          completedWork.alternate,
          completedWork,
          entangledRenderLanes
        );
        if (null !== next) {
          workInProgress = next;
          return;
        }
        completedWork = completedWork.sibling;
        if (null !== completedWork) {
          workInProgress = completedWork;
          return;
        }
        workInProgress = completedWork = unitOfWork;
      } while (null !== completedWork);
      0 === workInProgressRootExitStatus && (workInProgressRootExitStatus = 5);
    }
    function unwindUnitOfWork(unitOfWork, skipSiblings) {
      do {
        var next = unwindWork(unitOfWork.alternate, unitOfWork);
        if (null !== next) {
          next.flags &= 32767;
          workInProgress = next;
          return;
        }
        next = unitOfWork.return;
        null !== next && (next.flags |= 32768, next.subtreeFlags = 0, next.deletions = null);
        if (!skipSiblings && (unitOfWork = unitOfWork.sibling, null !== unitOfWork)) {
          workInProgress = unitOfWork;
          return;
        }
        workInProgress = unitOfWork = next;
      } while (null !== unitOfWork);
      workInProgressRootExitStatus = 6;
      workInProgress = null;
    }
    function completeRoot(root2, finishedWork, lanes, recoverableErrors, transitions, didIncludeRenderPhaseUpdate, spawnedLane, updatedLanes, suspendedRetryLanes, didSkipSuspendedSiblings, exitStatus, suspendedState) {
      root2.cancelPendingCommit = null;
      do
        flushPendingEffects();
      while (0 !== pendingEffectsStatus);
      if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(327));
      if (null !== finishedWork) {
        if (finishedWork === root2.current) throw Error(formatProdErrorMessage(177));
        root2 === workInProgressRoot && (workInProgress = workInProgressRoot = null, workInProgressRootRenderLanes = 0);
        pendingFinishedWork = finishedWork;
        pendingEffectsRoot = root2;
        pendingEffectsLanes = lanes;
        pendingPassiveTransitions = transitions;
        pendingRecoverableErrors = recoverableErrors;
        commitRoot(
          root2,
          finishedWork,
          lanes,
          spawnedLane,
          updatedLanes,
          suspendedRetryLanes,
          suspendedState
        );
      }
    }
    function commitRoot(root2, finishedWork, lanes, spawnedLane, updatedLanes, suspendedRetryLanes, suspendedState) {
      var remainingLanes = finishedWork.lanes | finishedWork.childLanes;
      pendingEffectsRemainingLanes = remainingLanes;
      remainingLanes |= concurrentlyUpdatedLanes;
      markRootFinished(
        root2,
        lanes,
        remainingLanes,
        spawnedLane,
        updatedLanes,
        suspendedRetryLanes
      );
      pendingViewTransitionEvents = null;
      (lanes & 335544064) === lanes ? (pendingTransitionTypes = claimQueuedTransitionTypes(root2), spawnedLane = 10262) : (pendingTransitionTypes = null, spawnedLane = 10256);
      0 !== (finishedWork.subtreeFlags & spawnedLane) || 0 !== (finishedWork.flags & spawnedLane) ? (root2.callbackNode = null, root2.callbackPriority = 0, scheduleCallback$1(NormalPriority$1, function() {
        flushPassiveEffects();
        return null;
      })) : (root2.callbackNode = null, root2.callbackPriority = 0);
      shouldStartViewTransition = false;
      spawnedLane = 0 !== (finishedWork.flags & 13878);
      if (0 !== (finishedWork.subtreeFlags & 13878) || spawnedLane) {
        spawnedLane = ReactSharedInternals.T;
        ReactSharedInternals.T = null;
        updatedLanes = ReactDOMSharedInternals.p;
        ReactDOMSharedInternals.p = 2;
        suspendedRetryLanes = executionContext;
        executionContext |= 4;
        try {
          commitBeforeMutationEffects(root2, finishedWork, lanes);
        } finally {
          executionContext = suspendedRetryLanes, ReactDOMSharedInternals.p = updatedLanes, ReactSharedInternals.T = spawnedLane;
        }
      }
      pendingEffectsStatus = 1;
      shouldStartViewTransition ? pendingViewTransition = startViewTransition(
        suspendedState,
        root2.containerInfo,
        pendingTransitionTypes,
        flushMutationEffects,
        flushLayoutEffects,
        flushAfterMutationEffects,
        flushSpawnedWork,
        flushPassiveEffects,
        reportViewTransitionError,
        null,
        null
      ) : (flushMutationEffects(), flushLayoutEffects(), flushSpawnedWork());
    }
    function reportViewTransitionError(error) {
      if (0 !== pendingEffectsStatus) {
        var onRecoverableError = pendingEffectsRoot.onRecoverableError;
        onRecoverableError(error, { componentStack: null });
      }
    }
    function flushAfterMutationEffects() {
      3 === pendingEffectsStatus && (pendingEffectsStatus = 0, commitAfterMutationEffectsOnFiber(pendingFinishedWork, pendingEffectsRoot), pendingEffectsStatus = 4);
    }
    function flushMutationEffects() {
      if (1 === pendingEffectsStatus) {
        pendingEffectsStatus = 0;
        var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, rootMutationHasEffect = 0 !== (finishedWork.flags & 13878);
        if (0 !== (finishedWork.subtreeFlags & 13878) || rootMutationHasEffect) {
          rootMutationHasEffect = ReactSharedInternals.T;
          ReactSharedInternals.T = null;
          var previousPriority = ReactDOMSharedInternals.p;
          ReactDOMSharedInternals.p = 2;
          var prevExecutionContext = executionContext;
          executionContext |= 4;
          try {
            inUpdateViewTransition = rootViewTransitionAffected = false;
            commitMutationEffectsOnFiber(finishedWork, root2, lanes);
            lanes = selectionInformation;
            var curFocusedElem = getActiveElementDeep(root2.containerInfo), priorFocusedElem = lanes.focusedElem, priorSelectionRange = lanes.selectionRange;
            if (curFocusedElem !== priorFocusedElem && priorFocusedElem && priorFocusedElem.ownerDocument && containsNode(
              priorFocusedElem.ownerDocument.documentElement,
              priorFocusedElem
            )) {
              if (null !== priorSelectionRange && hasSelectionCapabilities(priorFocusedElem)) {
                var start = priorSelectionRange.start, end = priorSelectionRange.end;
                void 0 === end && (end = start);
                if ("selectionStart" in priorFocusedElem)
                  priorFocusedElem.selectionStart = start, priorFocusedElem.selectionEnd = Math.min(
                    end,
                    priorFocusedElem.value.length
                  );
                else {
                  var doc = priorFocusedElem.ownerDocument || document, win = doc && doc.defaultView || window;
                  if (win.getSelection) {
                    var selection = win.getSelection(), length = priorFocusedElem.textContent.length, start$jscomp$0 = Math.min(priorSelectionRange.start, length), end$jscomp$0 = void 0 === priorSelectionRange.end ? start$jscomp$0 : Math.min(priorSelectionRange.end, length);
                    !selection.extend && start$jscomp$0 > end$jscomp$0 && (curFocusedElem = end$jscomp$0, end$jscomp$0 = start$jscomp$0, start$jscomp$0 = curFocusedElem);
                    var startMarker = getNodeForCharacterOffset(
                      priorFocusedElem,
                      start$jscomp$0
                    ), endMarker = getNodeForCharacterOffset(
                      priorFocusedElem,
                      end$jscomp$0
                    );
                    if (startMarker && endMarker && (1 !== selection.rangeCount || selection.anchorNode !== startMarker.node || selection.anchorOffset !== startMarker.offset || selection.focusNode !== endMarker.node || selection.focusOffset !== endMarker.offset)) {
                      var range = doc.createRange();
                      range.setStart(startMarker.node, startMarker.offset);
                      selection.removeAllRanges();
                      start$jscomp$0 > end$jscomp$0 ? (selection.addRange(range), selection.extend(endMarker.node, endMarker.offset)) : (range.setEnd(endMarker.node, endMarker.offset), selection.addRange(range));
                    }
                  }
                }
              }
              doc = [];
              for (selection = priorFocusedElem; selection = selection.parentNode; )
                1 === selection.nodeType && doc.push({
                  element: selection,
                  left: selection.scrollLeft,
                  top: selection.scrollTop
                });
              "function" === typeof priorFocusedElem.focus && priorFocusedElem.focus();
              for (priorFocusedElem = 0; priorFocusedElem < doc.length; priorFocusedElem++) {
                var info = doc[priorFocusedElem];
                info.element.scrollLeft = info.left;
                info.element.scrollTop = info.top;
              }
            }
            _enabled = !!eventsEnabled;
            selectionInformation = eventsEnabled = null;
          } finally {
            executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootMutationHasEffect;
          }
        }
        root2.current = finishedWork;
        pendingEffectsStatus = 2;
      }
    }
    function flushLayoutEffects() {
      if (2 === pendingEffectsStatus) {
        pendingEffectsStatus = 0;
        var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, rootHasLayoutEffect = 0 !== (finishedWork.flags & 8772);
        if (0 !== (finishedWork.subtreeFlags & 8772) || rootHasLayoutEffect) {
          rootHasLayoutEffect = ReactSharedInternals.T;
          ReactSharedInternals.T = null;
          var previousPriority = ReactDOMSharedInternals.p;
          ReactDOMSharedInternals.p = 2;
          var prevExecutionContext = executionContext;
          executionContext |= 4;
          try {
            commitLayoutEffectOnFiber(root2, finishedWork.alternate, finishedWork);
          } finally {
            executionContext = prevExecutionContext, ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = rootHasLayoutEffect;
          }
        }
        pendingEffectsStatus = 3;
      }
    }
    function flushSpawnedWork() {
      if (4 === pendingEffectsStatus || 3 === pendingEffectsStatus) {
        pendingEffectsStatus = 0;
        var committedViewTransition = pendingViewTransition;
        pendingViewTransition = null;
        requestPaint();
        var root2 = pendingEffectsRoot, finishedWork = pendingFinishedWork, lanes = pendingEffectsLanes, recoverableErrors = pendingRecoverableErrors, passiveSubtreeMask = (lanes & 335544064) === lanes ? 10262 : 10256;
        0 !== (finishedWork.subtreeFlags & passiveSubtreeMask) || 0 !== (finishedWork.flags & passiveSubtreeMask) ? pendingEffectsStatus = 5 : (pendingEffectsStatus = 0, pendingFinishedWork = pendingEffectsRoot = null, releaseRootPooledCache(root2, root2.pendingLanes));
        passiveSubtreeMask = root2.pendingLanes;
        0 === passiveSubtreeMask && (legacyErrorBoundariesThatAlreadyFailed = null);
        lanesToEventPriority(lanes);
        finishedWork = finishedWork.stateNode;
        if (injectedHook && "function" === typeof injectedHook.onCommitFiberRoot)
          try {
            injectedHook.onCommitFiberRoot(
              rendererID,
              finishedWork,
              void 0,
              128 === (finishedWork.current.flags & 128)
            );
          } catch (err) {
          }
        if (null !== recoverableErrors) {
          finishedWork = ReactSharedInternals.T;
          passiveSubtreeMask = ReactDOMSharedInternals.p;
          ReactDOMSharedInternals.p = 2;
          ReactSharedInternals.T = null;
          try {
            for (var onRecoverableError = root2.onRecoverableError, i = 0; i < recoverableErrors.length; i++) {
              var recoverableError = recoverableErrors[i];
              onRecoverableError(recoverableError.value, {
                componentStack: recoverableError.stack
              });
            }
          } finally {
            ReactSharedInternals.T = finishedWork, ReactDOMSharedInternals.p = passiveSubtreeMask;
          }
        }
        recoverableErrors = pendingViewTransitionEvents;
        onRecoverableError = pendingTransitionTypes;
        pendingTransitionTypes = null;
        if (null !== recoverableErrors && (pendingViewTransitionEvents = null, null === onRecoverableError && (onRecoverableError = []), null !== committedViewTransition))
          for (recoverableError = 0; recoverableError < recoverableErrors.length; recoverableError++)
            finishedWork = (0, recoverableErrors[recoverableError])(
              onRecoverableError
            ), void 0 !== finishedWork && committedViewTransition.finished.finally(finishedWork);
        0 !== (pendingEffectsLanes & 3) && flushPendingEffects();
        ensureRootIsScheduled(root2);
        passiveSubtreeMask = root2.pendingLanes;
        0 !== (lanes & 261930) && 0 !== (passiveSubtreeMask & 42) ? root2 === rootWithNestedUpdates ? nestedUpdateCount++ : (nestedUpdateCount = 0, rootWithNestedUpdates = root2) : (nestedUpdateCount = 0, rootWithNestedUpdates = null);
        flushSyncWorkAcrossRoots_impl(0, false);
      }
    }
    function releaseRootPooledCache(root2, remainingLanes) {
      0 === (root2.pooledCacheLanes &= remainingLanes) && (remainingLanes = root2.pooledCache, null != remainingLanes && (root2.pooledCache = null, releaseCache(remainingLanes)));
    }
    function flushPendingEffects() {
      null !== pendingViewTransition && (pendingViewTransition.skipTransition(), pendingViewTransition = null);
      flushMutationEffects();
      flushLayoutEffects();
      flushSpawnedWork();
      return flushPassiveEffects();
    }
    function flushPassiveEffects() {
      if (5 !== pendingEffectsStatus) return false;
      var root2 = pendingEffectsRoot, remainingLanes = pendingEffectsRemainingLanes;
      pendingEffectsRemainingLanes = 0;
      var renderPriority = lanesToEventPriority(pendingEffectsLanes), prevTransition = ReactSharedInternals.T, previousPriority = ReactDOMSharedInternals.p;
      try {
        ReactDOMSharedInternals.p = 32 > renderPriority ? 32 : renderPriority;
        ReactSharedInternals.T = null;
        renderPriority = pendingPassiveTransitions;
        pendingPassiveTransitions = null;
        var root$jscomp$0 = pendingEffectsRoot, lanes = pendingEffectsLanes;
        pendingEffectsStatus = 0;
        pendingFinishedWork = pendingEffectsRoot = null;
        pendingEffectsLanes = 0;
        if (0 !== (executionContext & 6)) throw Error(formatProdErrorMessage(331));
        var prevExecutionContext = executionContext;
        executionContext |= 4;
        commitPassiveUnmountOnFiber(root$jscomp$0.current);
        commitPassiveMountOnFiber(
          root$jscomp$0,
          root$jscomp$0.current,
          lanes,
          renderPriority
        );
        executionContext = prevExecutionContext;
        flushSyncWorkAcrossRoots_impl(0, false);
        if (injectedHook && "function" === typeof injectedHook.onPostCommitFiberRoot)
          try {
            injectedHook.onPostCommitFiberRoot(rendererID, root$jscomp$0);
          } catch (err) {
          }
        return true;
      } finally {
        ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition, releaseRootPooledCache(root2, remainingLanes);
      }
    }
    function captureCommitPhaseErrorOnRoot(rootFiber, sourceFiber, error) {
      sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
      sourceFiber = createRootErrorUpdate(rootFiber.stateNode, sourceFiber, 2);
      rootFiber = enqueueUpdate(rootFiber, sourceFiber, 2);
      null !== rootFiber && (markRootUpdated$1(rootFiber, 2), ensureRootIsScheduled(rootFiber));
    }
    function captureCommitPhaseError(sourceFiber, nearestMountedAncestor, error) {
      if (3 === sourceFiber.tag)
        captureCommitPhaseErrorOnRoot(sourceFiber, sourceFiber, error);
      else
        for (; null !== nearestMountedAncestor; ) {
          if (3 === nearestMountedAncestor.tag) {
            captureCommitPhaseErrorOnRoot(
              nearestMountedAncestor,
              sourceFiber,
              error
            );
            break;
          } else if (1 === nearestMountedAncestor.tag) {
            var instance = nearestMountedAncestor.stateNode;
            if ("function" === typeof nearestMountedAncestor.type.getDerivedStateFromError || "function" === typeof instance.componentDidCatch && (null === legacyErrorBoundariesThatAlreadyFailed || !legacyErrorBoundariesThatAlreadyFailed.has(instance))) {
              sourceFiber = createCapturedValueAtFiber(error, sourceFiber);
              error = createClassErrorUpdate(2);
              instance = enqueueUpdate(nearestMountedAncestor, error, 2);
              null !== instance && (initializeClassErrorUpdate(
                error,
                instance,
                nearestMountedAncestor,
                sourceFiber
              ), markRootUpdated$1(instance, 2), ensureRootIsScheduled(instance));
              break;
            }
          }
          nearestMountedAncestor = nearestMountedAncestor.return;
        }
    }
    function attachPingListener(root2, wakeable, lanes) {
      var pingCache = root2.pingCache;
      if (null === pingCache) {
        pingCache = root2.pingCache = new PossiblyWeakMap();
        var threadIDs = /* @__PURE__ */ new Set();
        pingCache.set(wakeable, threadIDs);
      } else
        threadIDs = pingCache.get(wakeable), void 0 === threadIDs && (threadIDs = /* @__PURE__ */ new Set(), pingCache.set(wakeable, threadIDs));
      threadIDs.has(lanes) || (workInProgressRootDidAttachPingListener = true, threadIDs.add(lanes), root2 = pingSuspendedRoot.bind(null, root2, wakeable, lanes), wakeable.then(root2, root2));
    }
    function pingSuspendedRoot(root2, wakeable, pingedLanes) {
      var pingCache = root2.pingCache;
      null !== pingCache && pingCache.delete(wakeable);
      root2.pingedLanes |= root2.suspendedLanes & pingedLanes;
      root2.warmLanes &= ~pingedLanes;
      workInProgressRoot === root2 && (workInProgressRootRenderLanes & pingedLanes) === pingedLanes && (4 === workInProgressRootExitStatus || 3 === workInProgressRootExitStatus && (workInProgressRootRenderLanes & 62914560) === workInProgressRootRenderLanes && 300 > now() - globalMostRecentFallbackTime ? 0 === (executionContext & 2) ? prepareFreshStack(root2, 0) : workInProgressRootPingedLanes |= pingedLanes : workInProgressRootPingedLanes |= pingedLanes, workInProgressSuspendedRetryLanes === workInProgressRootRenderLanes && (workInProgressSuspendedRetryLanes = 0));
      ensureRootIsScheduled(root2);
    }
    function retryTimedOutBoundary(boundaryFiber, retryLane) {
      0 === retryLane && (retryLane = claimNextRetryLane());
      boundaryFiber = enqueueConcurrentRenderForLane(boundaryFiber, retryLane);
      null !== boundaryFiber && (markRootUpdated$1(boundaryFiber, retryLane), ensureRootIsScheduled(boundaryFiber));
    }
    function retryDehydratedSuspenseBoundary(boundaryFiber) {
      var suspenseState = boundaryFiber.memoizedState, retryLane = 0;
      null !== suspenseState && (retryLane = suspenseState.retryLane);
      retryTimedOutBoundary(boundaryFiber, retryLane);
    }
    function resolveRetryWakeable(boundaryFiber, wakeable) {
      var retryLane = 0;
      switch (boundaryFiber.tag) {
        case 31:
        case 13:
          var retryCache = boundaryFiber.stateNode;
          var suspenseState = boundaryFiber.memoizedState;
          null !== suspenseState && (retryLane = suspenseState.retryLane);
          break;
        case 19:
          retryCache = boundaryFiber.stateNode;
          break;
        case 22:
          retryCache = boundaryFiber.stateNode._retryCache;
          break;
        default:
          throw Error(formatProdErrorMessage(314));
      }
      null !== retryCache && retryCache.delete(wakeable);
      retryTimedOutBoundary(boundaryFiber, retryLane);
    }
    function scheduleCallback$1(priorityLevel, callback) {
      return scheduleCallback$3(priorityLevel, callback);
    }
    var firstScheduledRoot = null;
    var lastScheduledRoot = null;
    var didScheduleMicrotask = false;
    var mightHavePendingSyncWork = false;
    var isFlushingWork = false;
    var currentEventTransitionLane = 0;
    function ensureRootIsScheduled(root2) {
      root2 !== lastScheduledRoot && null === root2.next && (null === lastScheduledRoot ? firstScheduledRoot = lastScheduledRoot = root2 : lastScheduledRoot = lastScheduledRoot.next = root2);
      mightHavePendingSyncWork = true;
      didScheduleMicrotask || (didScheduleMicrotask = true, scheduleImmediateRootScheduleTask());
    }
    function flushSyncWorkAcrossRoots_impl(syncTransitionLanes, onlyLegacy) {
      if (!isFlushingWork && mightHavePendingSyncWork) {
        isFlushingWork = true;
        do {
          var didPerformSomeWork = false;
          for (var root$190 = firstScheduledRoot; null !== root$190; ) {
            if (!onlyLegacy)
              if (0 !== syncTransitionLanes) {
                var pendingLanes = root$190.pendingLanes;
                if (0 === pendingLanes) var JSCompiler_inline_result = 0;
                else {
                  var suspendedLanes = root$190.suspendedLanes, pingedLanes = root$190.pingedLanes;
                  JSCompiler_inline_result = (1 << 31 - clz32(42 | syncTransitionLanes) + 1) - 1;
                  JSCompiler_inline_result &= pendingLanes & ~(suspendedLanes & ~pingedLanes);
                  JSCompiler_inline_result = JSCompiler_inline_result & 201326741 ? JSCompiler_inline_result & 201326741 | 1 : JSCompiler_inline_result ? JSCompiler_inline_result | 2 : 0;
                }
                0 !== JSCompiler_inline_result && (didPerformSomeWork = true, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
              } else
                JSCompiler_inline_result = workInProgressRootRenderLanes, JSCompiler_inline_result = getNextLanes(
                  root$190,
                  root$190 === workInProgressRoot ? JSCompiler_inline_result : 0,
                  null !== root$190.cancelPendingCommit || -1 !== root$190.timeoutHandle
                ), 0 === (JSCompiler_inline_result & 3) || checkIfRootIsPrerendering(root$190, JSCompiler_inline_result) || (didPerformSomeWork = true, performSyncWorkOnRoot(root$190, JSCompiler_inline_result));
            root$190 = root$190.next;
          }
        } while (didPerformSomeWork);
        isFlushingWork = false;
      }
    }
    function processRootScheduleInImmediateTask() {
      processRootScheduleInMicrotask();
    }
    function processRootScheduleInMicrotask() {
      mightHavePendingSyncWork = didScheduleMicrotask = false;
      var syncTransitionLanes = 0;
      0 !== currentEventTransitionLane && shouldAttemptEagerTransition() && (syncTransitionLanes = currentEventTransitionLane);
      for (var currentTime = now(), prev2 = null, root2 = firstScheduledRoot; null !== root2; ) {
        var next = root2.next, nextLanes = scheduleTaskForRootDuringMicrotask(root2, currentTime);
        if (0 === nextLanes)
          root2.next = null, null === prev2 ? firstScheduledRoot = next : prev2.next = next, null === next && (lastScheduledRoot = prev2);
        else if (prev2 = root2, 0 !== syncTransitionLanes || 0 !== (nextLanes & 3))
          mightHavePendingSyncWork = true;
        root2 = next;
      }
      0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus || flushSyncWorkAcrossRoots_impl(syncTransitionLanes, false);
      0 !== currentEventTransitionLane && (currentEventTransitionLane = 0);
    }
    function scheduleTaskForRootDuringMicrotask(root2, currentTime) {
      for (var suspendedLanes = root2.suspendedLanes, pingedLanes = root2.pingedLanes, expirationTimes = root2.expirationTimes, lanes = root2.pendingLanes & -62914561; 0 < lanes; ) {
        var index$5 = 31 - clz32(lanes), lane = 1 << index$5, expirationTime = expirationTimes[index$5];
        if (-1 === expirationTime) {
          if (0 === (lane & suspendedLanes) || 0 !== (lane & pingedLanes))
            expirationTimes[index$5] = computeExpirationTime(lane, currentTime);
        } else expirationTime <= currentTime && (root2.expiredLanes |= lane);
        lanes &= ~lane;
      }
      currentTime = workInProgressRoot;
      suspendedLanes = workInProgressRootRenderLanes;
      suspendedLanes = getNextLanes(
        root2,
        root2 === currentTime ? suspendedLanes : 0,
        null !== root2.cancelPendingCommit || -1 !== root2.timeoutHandle
      );
      pingedLanes = root2.callbackNode;
      if (0 === suspendedLanes || root2 === currentTime && (2 === workInProgressSuspendedReason || 9 === workInProgressSuspendedReason) || null !== root2.cancelPendingCommit)
        return null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes), root2.callbackNode = null, root2.callbackPriority = 0;
      if (0 === (suspendedLanes & 3) || checkIfRootIsPrerendering(root2, suspendedLanes)) {
        currentTime = suspendedLanes & -suspendedLanes;
        if (currentTime === root2.callbackPriority) return currentTime;
        null !== pingedLanes && cancelCallback$1(pingedLanes);
        switch (lanesToEventPriority(suspendedLanes)) {
          case 2:
          case 8:
            suspendedLanes = UserBlockingPriority;
            break;
          case 32:
            suspendedLanes = NormalPriority$1;
            break;
          case 268435456:
            suspendedLanes = IdlePriority;
            break;
          default:
            suspendedLanes = NormalPriority$1;
        }
        pingedLanes = performWorkOnRootViaSchedulerTask.bind(null, root2);
        suspendedLanes = scheduleCallback$3(suspendedLanes, pingedLanes);
        root2.callbackPriority = currentTime;
        root2.callbackNode = suspendedLanes;
        return currentTime;
      }
      null !== pingedLanes && null !== pingedLanes && cancelCallback$1(pingedLanes);
      root2.callbackPriority = 2;
      root2.callbackNode = null;
      return 2;
    }
    function performWorkOnRootViaSchedulerTask(root2, didTimeout) {
      if (0 !== pendingEffectsStatus && 5 !== pendingEffectsStatus)
        return root2.callbackNode = null, root2.callbackPriority = 0, null;
      var originalCallbackNode = root2.callbackNode;
      if (flushPendingEffects() && root2.callbackNode !== originalCallbackNode)
        return null;
      var workInProgressRootRenderLanes$jscomp$0 = workInProgressRootRenderLanes;
      workInProgressRootRenderLanes$jscomp$0 = getNextLanes(
        root2,
        root2 === workInProgressRoot ? workInProgressRootRenderLanes$jscomp$0 : 0,
        null !== root2.cancelPendingCommit || -1 !== root2.timeoutHandle
      );
      if (0 === workInProgressRootRenderLanes$jscomp$0) return null;
      performWorkOnRoot(root2, workInProgressRootRenderLanes$jscomp$0, didTimeout);
      scheduleTaskForRootDuringMicrotask(root2, now());
      return null != root2.callbackNode && root2.callbackNode === originalCallbackNode ? performWorkOnRootViaSchedulerTask.bind(null, root2) : null;
    }
    function performSyncWorkOnRoot(root2, lanes) {
      if (flushPendingEffects()) return null;
      performWorkOnRoot(root2, lanes, true);
    }
    function scheduleImmediateRootScheduleTask() {
      scheduleMicrotask(function() {
        0 !== (executionContext & 6) ? scheduleCallback$3(
          ImmediatePriority,
          processRootScheduleInImmediateTask
        ) : processRootScheduleInMicrotask();
      });
    }
    function requestTransitionLane() {
      if (0 === currentEventTransitionLane) {
        var actionScopeLane = currentEntangledLane;
        0 === actionScopeLane && (actionScopeLane = nextTransitionUpdateLane, nextTransitionUpdateLane <<= 1, 0 === (nextTransitionUpdateLane & 261888) && (nextTransitionUpdateLane = 256));
        currentEventTransitionLane = actionScopeLane;
      }
      return currentEventTransitionLane;
    }
    function coerceFormActionProp(actionProp) {
      return null == actionProp || "symbol" === typeof actionProp || "boolean" === typeof actionProp ? null : "function" === typeof actionProp ? actionProp : sanitizeURL(actionProp);
    }
    function extractEvents$1(dispatchQueue, domEventName, maybeTargetInst, nativeEvent, nativeEventTarget) {
      if ("submit" === domEventName && maybeTargetInst && maybeTargetInst.stateNode === nativeEventTarget) {
        var action = coerceFormActionProp(
          (nativeEventTarget[internalPropsKey] || null).action
        ), submitter = nativeEvent.submitter;
        submitter && (domEventName = (domEventName = submitter[internalPropsKey] || null) ? coerceFormActionProp(domEventName.formAction) : submitter.getAttribute("formAction"), null !== domEventName && (action = domEventName, submitter = null));
        var event = new SyntheticEvent(
          "action",
          "action",
          null,
          nativeEvent,
          nativeEventTarget
        );
        dispatchQueue.push({
          event,
          listeners: [
            {
              instance: null,
              listener: function() {
                if (nativeEvent.defaultPrevented) {
                  if (0 !== currentEventTransitionLane) {
                    var formData = new FormData(nativeEventTarget, submitter);
                    startHostTransition(
                      maybeTargetInst,
                      {
                        pending: true,
                        data: formData,
                        method: nativeEventTarget.method,
                        action
                      },
                      null,
                      formData
                    );
                  }
                } else
                  "function" === typeof action && (event.preventDefault(), formData = new FormData(nativeEventTarget, submitter), startHostTransition(
                    maybeTargetInst,
                    {
                      pending: true,
                      data: formData,
                      method: nativeEventTarget.method,
                      action
                    },
                    action,
                    formData
                  ));
              },
              currentTarget: nativeEventTarget
            }
          ]
        });
      }
    }
    for (i$jscomp$inline_1667 = 0; i$jscomp$inline_1667 < simpleEventPluginEvents.length; i$jscomp$inline_1667++) {
      eventName$jscomp$inline_1668 = simpleEventPluginEvents[i$jscomp$inline_1667], domEventName$jscomp$inline_1669 = eventName$jscomp$inline_1668.toLowerCase(), capitalizedEvent$jscomp$inline_1670 = eventName$jscomp$inline_1668[0].toUpperCase() + eventName$jscomp$inline_1668.slice(1);
      registerSimpleEvent(
        domEventName$jscomp$inline_1669,
        "on" + capitalizedEvent$jscomp$inline_1670
      );
    }
    var eventName$jscomp$inline_1668;
    var domEventName$jscomp$inline_1669;
    var capitalizedEvent$jscomp$inline_1670;
    var i$jscomp$inline_1667;
    registerSimpleEvent(ANIMATION_END, "onAnimationEnd");
    registerSimpleEvent(ANIMATION_ITERATION, "onAnimationIteration");
    registerSimpleEvent(ANIMATION_START, "onAnimationStart");
    registerSimpleEvent("dblclick", "onDoubleClick");
    registerSimpleEvent("focusin", "onFocus");
    registerSimpleEvent("focusout", "onBlur");
    registerSimpleEvent(TRANSITION_RUN, "onTransitionRun");
    registerSimpleEvent(TRANSITION_START, "onTransitionStart");
    registerSimpleEvent(TRANSITION_CANCEL, "onTransitionCancel");
    registerSimpleEvent(TRANSITION_END, "onTransitionEnd");
    registerDirectEvent("onMouseEnter", ["mouseout", "mouseover"]);
    registerDirectEvent("onMouseLeave", ["mouseout", "mouseover"]);
    registerDirectEvent("onPointerEnter", ["pointerout", "pointerover"]);
    registerDirectEvent("onPointerLeave", ["pointerout", "pointerover"]);
    registerTwoPhaseEvent(
      "onChange",
      "change click focusin focusout input keydown keyup selectionchange".split(" ")
    );
    registerTwoPhaseEvent(
      "onSelect",
      "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
        " "
      )
    );
    registerTwoPhaseEvent("onBeforeInput", [
      "compositionend",
      "keypress",
      "textInput",
      "paste"
    ]);
    registerTwoPhaseEvent(
      "onCompositionEnd",
      "compositionend focusout keydown keypress keyup mousedown".split(" ")
    );
    registerTwoPhaseEvent(
      "onCompositionStart",
      "compositionstart focusout keydown keypress keyup mousedown".split(" ")
    );
    registerTwoPhaseEvent(
      "onCompositionUpdate",
      "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
    );
    var mediaEventTypes = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
      " "
    );
    var nonDelegatedEvents = new Set(
      "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(mediaEventTypes)
    );
    function processDispatchQueue(dispatchQueue, eventSystemFlags) {
      eventSystemFlags = 0 !== (eventSystemFlags & 4);
      for (var i = 0; i < dispatchQueue.length; i++) {
        var _dispatchQueue$i = dispatchQueue[i], event = _dispatchQueue$i.event;
        _dispatchQueue$i = _dispatchQueue$i.listeners;
        a: {
          var previousInstance = void 0;
          if (eventSystemFlags)
            for (var i$jscomp$0 = _dispatchQueue$i.length - 1; 0 <= i$jscomp$0; i$jscomp$0--) {
              var _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0], instance = _dispatchListeners$i.instance, currentTarget = _dispatchListeners$i.currentTarget;
              _dispatchListeners$i = _dispatchListeners$i.listener;
              if (instance !== previousInstance && event.isPropagationStopped())
                break a;
              previousInstance = _dispatchListeners$i;
              event.currentTarget = currentTarget;
              try {
                previousInstance(event);
              } catch (error) {
                reportGlobalError(error);
              }
              event.currentTarget = null;
              previousInstance = instance;
            }
          else
            for (i$jscomp$0 = 0; i$jscomp$0 < _dispatchQueue$i.length; i$jscomp$0++) {
              _dispatchListeners$i = _dispatchQueue$i[i$jscomp$0];
              instance = _dispatchListeners$i.instance;
              currentTarget = _dispatchListeners$i.currentTarget;
              _dispatchListeners$i = _dispatchListeners$i.listener;
              if (instance !== previousInstance && event.isPropagationStopped())
                break a;
              previousInstance = _dispatchListeners$i;
              event.currentTarget = currentTarget;
              try {
                previousInstance(event);
              } catch (error) {
                reportGlobalError(error);
              }
              event.currentTarget = null;
              previousInstance = instance;
            }
        }
      }
    }
    function listenToNonDelegatedEvent(domEventName, targetElement) {
      var JSCompiler_inline_result = targetElement[internalEventHandlersKey];
      void 0 === JSCompiler_inline_result && (JSCompiler_inline_result = targetElement[internalEventHandlersKey] = /* @__PURE__ */ new Set());
      var listenerSetKey = domEventName + "__bubble";
      JSCompiler_inline_result.has(listenerSetKey) || (addTrappedEventListener(targetElement, domEventName, 2, false), JSCompiler_inline_result.add(listenerSetKey));
    }
    function listenToNativeEvent(domEventName, isCapturePhaseListener, target) {
      var eventSystemFlags = 0;
      isCapturePhaseListener && (eventSystemFlags |= 4);
      addTrappedEventListener(
        target,
        domEventName,
        eventSystemFlags,
        isCapturePhaseListener
      );
    }
    var listeningMarker = "_reactListening" + Math.random().toString(36).slice(2);
    function listenToAllSupportedEvents(rootContainerElement) {
      if (!rootContainerElement[listeningMarker]) {
        rootContainerElement[listeningMarker] = true;
        allNativeEvents.forEach(function(domEventName) {
          "selectionchange" !== domEventName && (nonDelegatedEvents.has(domEventName) || listenToNativeEvent(domEventName, false, rootContainerElement), listenToNativeEvent(domEventName, true, rootContainerElement));
        });
        var ownerDocument = 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
        null === ownerDocument || ownerDocument[listeningMarker] || (ownerDocument[listeningMarker] = true, listenToNativeEvent("selectionchange", false, ownerDocument));
      }
    }
    function addTrappedEventListener(targetContainer, domEventName, eventSystemFlags, isCapturePhaseListener) {
      switch (getEventPriority(domEventName)) {
        case 2:
          var listenerWrapper = dispatchDiscreteEvent;
          break;
        case 8:
          listenerWrapper = dispatchContinuousEvent;
          break;
        default:
          listenerWrapper = dispatchEvent;
      }
      eventSystemFlags = listenerWrapper.bind(
        null,
        domEventName,
        eventSystemFlags,
        targetContainer
      );
      listenerWrapper = void 0;
      !passiveBrowserEventsSupported || "touchstart" !== domEventName && "touchmove" !== domEventName && "wheel" !== domEventName || (listenerWrapper = true);
      isCapturePhaseListener ? void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
        capture: true,
        passive: listenerWrapper
      }) : targetContainer.addEventListener(domEventName, eventSystemFlags, true) : void 0 !== listenerWrapper ? targetContainer.addEventListener(domEventName, eventSystemFlags, {
        passive: listenerWrapper
      }) : targetContainer.addEventListener(domEventName, eventSystemFlags, false);
    }
    function dispatchEventForPluginEventSystem(domEventName, eventSystemFlags, nativeEvent, targetInst$jscomp$0, targetContainer) {
      var ancestorInst = targetInst$jscomp$0;
      if (0 === (eventSystemFlags & 1) && 0 === (eventSystemFlags & 2) && null !== targetInst$jscomp$0)
        a: for (; ; ) {
          if (null === targetInst$jscomp$0) return;
          var nodeTag = targetInst$jscomp$0.tag;
          if (3 === nodeTag || 4 === nodeTag) {
            var container = targetInst$jscomp$0.stateNode.containerInfo;
            if (container === targetContainer) break;
            if (4 === nodeTag)
              for (nodeTag = targetInst$jscomp$0.return; null !== nodeTag; ) {
                var grandTag = nodeTag.tag;
                if ((3 === grandTag || 4 === grandTag) && nodeTag.stateNode.containerInfo === targetContainer)
                  return;
                nodeTag = nodeTag.return;
              }
            for (; null !== container; ) {
              nodeTag = getClosestInstanceFromNode(container);
              if (null === nodeTag) return;
              grandTag = nodeTag.tag;
              if (5 === grandTag || 6 === grandTag || 26 === grandTag || 27 === grandTag) {
                targetInst$jscomp$0 = ancestorInst = nodeTag;
                continue a;
              }
              container = container.parentNode;
            }
          }
          targetInst$jscomp$0 = targetInst$jscomp$0.return;
        }
      batchedUpdates$1(function() {
        var targetInst = ancestorInst, nativeEventTarget = getEventTarget(nativeEvent), dispatchQueue = [];
        a: {
          var reactName = topLevelEventsToReactNames.get(domEventName);
          if (void 0 !== reactName) {
            var SyntheticEventCtor = SyntheticEvent, reactEventType = domEventName;
            switch (domEventName) {
              case "keypress":
                if (0 === getEventCharCode(nativeEvent)) break a;
              case "keydown":
              case "keyup":
                SyntheticEventCtor = SyntheticKeyboardEvent;
                break;
              case "focusin":
                reactEventType = "focus";
                SyntheticEventCtor = SyntheticFocusEvent;
                break;
              case "focusout":
                reactEventType = "blur";
                SyntheticEventCtor = SyntheticFocusEvent;
                break;
              case "beforeblur":
              case "afterblur":
                SyntheticEventCtor = SyntheticFocusEvent;
                break;
              case "click":
                if (2 === nativeEvent.button) break a;
              case "auxclick":
              case "dblclick":
              case "mousedown":
              case "mousemove":
              case "mouseup":
              case "mouseout":
              case "mouseover":
              case "contextmenu":
                SyntheticEventCtor = SyntheticMouseEvent;
                break;
              case "drag":
              case "dragend":
              case "dragenter":
              case "dragexit":
              case "dragleave":
              case "dragover":
              case "dragstart":
              case "drop":
                SyntheticEventCtor = SyntheticDragEvent;
                break;
              case "touchcancel":
              case "touchend":
              case "touchmove":
              case "touchstart":
                SyntheticEventCtor = SyntheticTouchEvent;
                break;
              case ANIMATION_END:
              case ANIMATION_ITERATION:
              case ANIMATION_START:
                SyntheticEventCtor = SyntheticAnimationEvent;
                break;
              case TRANSITION_END:
                SyntheticEventCtor = SyntheticTransitionEvent;
                break;
              case "scroll":
              case "scrollend":
                SyntheticEventCtor = SyntheticUIEvent;
                break;
              case "wheel":
                SyntheticEventCtor = SyntheticWheelEvent;
                break;
              case "copy":
              case "cut":
              case "paste":
                SyntheticEventCtor = SyntheticClipboardEvent;
                break;
              case "gotpointercapture":
              case "lostpointercapture":
              case "pointercancel":
              case "pointerdown":
              case "pointermove":
              case "pointerout":
              case "pointerover":
              case "pointerup":
                SyntheticEventCtor = SyntheticPointerEvent;
                break;
              case "submit":
                SyntheticEventCtor = SyntheticSubmitEvent;
                break;
              case "toggle":
              case "beforetoggle":
                SyntheticEventCtor = SyntheticToggleEvent;
            }
            var inCapturePhase = 0 !== (eventSystemFlags & 4), accumulateTargetOnly = !inCapturePhase && ("scroll" === domEventName || "scrollend" === domEventName), reactEventName = inCapturePhase ? null !== reactName ? reactName + "Capture" : null : reactName;
            inCapturePhase = [];
            for (var instance = targetInst, lastHostComponent; null !== instance; ) {
              var _instance = instance;
              lastHostComponent = _instance.stateNode;
              _instance = _instance.tag;
              5 !== _instance && 26 !== _instance && 27 !== _instance || null === lastHostComponent || null === reactEventName || (_instance = getListener(instance, reactEventName), null != _instance && inCapturePhase.push(
                createDispatchListener(instance, _instance, lastHostComponent)
              ));
              if (accumulateTargetOnly) break;
              instance = instance.return;
            }
            0 < inCapturePhase.length && (reactName = new SyntheticEventCtor(
              reactName,
              reactEventType,
              null,
              nativeEvent,
              nativeEventTarget
            ), dispatchQueue.push({ event: reactName, listeners: inCapturePhase }));
          }
        }
        if (0 === (eventSystemFlags & 7)) {
          a: {
            SyntheticEventCtor = "mouseover" === domEventName || "pointerover" === domEventName;
            reactName = "mouseout" === domEventName || "pointerout" === domEventName;
            if (SyntheticEventCtor && nativeEvent !== currentReplayingEvent && (reactEventType = nativeEvent.relatedTarget || nativeEvent.fromElement) && (getClosestInstanceFromNode(reactEventType) || reactEventType[internalContainerInstanceKey]))
              break a;
            if (reactName || SyntheticEventCtor) {
              reactEventType = nativeEventTarget.window === nativeEventTarget ? nativeEventTarget : (SyntheticEventCtor = nativeEventTarget.ownerDocument) ? SyntheticEventCtor.defaultView || SyntheticEventCtor.parentWindow : window;
              if (reactName) {
                if (SyntheticEventCtor = nativeEvent.relatedTarget || nativeEvent.toElement, reactName = targetInst, SyntheticEventCtor = SyntheticEventCtor ? getClosestInstanceFromNode(SyntheticEventCtor) : null, null !== SyntheticEventCtor && (accumulateTargetOnly = getNearestMountedFiber(SyntheticEventCtor), inCapturePhase = SyntheticEventCtor.tag, SyntheticEventCtor !== accumulateTargetOnly || 5 !== inCapturePhase && 27 !== inCapturePhase && 6 !== inCapturePhase))
                  SyntheticEventCtor = null;
              } else reactName = null, SyntheticEventCtor = targetInst;
              if (reactName !== SyntheticEventCtor) {
                inCapturePhase = SyntheticMouseEvent;
                _instance = "onMouseLeave";
                reactEventName = "onMouseEnter";
                instance = "mouse";
                if ("pointerout" === domEventName || "pointerover" === domEventName)
                  inCapturePhase = SyntheticPointerEvent, _instance = "onPointerLeave", reactEventName = "onPointerEnter", instance = "pointer";
                accumulateTargetOnly = null == reactName ? reactEventType : getNodeFromInstance(reactName);
                lastHostComponent = null == SyntheticEventCtor ? reactEventType : getNodeFromInstance(SyntheticEventCtor);
                reactEventType = new inCapturePhase(
                  _instance,
                  instance + "leave",
                  reactName,
                  nativeEvent,
                  nativeEventTarget
                );
                reactEventType.target = accumulateTargetOnly;
                reactEventType.relatedTarget = lastHostComponent;
                _instance = null;
                getClosestInstanceFromNode(nativeEventTarget) === targetInst && (inCapturePhase = new inCapturePhase(
                  reactEventName,
                  instance + "enter",
                  SyntheticEventCtor,
                  nativeEvent,
                  nativeEventTarget
                ), inCapturePhase.target = lastHostComponent, inCapturePhase.relatedTarget = accumulateTargetOnly, _instance = inCapturePhase);
                accumulateTargetOnly = _instance;
                inCapturePhase = reactName && SyntheticEventCtor ? getLowestCommonAncestor(
                  reactName,
                  SyntheticEventCtor,
                  getParent
                ) : null;
                null !== reactName && accumulateEnterLeaveListenersForEvent(
                  dispatchQueue,
                  reactEventType,
                  reactName,
                  inCapturePhase,
                  false
                );
                null !== SyntheticEventCtor && null !== accumulateTargetOnly && accumulateEnterLeaveListenersForEvent(
                  dispatchQueue,
                  accumulateTargetOnly,
                  SyntheticEventCtor,
                  inCapturePhase,
                  true
                );
              }
            }
          }
          a: {
            reactName = targetInst ? getNodeFromInstance(targetInst) : window;
            SyntheticEventCtor = reactName.nodeName && reactName.nodeName.toLowerCase();
            if ("select" === SyntheticEventCtor || "input" === SyntheticEventCtor && "file" === reactName.type)
              var getTargetInstFunc = getTargetInstForChangeEvent;
            else if (isTextInputElement(reactName))
              if (isInputEventSupported)
                getTargetInstFunc = getTargetInstForInputOrChangeEvent;
              else {
                getTargetInstFunc = getTargetInstForInputEventPolyfill;
                var handleEventFunc = handleEventsForInputEventPolyfill;
              }
            else
              SyntheticEventCtor = reactName.nodeName, !SyntheticEventCtor || "input" !== SyntheticEventCtor.toLowerCase() || "checkbox" !== reactName.type && "radio" !== reactName.type ? targetInst && isCustomElement(targetInst.elementType) && (getTargetInstFunc = getTargetInstForChangeEvent) : getTargetInstFunc = getTargetInstForClickEvent;
            if (getTargetInstFunc && (getTargetInstFunc = getTargetInstFunc(domEventName, targetInst))) {
              createAndAccumulateChangeEvent(
                dispatchQueue,
                getTargetInstFunc,
                nativeEvent,
                nativeEventTarget
              );
              break a;
            }
            handleEventFunc && handleEventFunc(domEventName, reactName, targetInst);
          }
          handleEventFunc = targetInst ? getNodeFromInstance(targetInst) : window;
          switch (domEventName) {
            case "focusin":
              if (isTextInputElement(handleEventFunc) || "true" === handleEventFunc.contentEditable)
                activeElement = handleEventFunc, activeElementInst = targetInst, lastSelection = null;
              break;
            case "focusout":
              lastSelection = activeElementInst = activeElement = null;
              break;
            case "mousedown":
              mouseDown = true;
              break;
            case "contextmenu":
            case "mouseup":
            case "dragend":
              mouseDown = false;
              constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
              break;
            case "selectionchange":
              if (skipSelectionChangeEvent) break;
            case "keydown":
            case "keyup":
              constructSelectEvent(dispatchQueue, nativeEvent, nativeEventTarget);
          }
          var fallbackData;
          if (canUseCompositionEvent)
            b: {
              switch (domEventName) {
                case "compositionstart":
                  var eventType = "onCompositionStart";
                  break b;
                case "compositionend":
                  eventType = "onCompositionEnd";
                  break b;
                case "compositionupdate":
                  eventType = "onCompositionUpdate";
                  break b;
              }
              eventType = void 0;
            }
          else
            isComposing ? isFallbackCompositionEnd(domEventName, nativeEvent) && (eventType = "onCompositionEnd") : "keydown" === domEventName && 229 === nativeEvent.keyCode && (eventType = "onCompositionStart");
          eventType && (useFallbackCompositionData && "ko" !== nativeEvent.locale && (isComposing || "onCompositionStart" !== eventType ? "onCompositionEnd" === eventType && isComposing && (fallbackData = getData()) : (root = nativeEventTarget, startText = "value" in root ? root.value : root.textContent, isComposing = true)), handleEventFunc = accumulateTwoPhaseListeners(targetInst, eventType), 0 < handleEventFunc.length && (eventType = new SyntheticCompositionEvent(
            eventType,
            domEventName,
            null,
            nativeEvent,
            nativeEventTarget
          ), dispatchQueue.push({ event: eventType, listeners: handleEventFunc }), fallbackData ? eventType.data = fallbackData : (fallbackData = getDataFromCustomEvent(nativeEvent), null !== fallbackData && (eventType.data = fallbackData))));
          if (fallbackData = canUseTextInputEvent ? getNativeBeforeInputChars(domEventName, nativeEvent) : getFallbackBeforeInputChars(domEventName, nativeEvent))
            eventType = accumulateTwoPhaseListeners(targetInst, "onBeforeInput"), 0 < eventType.length && (handleEventFunc = new SyntheticCompositionEvent(
              "onBeforeInput",
              "beforeinput",
              null,
              nativeEvent,
              nativeEventTarget
            ), dispatchQueue.push({
              event: handleEventFunc,
              listeners: eventType
            }), handleEventFunc.data = fallbackData);
          extractEvents$1(
            dispatchQueue,
            domEventName,
            targetInst,
            nativeEvent,
            nativeEventTarget
          );
        }
        processDispatchQueue(dispatchQueue, eventSystemFlags);
      });
    }
    function createDispatchListener(instance, listener, currentTarget) {
      return {
        instance,
        listener,
        currentTarget
      };
    }
    function accumulateTwoPhaseListeners(targetFiber, reactName) {
      for (var captureName = reactName + "Capture", listeners = []; null !== targetFiber; ) {
        var _instance2 = targetFiber, stateNode = _instance2.stateNode;
        _instance2 = _instance2.tag;
        5 !== _instance2 && 26 !== _instance2 && 27 !== _instance2 || null === stateNode || (_instance2 = getListener(targetFiber, captureName), null != _instance2 && listeners.unshift(
          createDispatchListener(targetFiber, _instance2, stateNode)
        ), _instance2 = getListener(targetFiber, reactName), null != _instance2 && listeners.push(
          createDispatchListener(targetFiber, _instance2, stateNode)
        ));
        if (3 === targetFiber.tag) return listeners;
        targetFiber = targetFiber.return;
      }
      return [];
    }
    function getParent(inst) {
      if (null === inst) return null;
      do
        inst = inst.return;
      while (inst && 5 !== inst.tag && 27 !== inst.tag);
      return inst ? inst : null;
    }
    function accumulateEnterLeaveListenersForEvent(dispatchQueue, event, target, common, inCapturePhase) {
      for (var registrationName = event._reactName, listeners = []; null !== target && target !== common; ) {
        var _instance3 = target, alternate = _instance3.alternate, stateNode = _instance3.stateNode;
        _instance3 = _instance3.tag;
        if (null !== alternate && alternate === common) break;
        5 !== _instance3 && 26 !== _instance3 && 27 !== _instance3 || null === stateNode || (alternate = stateNode, inCapturePhase ? (stateNode = getListener(target, registrationName), null != stateNode && listeners.unshift(
          createDispatchListener(target, stateNode, alternate)
        )) : inCapturePhase || (stateNode = getListener(target, registrationName), null != stateNode && listeners.push(
          createDispatchListener(target, stateNode, alternate)
        )));
        target = target.return;
      }
      0 !== listeners.length && dispatchQueue.push({ event, listeners });
    }
    var NORMALIZE_NEWLINES_REGEX = /\r\n?/g;
    var NORMALIZE_NULL_AND_REPLACEMENT_REGEX = /\u0000|\uFFFD/g;
    function normalizeMarkupForTextOrAttribute(markup) {
      return ("string" === typeof markup ? markup : "" + markup).replace(NORMALIZE_NEWLINES_REGEX, "\n").replace(NORMALIZE_NULL_AND_REPLACEMENT_REGEX, "");
    }
    function checkForUnmatchedText(serverText, clientText) {
      clientText = normalizeMarkupForTextOrAttribute(clientText);
      return normalizeMarkupForTextOrAttribute(serverText) === clientText ? true : false;
    }
    function setProp(domElement, tag, key, value, props, prevValue) {
      switch (key) {
        case "children":
          if ("string" === typeof value)
            "body" === tag || "textarea" === tag && "" === value || setTextContent(domElement, value);
          else if ("number" === typeof value || "bigint" === typeof value)
            "body" !== tag && setTextContent(domElement, "" + value);
          else return;
          break;
        case "className":
          setValueForKnownAttribute(domElement, "class", value);
          break;
        case "tabIndex":
          setValueForKnownAttribute(domElement, "tabindex", value);
          break;
        case "dir":
        case "role":
        case "viewBox":
        case "width":
        case "height":
          setValueForKnownAttribute(domElement, key, value);
          break;
        case "style":
          setValueForStyles(domElement, value, prevValue);
          return;
        case "data":
          if ("object" !== tag) {
            setValueForKnownAttribute(domElement, "data", value);
            break;
          }
        case "src":
        case "href":
          if ("" === value && ("a" !== tag || "href" !== key)) {
            domElement.removeAttribute(key);
            break;
          }
          if (null == value || "function" === typeof value || "symbol" === typeof value || "boolean" === typeof value) {
            domElement.removeAttribute(key);
            break;
          }
          value = sanitizeURL(value);
          domElement.setAttribute(key, value);
          break;
        case "action":
        case "formAction":
          if ("function" === typeof value) {
            domElement.setAttribute(
              key,
              "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
            );
            break;
          } else
            "function" === typeof prevValue && ("formAction" === key ? ("input" !== tag && setProp(domElement, tag, "name", props.name, props, null), setProp(
              domElement,
              tag,
              "formEncType",
              props.formEncType,
              props,
              null
            ), setProp(
              domElement,
              tag,
              "formMethod",
              props.formMethod,
              props,
              null
            ), setProp(
              domElement,
              tag,
              "formTarget",
              props.formTarget,
              props,
              null
            )) : (setProp(domElement, tag, "encType", props.encType, props, null), setProp(domElement, tag, "method", props.method, props, null), setProp(domElement, tag, "target", props.target, props, null)));
          if (null == value || "symbol" === typeof value || "boolean" === typeof value) {
            domElement.removeAttribute(key);
            break;
          }
          value = sanitizeURL(value);
          domElement.setAttribute(key, value);
          break;
        case "onClick":
          null != value && (domElement.onclick = noop$1);
          return;
        case "onScroll":
          null != value && listenToNonDelegatedEvent("scroll", domElement);
          return;
        case "onScrollEnd":
          null != value && listenToNonDelegatedEvent("scrollend", domElement);
          return;
        case "dangerouslySetInnerHTML":
          if (null != value) {
            if ("object" !== typeof value || !("__html" in value))
              throw Error(formatProdErrorMessage(61));
            key = value.__html;
            if (null != key) {
              if (null != props.children) throw Error(formatProdErrorMessage(60));
              (null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
            }
          }
          break;
        case "multiple":
          domElement.multiple = value && "function" !== typeof value && "symbol" !== typeof value;
          break;
        case "muted":
          domElement.muted = value && "function" !== typeof value && "symbol" !== typeof value;
          break;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "defaultValue":
        case "defaultChecked":
        case "innerHTML":
        case "ref":
          break;
        case "autoFocus":
          break;
        case "xlinkHref":
          if (null == value || "function" === typeof value || "boolean" === typeof value || "symbol" === typeof value) {
            domElement.removeAttribute("xlink:href");
            break;
          }
          key = sanitizeURL(value);
          domElement.setAttributeNS(
            "http://www.w3.org/1999/xlink",
            "xlink:href",
            key
          );
          break;
        case "contentEditable":
        case "spellCheck":
        case "draggable":
        case "value":
        case "autoReverse":
        case "externalResourcesRequired":
        case "focusable":
        case "preserveAlpha":
          null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
          break;
        case "inert":
        case "allowFullScreen":
        case "async":
        case "autoPlay":
        case "controls":
        case "credentialless":
        case "default":
        case "defer":
        case "disabled":
        case "disablePictureInPicture":
        case "disableRemotePlayback":
        case "formNoValidate":
        case "hidden":
        case "loop":
        case "noModule":
        case "noValidate":
        case "open":
        case "playsInline":
        case "readOnly":
        case "required":
        case "reversed":
        case "scoped":
        case "seamless":
        case "itemScope":
          value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, "") : domElement.removeAttribute(key);
          break;
        case "capture":
        case "download":
          true === value ? domElement.setAttribute(key, "") : false !== value && null != value && "function" !== typeof value && "symbol" !== typeof value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
          break;
        case "cols":
        case "rows":
        case "size":
        case "span":
          null != value && "function" !== typeof value && "symbol" !== typeof value && !isNaN(value) && 1 <= value ? domElement.setAttribute(key, value) : domElement.removeAttribute(key);
          break;
        case "rowSpan":
        case "start":
          null == value || "function" === typeof value || "symbol" === typeof value || isNaN(value) ? domElement.removeAttribute(key) : domElement.setAttribute(key, value);
          break;
        case "popover":
          listenToNonDelegatedEvent("beforetoggle", domElement);
          listenToNonDelegatedEvent("toggle", domElement);
          setValueForAttribute(domElement, "popover", value);
          break;
        case "xlinkActuate":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:actuate",
            value
          );
          break;
        case "xlinkArcrole":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:arcrole",
            value
          );
          break;
        case "xlinkRole":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:role",
            value
          );
          break;
        case "xlinkShow":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:show",
            value
          );
          break;
        case "xlinkTitle":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:title",
            value
          );
          break;
        case "xlinkType":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/1999/xlink",
            "xlink:type",
            value
          );
          break;
        case "xmlBase":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/XML/1998/namespace",
            "xml:base",
            value
          );
          break;
        case "xmlLang":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/XML/1998/namespace",
            "xml:lang",
            value
          );
          break;
        case "xmlSpace":
          setValueForNamespacedAttribute(
            domElement,
            "http://www.w3.org/XML/1998/namespace",
            "xml:space",
            value
          );
          break;
        case "is":
          setValueForAttribute(domElement, "is", value);
          break;
        case "innerText":
        case "textContent":
          return;
        default:
          if (!(2 < key.length) || "o" !== key[0] && "O" !== key[0] || "n" !== key[1] && "N" !== key[1])
            key = aliases.get(key) || key, setValueForAttribute(domElement, key, value);
          else return;
      }
      viewTransitionMutationContext = true;
    }
    function setPropOnCustomElement(domElement, tag, key, value, props, prevValue) {
      switch (key) {
        case "style":
          setValueForStyles(domElement, value, prevValue);
          return;
        case "dangerouslySetInnerHTML":
          if (null != value) {
            if ("object" !== typeof value || !("__html" in value))
              throw Error(formatProdErrorMessage(61));
            key = value.__html;
            if (null != key) {
              if (null != props.children) throw Error(formatProdErrorMessage(60));
              (null != prevValue ? prevValue.__html : void 0) !== key && (domElement.innerHTML = key);
            }
          }
          break;
        case "children":
          if ("string" === typeof value) setTextContent(domElement, value);
          else if ("number" === typeof value || "bigint" === typeof value)
            setTextContent(domElement, "" + value);
          else return;
          break;
        case "onScroll":
          null != value && listenToNonDelegatedEvent("scroll", domElement);
          return;
        case "onScrollEnd":
          null != value && listenToNonDelegatedEvent("scrollend", domElement);
          return;
        case "onClick":
          null != value && (domElement.onclick = noop$1);
          return;
        case "suppressContentEditableWarning":
        case "suppressHydrationWarning":
        case "innerHTML":
        case "ref":
          return;
        case "innerText":
        case "textContent":
          return;
        default:
          if (!registrationNameDependencies.hasOwnProperty(key))
            a: {
              if ("o" === key[0] && "n" === key[1] && (props = key.endsWith("Capture"), prevValue = key.slice(2, props ? key.length - 7 : void 0), tag = domElement[internalPropsKey] || null, tag = null != tag ? tag[key] : null, "function" === typeof tag && domElement.removeEventListener(prevValue, tag, props), "function" === typeof value)) {
                "function" !== typeof tag && null !== tag && (key in domElement ? domElement[key] = null : domElement.hasAttribute(key) && domElement.removeAttribute(key));
                domElement.addEventListener(prevValue, value, props);
                break a;
              }
              viewTransitionMutationContext = true;
              key in domElement ? domElement[key] = value : true === value ? domElement.setAttribute(key, "") : setValueForAttribute(domElement, key, value);
            }
          return;
      }
      viewTransitionMutationContext = true;
    }
    function setInitialProperties(domElement, tag, props) {
      switch (tag) {
        case "div":
        case "span":
        case "svg":
        case "path":
        case "a":
        case "g":
        case "p":
        case "li":
          break;
        case "img":
          listenToNonDelegatedEvent("error", domElement);
          listenToNonDelegatedEvent("load", domElement);
          var hasSrc = false, hasSrcSet = false, propKey;
          for (propKey in props)
            if (props.hasOwnProperty(propKey)) {
              var propValue = props[propKey];
              if (null != propValue)
                switch (propKey) {
                  case "src":
                    hasSrc = true;
                    break;
                  case "srcSet":
                    hasSrcSet = true;
                    break;
                  case "children":
                  case "dangerouslySetInnerHTML":
                    throw Error(formatProdErrorMessage(137, tag));
                  default:
                    setProp(domElement, tag, propKey, propValue, props, null);
                }
            }
          hasSrcSet && setProp(domElement, tag, "srcSet", props.srcSet, props, null);
          hasSrc && setProp(domElement, tag, "src", props.src, props, null);
          return;
        case "input":
          listenToNonDelegatedEvent("invalid", domElement);
          var defaultValue = propKey = propValue = hasSrcSet = null, checked = null, defaultChecked = null;
          for (hasSrc in props)
            if (props.hasOwnProperty(hasSrc)) {
              var propValue$204 = props[hasSrc];
              if (null != propValue$204)
                switch (hasSrc) {
                  case "name":
                    hasSrcSet = propValue$204;
                    break;
                  case "type":
                    propValue = propValue$204;
                    break;
                  case "checked":
                    checked = propValue$204;
                    break;
                  case "defaultChecked":
                    defaultChecked = propValue$204;
                    break;
                  case "value":
                    propKey = propValue$204;
                    break;
                  case "defaultValue":
                    defaultValue = propValue$204;
                    break;
                  case "children":
                  case "dangerouslySetInnerHTML":
                    if (null != propValue$204)
                      throw Error(formatProdErrorMessage(137, tag));
                    break;
                  default:
                    setProp(domElement, tag, hasSrc, propValue$204, props, null);
                }
            }
          initInput(
            domElement,
            propKey,
            defaultValue,
            checked,
            defaultChecked,
            propValue,
            hasSrcSet,
            false
          );
          return;
        case "select":
          listenToNonDelegatedEvent("invalid", domElement);
          hasSrc = propValue = propKey = null;
          for (hasSrcSet in props)
            if (props.hasOwnProperty(hasSrcSet) && (defaultValue = props[hasSrcSet], null != defaultValue))
              switch (hasSrcSet) {
                case "value":
                  propKey = defaultValue;
                  break;
                case "defaultValue":
                  propValue = defaultValue;
                  break;
                case "multiple":
                  hasSrc = defaultValue;
                default:
                  setProp(domElement, tag, hasSrcSet, defaultValue, props, null);
              }
          tag = propKey;
          props = propValue;
          domElement.multiple = !!hasSrc;
          null != tag ? updateOptions(domElement, !!hasSrc, tag, false) : null != props && updateOptions(domElement, !!hasSrc, props, true);
          return;
        case "textarea":
          listenToNonDelegatedEvent("invalid", domElement);
          propKey = hasSrcSet = hasSrc = null;
          for (propValue in props)
            if (props.hasOwnProperty(propValue) && (defaultValue = props[propValue], null != defaultValue))
              switch (propValue) {
                case "value":
                  hasSrc = defaultValue;
                  break;
                case "defaultValue":
                  hasSrcSet = defaultValue;
                  break;
                case "children":
                  propKey = defaultValue;
                  break;
                case "dangerouslySetInnerHTML":
                  if (null != defaultValue) throw Error(formatProdErrorMessage(91));
                  break;
                default:
                  setProp(domElement, tag, propValue, defaultValue, props, null);
              }
          initTextarea(domElement, hasSrc, hasSrcSet, propKey);
          return;
        case "option":
          for (checked in props)
            if (props.hasOwnProperty(checked) && (hasSrc = props[checked], null != hasSrc))
              switch (checked) {
                case "selected":
                  domElement.selected = hasSrc && "function" !== typeof hasSrc && "symbol" !== typeof hasSrc;
                  break;
                default:
                  setProp(domElement, tag, checked, hasSrc, props, null);
              }
          return;
        case "dialog":
          listenToNonDelegatedEvent("beforetoggle", domElement);
          listenToNonDelegatedEvent("toggle", domElement);
          listenToNonDelegatedEvent("cancel", domElement);
          listenToNonDelegatedEvent("close", domElement);
          break;
        case "iframe":
        case "object":
          listenToNonDelegatedEvent("load", domElement);
          break;
        case "video":
        case "audio":
          for (hasSrc = 0; hasSrc < mediaEventTypes.length; hasSrc++)
            listenToNonDelegatedEvent(mediaEventTypes[hasSrc], domElement);
          break;
        case "image":
          listenToNonDelegatedEvent("error", domElement);
          listenToNonDelegatedEvent("load", domElement);
          break;
        case "details":
          listenToNonDelegatedEvent("toggle", domElement);
          break;
        case "embed":
        case "source":
        case "link":
          listenToNonDelegatedEvent("error", domElement), listenToNonDelegatedEvent("load", domElement);
        case "area":
        case "base":
        case "br":
        case "col":
        case "hr":
        case "keygen":
        case "meta":
        case "param":
        case "track":
        case "wbr":
        case "menuitem":
          for (defaultChecked in props)
            if (props.hasOwnProperty(defaultChecked) && (hasSrc = props[defaultChecked], null != hasSrc))
              switch (defaultChecked) {
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(formatProdErrorMessage(137, tag));
                default:
                  setProp(domElement, tag, defaultChecked, hasSrc, props, null);
              }
          return;
        default:
          if (isCustomElement(tag)) {
            for (propValue$204 in props)
              props.hasOwnProperty(propValue$204) && (hasSrc = props[propValue$204], void 0 !== hasSrc && setPropOnCustomElement(
                domElement,
                tag,
                propValue$204,
                hasSrc,
                props,
                void 0
              ));
            return;
          }
      }
      for (defaultValue in props)
        props.hasOwnProperty(defaultValue) && (hasSrc = props[defaultValue], null != hasSrc && setProp(domElement, tag, defaultValue, hasSrc, props, null));
    }
    var emptyProps = {};
    function updateProperties(domElement, tag, lastProps, nextProps) {
      switch (tag) {
        case "div":
        case "span":
        case "svg":
        case "path":
        case "a":
        case "g":
        case "p":
        case "li":
          break;
        case "input":
          var name = null, type = null, value = null, defaultValue = null, lastDefaultValue = null, checked = null, defaultChecked = null;
          for (propKey in lastProps) {
            var lastProp = lastProps[propKey];
            if (lastProps.hasOwnProperty(propKey) && null != lastProp)
              switch (propKey) {
                case "checked":
                  break;
                case "value":
                  break;
                case "defaultValue":
                  lastDefaultValue = lastProp;
                default:
                  nextProps.hasOwnProperty(propKey) || setProp(domElement, tag, propKey, null, nextProps, lastProp);
              }
          }
          for (var propKey$221 in nextProps) {
            var propKey = nextProps[propKey$221];
            lastProp = lastProps[propKey$221];
            if (nextProps.hasOwnProperty(propKey$221) && (null != propKey || null != lastProp))
              switch (propKey$221) {
                case "type":
                  propKey !== lastProp && (viewTransitionMutationContext = true);
                  type = propKey;
                  break;
                case "name":
                  propKey !== lastProp && (viewTransitionMutationContext = true);
                  name = propKey;
                  break;
                case "checked":
                  propKey !== lastProp && (viewTransitionMutationContext = true);
                  checked = propKey;
                  break;
                case "defaultChecked":
                  propKey !== lastProp && (viewTransitionMutationContext = true);
                  defaultChecked = propKey;
                  break;
                case "value":
                  propKey !== lastProp && (viewTransitionMutationContext = true);
                  value = propKey;
                  break;
                case "defaultValue":
                  propKey !== lastProp && (viewTransitionMutationContext = true);
                  defaultValue = propKey;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (null != propKey)
                    throw Error(formatProdErrorMessage(137, tag));
                  break;
                default:
                  propKey !== lastProp && setProp(
                    domElement,
                    tag,
                    propKey$221,
                    propKey,
                    nextProps,
                    lastProp
                  );
              }
          }
          updateInput(
            domElement,
            value,
            defaultValue,
            lastDefaultValue,
            checked,
            defaultChecked,
            type,
            name
          );
          return;
        case "select":
          propKey = value = defaultValue = propKey$221 = null;
          for (type in lastProps)
            if (lastDefaultValue = lastProps[type], lastProps.hasOwnProperty(type) && null != lastDefaultValue)
              switch (type) {
                case "value":
                  break;
                case "multiple":
                  propKey = lastDefaultValue;
                default:
                  nextProps.hasOwnProperty(type) || setProp(
                    domElement,
                    tag,
                    type,
                    null,
                    nextProps,
                    lastDefaultValue
                  );
              }
          for (name in nextProps)
            if (type = nextProps[name], lastDefaultValue = lastProps[name], nextProps.hasOwnProperty(name) && (null != type || null != lastDefaultValue))
              switch (name) {
                case "value":
                  type !== lastDefaultValue && (viewTransitionMutationContext = true);
                  propKey$221 = type;
                  break;
                case "defaultValue":
                  type !== lastDefaultValue && (viewTransitionMutationContext = true);
                  defaultValue = type;
                  break;
                case "multiple":
                  type !== lastDefaultValue && (viewTransitionMutationContext = true), value = type;
                default:
                  type !== lastDefaultValue && setProp(
                    domElement,
                    tag,
                    name,
                    type,
                    nextProps,
                    lastDefaultValue
                  );
              }
          tag = defaultValue;
          lastProps = value;
          nextProps = propKey;
          null != propKey$221 ? updateOptions(domElement, !!lastProps, propKey$221, false) : !!nextProps !== !!lastProps && (null != tag ? updateOptions(domElement, !!lastProps, tag, true) : updateOptions(domElement, !!lastProps, lastProps ? [] : "", false));
          return;
        case "textarea":
          propKey = propKey$221 = null;
          for (defaultValue in lastProps)
            if (name = lastProps[defaultValue], lastProps.hasOwnProperty(defaultValue) && null != name && !nextProps.hasOwnProperty(defaultValue))
              switch (defaultValue) {
                case "value":
                  break;
                case "children":
                  break;
                default:
                  setProp(domElement, tag, defaultValue, null, nextProps, name);
              }
          for (value in nextProps)
            if (name = nextProps[value], type = lastProps[value], nextProps.hasOwnProperty(value) && (null != name || null != type))
              switch (value) {
                case "value":
                  name !== type && (viewTransitionMutationContext = true);
                  propKey$221 = name;
                  break;
                case "defaultValue":
                  name !== type && (viewTransitionMutationContext = true);
                  propKey = name;
                  break;
                case "children":
                  break;
                case "dangerouslySetInnerHTML":
                  if (null != name) throw Error(formatProdErrorMessage(91));
                  break;
                default:
                  name !== type && setProp(domElement, tag, value, name, nextProps, type);
              }
          updateTextarea(domElement, propKey$221, propKey);
          return;
        case "option":
          for (var propKey$237 in lastProps)
            if (propKey$221 = lastProps[propKey$237], lastProps.hasOwnProperty(propKey$237) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$237))
              switch (propKey$237) {
                case "selected":
                  domElement.selected = false;
                  break;
                default:
                  setProp(
                    domElement,
                    tag,
                    propKey$237,
                    null,
                    nextProps,
                    propKey$221
                  );
              }
          for (lastDefaultValue in nextProps)
            if (propKey$221 = nextProps[lastDefaultValue], propKey = lastProps[lastDefaultValue], nextProps.hasOwnProperty(lastDefaultValue) && propKey$221 !== propKey && (null != propKey$221 || null != propKey))
              switch (lastDefaultValue) {
                case "selected":
                  propKey$221 !== propKey && (viewTransitionMutationContext = true);
                  domElement.selected = propKey$221 && "function" !== typeof propKey$221 && "symbol" !== typeof propKey$221;
                  break;
                default:
                  setProp(
                    domElement,
                    tag,
                    lastDefaultValue,
                    propKey$221,
                    nextProps,
                    propKey
                  );
              }
          return;
        case "img":
        case "link":
        case "area":
        case "base":
        case "br":
        case "col":
        case "embed":
        case "hr":
        case "keygen":
        case "meta":
        case "param":
        case "source":
        case "track":
        case "wbr":
        case "menuitem":
          for (var propKey$242 in lastProps)
            propKey$221 = lastProps[propKey$242], lastProps.hasOwnProperty(propKey$242) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$242) && setProp(domElement, tag, propKey$242, null, nextProps, propKey$221);
          for (checked in nextProps)
            if (propKey$221 = nextProps[checked], propKey = lastProps[checked], nextProps.hasOwnProperty(checked) && propKey$221 !== propKey && (null != propKey$221 || null != propKey))
              switch (checked) {
                case "children":
                case "dangerouslySetInnerHTML":
                  if (null != propKey$221)
                    throw Error(formatProdErrorMessage(137, tag));
                  break;
                default:
                  setProp(
                    domElement,
                    tag,
                    checked,
                    propKey$221,
                    nextProps,
                    propKey
                  );
              }
          return;
        default:
          if (isCustomElement(tag)) {
            for (var propKey$247 in lastProps)
              propKey$221 = lastProps[propKey$247], lastProps.hasOwnProperty(propKey$247) && void 0 !== propKey$221 && !nextProps.hasOwnProperty(propKey$247) && setPropOnCustomElement(
                domElement,
                tag,
                propKey$247,
                void 0,
                nextProps,
                propKey$221
              );
            for (defaultChecked in nextProps)
              propKey$221 = nextProps[defaultChecked], propKey = lastProps[defaultChecked], !nextProps.hasOwnProperty(defaultChecked) || propKey$221 === propKey || void 0 === propKey$221 && void 0 === propKey || setPropOnCustomElement(
                domElement,
                tag,
                defaultChecked,
                propKey$221,
                nextProps,
                propKey
              );
            return;
          }
      }
      for (var propKey$252 in lastProps)
        propKey$221 = lastProps[propKey$252], lastProps.hasOwnProperty(propKey$252) && null != propKey$221 && !nextProps.hasOwnProperty(propKey$252) && setProp(domElement, tag, propKey$252, null, nextProps, propKey$221);
      for (lastProp in nextProps)
        propKey$221 = nextProps[lastProp], propKey = lastProps[lastProp], !nextProps.hasOwnProperty(lastProp) || propKey$221 === propKey || null == propKey$221 && null == propKey || setProp(domElement, tag, lastProp, propKey$221, nextProps, propKey);
    }
    function isLikelyStaticResource(initiatorType) {
      switch (initiatorType) {
        case "css":
        case "script":
        case "font":
        case "img":
        case "image":
        case "input":
        case "link":
          return true;
        default:
          return false;
      }
    }
    function estimateBandwidth() {
      if ("function" === typeof performance.getEntriesByType) {
        for (var count2 = 0, bits = 0, resourceEntries = performance.getEntriesByType("resource"), i = 0; i < resourceEntries.length; i++) {
          var entry = resourceEntries[i], transferSize = entry.transferSize, initiatorType = entry.initiatorType, duration = entry.duration;
          if (transferSize && duration && isLikelyStaticResource(initiatorType)) {
            initiatorType = 0;
            duration = entry.responseEnd;
            for (i += 1; i < resourceEntries.length; i++) {
              var overlapEntry = resourceEntries[i], overlapStartTime = overlapEntry.startTime;
              if (overlapStartTime > duration) break;
              var overlapTransferSize = overlapEntry.transferSize, overlapInitiatorType = overlapEntry.initiatorType;
              overlapTransferSize && isLikelyStaticResource(overlapInitiatorType) && (overlapEntry = overlapEntry.responseEnd, initiatorType += overlapTransferSize * (overlapEntry < duration ? 1 : (duration - overlapStartTime) / (overlapEntry - overlapStartTime)));
            }
            --i;
            bits += 8 * (transferSize + initiatorType) / (entry.duration / 1e3);
            count2++;
            if (10 < count2) break;
          }
        }
        if (0 < count2) return bits / count2 / 1e6;
      }
      return navigator.connection && (count2 = navigator.connection.downlink, "number" === typeof count2) ? count2 : 5;
    }
    var eventsEnabled = null;
    var selectionInformation = null;
    function getOwnerDocumentFromRootContainer(rootContainerElement) {
      return 9 === rootContainerElement.nodeType ? rootContainerElement : rootContainerElement.ownerDocument;
    }
    function getOwnHostContext(namespaceURI) {
      switch (namespaceURI) {
        case "http://www.w3.org/2000/svg":
          return 1;
        case "http://www.w3.org/1998/Math/MathML":
          return 2;
        default:
          return 0;
      }
    }
    function getChildHostContextProd(parentNamespace, type) {
      if (0 === parentNamespace)
        switch (type) {
          case "svg":
            return 1;
          case "math":
            return 2;
          default:
            return 0;
        }
      return 1 === parentNamespace && "foreignObject" === type ? 0 : parentNamespace;
    }
    function createHoistableInstance(type, props, rootContainerInstance, internalInstanceHandle) {
      rootContainerInstance = getOwnerDocumentFromRootContainer(
        rootContainerInstance
      ).createElement(type);
      rootContainerInstance[internalInstanceKey] = internalInstanceHandle;
      rootContainerInstance[internalPropsKey] = props;
      setInitialProperties(rootContainerInstance, type, props);
      markNodeAsHoistable(rootContainerInstance);
      return rootContainerInstance;
    }
    function shouldSetTextContent(type, props) {
      return "textarea" === type || "noscript" === type || "string" === typeof props.children || "number" === typeof props.children || "bigint" === typeof props.children || "object" === typeof props.dangerouslySetInnerHTML && null !== props.dangerouslySetInnerHTML && null != props.dangerouslySetInnerHTML.__html;
    }
    var currentPopstateTransitionEvent = null;
    function shouldAttemptEagerTransition() {
      var event = window.event;
      if (event && "popstate" === event.type) {
        if (event === currentPopstateTransitionEvent) return false;
        currentPopstateTransitionEvent = event;
        return true;
      }
      currentPopstateTransitionEvent = null;
      return false;
    }
    var scheduleTimeout = "function" === typeof setTimeout ? setTimeout : void 0;
    var cancelTimeout = "function" === typeof clearTimeout ? clearTimeout : void 0;
    var localPromise = "function" === typeof Promise ? Promise : void 0;
    var localRequestAnimationFrame = "function" === typeof requestAnimationFrame ? requestAnimationFrame : scheduleTimeout;
    var scheduleMicrotask = "function" === typeof queueMicrotask ? queueMicrotask : "undefined" !== typeof localPromise ? function(callback) {
      return localPromise.resolve(null).then(callback).catch(handleErrorInNextTick);
    } : scheduleTimeout;
    function handleErrorInNextTick(error) {
      setTimeout(function() {
        throw error;
      });
    }
    function isSingletonScope(type) {
      return "head" === type;
    }
    function clearHydrationBoundary(parentInstance, hydrationInstance) {
      var node = hydrationInstance, depth = 0;
      do {
        var nextNode = node.nextSibling;
        parentInstance.removeChild(node);
        if (nextNode && 8 === nextNode.nodeType)
          if (node = nextNode.data, "/$" === node || "/&" === node) {
            if (0 === depth) {
              parentInstance.removeChild(nextNode);
              retryIfBlockedOn(hydrationInstance);
              return;
            }
            depth--;
          } else if ("$" === node || "$?" === node || "$~" === node || "$!" === node || "&" === node)
            depth++;
          else if ("html" === node)
            clearSingletonPreambleContribution(
              parentInstance.ownerDocument.documentElement
            );
          else if ("head" === node) {
            node = parentInstance.ownerDocument.head;
            clearSingletonPreambleContribution(node);
            for (var node$jscomp$0 = node.firstChild; node$jscomp$0; ) {
              var nextNode$jscomp$0 = node$jscomp$0.nextSibling, nodeName = node$jscomp$0.nodeName;
              node$jscomp$0[internalHoistableMarker] || "SCRIPT" === nodeName || "STYLE" === nodeName || "LINK" === nodeName && "stylesheet" === node$jscomp$0.rel.toLowerCase() || node.removeChild(node$jscomp$0);
              node$jscomp$0 = nextNode$jscomp$0;
            }
          } else
            "body" === node && clearSingletonPreambleContribution(parentInstance.ownerDocument.body);
        node = nextNode;
      } while (node);
      retryIfBlockedOn(hydrationInstance);
    }
    function hideOrUnhideDehydratedBoundary(suspenseInstance, isHidden) {
      var node = suspenseInstance;
      suspenseInstance = 0;
      do {
        var nextNode = node.nextSibling;
        1 === node.nodeType ? isHidden ? (node._stashedDisplay = node.style.display, node.style.display = "none") : (node.style.display = node._stashedDisplay || "", "" === node.getAttribute("style") && node.removeAttribute("style")) : 3 === node.nodeType && (isHidden ? (node._stashedText = node.nodeValue, node.nodeValue = "") : node.nodeValue = node._stashedText || "");
        if (nextNode && 8 === nextNode.nodeType)
          if (node = nextNode.data, "/$" === node)
            if (0 === suspenseInstance) break;
            else suspenseInstance--;
          else
            "$" !== node && "$?" !== node && "$~" !== node && "$!" !== node || suspenseInstance++;
        node = nextNode;
      } while (node);
    }
    function applyViewTransitionName(instance, name, className) {
      name = CSS.escape(name) !== name ? "r-" + btoa(name).replace(/=/g, "") : name;
      instance.style.viewTransitionName = name;
      null != className && (instance.style.viewTransitionClass = className);
      className = getComputedStyle(instance);
      if ("inline" === className.display) {
        name = instance.getClientRects();
        if (1 === name.length) var JSCompiler_inline_result = 1;
        else
          for (var i = JSCompiler_inline_result = 0; i < name.length; i++) {
            var rect = name[i];
            0 < rect.width && 0 < rect.height && JSCompiler_inline_result++;
          }
        1 === JSCompiler_inline_result && (instance = instance.style, instance.display = 1 === name.length ? "inline-block" : "block", instance.marginTop = "-" + className.paddingTop, instance.marginBottom = "-" + className.paddingBottom);
      }
    }
    function restoreViewTransitionName(instance, props) {
      instance = instance.style;
      props = props.style;
      var viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionName") ? props.viewTransitionName : props.hasOwnProperty("view-transition-name") ? props["view-transition-name"] : null : null;
      instance.viewTransitionName = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
      viewTransitionName = null != props ? props.hasOwnProperty("viewTransitionClass") ? props.viewTransitionClass : props.hasOwnProperty("view-transition-class") ? props["view-transition-class"] : null : null;
      instance.viewTransitionClass = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : ("" + viewTransitionName).trim();
      "inline-block" === instance.display && (null == props ? instance.display = instance.margin = "" : (viewTransitionName = props.display, instance.display = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, viewTransitionName = props.margin, null != viewTransitionName ? instance.margin = viewTransitionName : (viewTransitionName = props.hasOwnProperty("marginTop") ? props.marginTop : props["margin-top"], instance.marginTop = null == viewTransitionName || "boolean" === typeof viewTransitionName ? "" : viewTransitionName, props = props.hasOwnProperty("marginBottom") ? props.marginBottom : props["margin-bottom"], instance.marginBottom = null == props || "boolean" === typeof props ? "" : props)));
    }
    function createMeasurement(rect, computedStyle, element) {
      element = element.ownerDocument.defaultView;
      return {
        rect,
        abs: "absolute" === computedStyle.position || "fixed" === computedStyle.position,
        clip: "none" !== computedStyle.clipPath || "visible" !== computedStyle.overflow || "none" !== computedStyle.filter || "none" !== computedStyle.mask || "none" !== computedStyle.mask || "0px" !== computedStyle.borderRadius,
        view: 0 <= rect.bottom && 0 <= rect.right && rect.top <= element.innerHeight && rect.left <= element.innerWidth
      };
    }
    function measureInstance(instance) {
      var rect = instance.getBoundingClientRect(), computedStyle = getComputedStyle(instance);
      return createMeasurement(rect, computedStyle, instance);
    }
    function measureClonedInstance(instance) {
      var measuredRect = instance.getBoundingClientRect();
      measuredRect = new DOMRect(
        measuredRect.x + 2e4,
        measuredRect.y + 2e4,
        measuredRect.width,
        measuredRect.height
      );
      var computedStyle = getComputedStyle(instance);
      return createMeasurement(measuredRect, computedStyle, instance);
    }
    function forceLayout(ownerDocument) {
      return ownerDocument.documentElement.clientHeight;
    }
    function waitForImageToLoad(resolve) {
      this.addEventListener("load", resolve);
      this.addEventListener("error", resolve);
    }
    function startViewTransition(suspendedState, rootContainer, transitionTypes, mutationCallback, layoutCallback, afterMutationCallback, spawnedWorkCallback, passiveCallback, errorCallback) {
      var ownerDocument = 9 === rootContainer.nodeType ? rootContainer : rootContainer.ownerDocument;
      try {
        var transition = ownerDocument.startViewTransition({
          update: function() {
            var ownerWindow = ownerDocument.defaultView, pendingNavigation = ownerWindow.navigation && ownerWindow.navigation.transition, previousFontLoadingStatus = ownerDocument.fonts.status;
            mutationCallback();
            var blockingPromises = [];
            "loaded" === previousFontLoadingStatus && (forceLayout(ownerDocument), "loading" === ownerDocument.fonts.status && blockingPromises.push(ownerDocument.fonts.ready));
            previousFontLoadingStatus = blockingPromises.length;
            if (null !== suspendedState)
              for (var suspenseyImages = suspendedState.suspenseyImages, imgBytes = 0, i = 0; i < suspenseyImages.length; i++) {
                var suspenseyImage = suspenseyImages[i];
                if (!suspenseyImage.complete) {
                  var rect = suspenseyImage.getBoundingClientRect();
                  if (0 < rect.bottom && 0 < rect.right && rect.top < ownerWindow.innerHeight && rect.left < ownerWindow.innerWidth) {
                    imgBytes += estimateImageBytes(suspenseyImage);
                    if (imgBytes > estimatedBytesWithinLimit) {
                      blockingPromises.length = previousFontLoadingStatus;
                      break;
                    }
                    suspenseyImage = new Promise(
                      waitForImageToLoad.bind(suspenseyImage)
                    );
                    blockingPromises.push(suspenseyImage);
                  }
                }
              }
            if (0 < blockingPromises.length)
              return ownerWindow = Promise.race([
                Promise.all(blockingPromises),
                new Promise(function(resolve) {
                  return setTimeout(resolve, 500);
                })
              ]).then(layoutCallback, layoutCallback), (pendingNavigation ? Promise.allSettled([pendingNavigation.finished, ownerWindow]) : ownerWindow).then(afterMutationCallback, afterMutationCallback);
            layoutCallback();
            if (pendingNavigation)
              return pendingNavigation.finished.then(
                afterMutationCallback,
                afterMutationCallback
              );
            afterMutationCallback();
          },
          types: transitionTypes
        });
        ownerDocument.__reactViewTransition = transition;
        var viewTransitionAnimations = [];
        transition.ready.then(
          function() {
            for (var animations = ownerDocument.documentElement.getAnimations({
              subtree: true
            }), i = 0; i < animations.length; i++) {
              var animation = animations[i], effect = animation.effect, pseudoElement = effect.pseudoElement;
              if (null != pseudoElement && pseudoElement.startsWith("::view-transition")) {
                viewTransitionAnimations.push(animation);
                animation = effect.getKeyframes();
                for (var height = pseudoElement = void 0, unchangedDimensions = true, j = 0; j < animation.length; j++) {
                  var keyframe = animation[j], w = keyframe.width;
                  if (void 0 === pseudoElement) pseudoElement = w;
                  else if (pseudoElement !== w) {
                    unchangedDimensions = false;
                    break;
                  }
                  w = keyframe.height;
                  if (void 0 === height) height = w;
                  else if (height !== w) {
                    unchangedDimensions = false;
                    break;
                  }
                  delete keyframe.width;
                  delete keyframe.height;
                  "none" === keyframe.transform && delete keyframe.transform;
                }
                unchangedDimensions && void 0 !== pseudoElement && void 0 !== height && (effect.setKeyframes(animation), unchangedDimensions = getComputedStyle(
                  effect.target,
                  effect.pseudoElement
                ), unchangedDimensions.width !== pseudoElement || unchangedDimensions.height !== height) && (unchangedDimensions = animation[0], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, unchangedDimensions = animation[animation.length - 1], unchangedDimensions.width = pseudoElement, unchangedDimensions.height = height, effect.setKeyframes(animation));
              }
            }
            spawnedWorkCallback();
          },
          function(error) {
            ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
            try {
              if ("object" === typeof error && null !== error)
                switch (error.name) {
                  case "InvalidStateError":
                    if ("View transition was skipped because document visibility state is hidden." === error.message || "Skipping view transition because document visibility state has become hidden." === error.message || "Skipping view transition because viewport size changed." === error.message || "Transition was aborted because of invalid state" === error.message)
                      error = null;
                }
              null !== error && errorCallback(error);
            } finally {
              mutationCallback(), layoutCallback(), spawnedWorkCallback();
            }
          }
        );
        transition.finished.finally(function() {
          for (var i = 0; i < viewTransitionAnimations.length; i++)
            viewTransitionAnimations[i].cancel();
          ownerDocument.__reactViewTransition === transition && (ownerDocument.__reactViewTransition = null);
          passiveCallback();
        });
        return transition;
      } catch (x) {
        return mutationCallback(), layoutCallback(), spawnedWorkCallback(), null;
      }
    }
    function ViewTransitionPseudoElement(pseudo, name) {
      this._scope = document.documentElement;
      this._selector = "::view-transition-" + pseudo + "(" + name + ")";
    }
    ViewTransitionPseudoElement.prototype.animate = function(keyframes, options2) {
      options2 = "number" === typeof options2 ? { duration: options2 } : assign({}, options2);
      options2.pseudoElement = this._selector;
      return this._scope.animate(keyframes, options2);
    };
    ViewTransitionPseudoElement.prototype.getAnimations = function() {
      for (var scope = this._scope, selector = this._selector, animations = scope.getAnimations({ subtree: true }), result = [], i = 0; i < animations.length; i++) {
        var effect = animations[i].effect;
        null !== effect && effect.target === scope && effect.pseudoElement === selector && result.push(animations[i]);
      }
      return result;
    };
    ViewTransitionPseudoElement.prototype.getComputedStyle = function() {
      return getComputedStyle(this._scope, this._selector);
    };
    function createViewTransitionInstance(name) {
      return {
        name,
        group: new ViewTransitionPseudoElement("group", name),
        imagePair: new ViewTransitionPseudoElement("image-pair", name),
        old: new ViewTransitionPseudoElement("old", name),
        new: new ViewTransitionPseudoElement("new", name)
      };
    }
    function FragmentInstance(fragmentFiber) {
      this._fragmentFiber = fragmentFiber;
      this._observers = this._eventListeners = null;
    }
    FragmentInstance.prototype.addEventListener = function(type, listener, optionsOrUseCapture) {
      var signal = null, cleanup = null;
      if (null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && (signal = optionsOrUseCapture.signal || null, null !== signal && signal.aborted))
        return;
      null === this._eventListeners && (this._eventListeners = []);
      var listeners = this._eventListeners;
      if (-1 === indexOfEventListener(listeners, type, listener, optionsOrUseCapture)) {
        var fragmentInstance = this, attachedListener = listener;
        null != optionsOrUseCapture && "boolean" !== typeof optionsOrUseCapture && true === optionsOrUseCapture.once && (attachedListener = function(event) {
          fragmentInstance.removeEventListener(
            type,
            listener,
            optionsOrUseCapture
          );
          "function" === typeof listener ? listener.call(this, event) : listener.handleEvent(event);
        });
        null !== signal && (cleanup = fragmentInstance.removeEventListener.bind(
          fragmentInstance,
          type,
          listener,
          optionsOrUseCapture
        ), signal.addEventListener("abort", cleanup, { once: true }), cleanup = signal.removeEventListener.bind(signal, "abort", cleanup));
        signal = getAttachOptions(optionsOrUseCapture);
        listeners.push({
          type,
          listener,
          optionsOrUseCapture,
          attachedListener,
          cleanup
        });
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          addEventListenerToChild,
          type,
          attachedListener,
          signal
        );
      }
      this._eventListeners = listeners;
    };
    function addEventListenerToChild(child, type, listener, optionsOrUseCapture) {
      getInstanceFromHostFiber(child).addEventListener(
        type,
        listener,
        optionsOrUseCapture
      );
      return false;
    }
    FragmentInstance.prototype.removeEventListener = function(type, listener, optionsOrUseCapture) {
      var listeners = this._eventListeners;
      if (null !== listeners && (listener = indexOfEventListener(
        listeners,
        type,
        listener,
        optionsOrUseCapture
      ), -1 !== listener)) {
        var _listeners$index = listeners[listener];
        optionsOrUseCapture = _listeners$index.attachedListener;
        var cleanup = _listeners$index.cleanup;
        _listeners$index = getAttachOptions(_listeners$index.optionsOrUseCapture);
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          removeEventListenerFromChild,
          type,
          optionsOrUseCapture,
          _listeners$index
        );
        listeners.splice(listener, 1);
        null !== cleanup && cleanup();
      }
    };
    function removeEventListenerFromChild(child, type, listener, optionsOrUseCapture) {
      getInstanceFromHostFiber(child).removeEventListener(
        type,
        listener,
        optionsOrUseCapture
      );
      return false;
    }
    function getAttachOptions(opts) {
      return null != opts && "boolean" !== typeof opts && (true === opts.once || opts.signal instanceof AbortSignal) ? { capture: opts.capture, passive: opts.passive } : opts;
    }
    function normalizeListenerOptions(opts) {
      return null == opts ? "c=0" : "boolean" === typeof opts ? "c=" + (opts ? "1" : "0") : "c=" + (opts.capture ? "1" : "0");
    }
    function indexOfEventListener(eventListeners, type, listener, optionsOrUseCapture) {
      if (0 === eventListeners.length) return -1;
      optionsOrUseCapture = normalizeListenerOptions(optionsOrUseCapture);
      for (var i = 0; i < eventListeners.length; i++) {
        var item = eventListeners[i];
        if (item.type === type && item.listener === listener && normalizeListenerOptions(item.optionsOrUseCapture) === optionsOrUseCapture)
          return i;
      }
      return -1;
    }
    FragmentInstance.prototype.dispatchEvent = function(event) {
      var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
        this._fragmentFiber
      );
      if (null === parentHostFiber) return true;
      parentHostFiber = getInstanceFromHostFiber(parentHostFiber);
      var eventListeners = this._eventListeners;
      if (null !== eventListeners && 0 < eventListeners.length || !event.bubbles) {
        var temp = 9 === parentHostFiber.nodeType ? parentHostFiber.createComment("") : document.createTextNode("");
        if (eventListeners)
          for (var i = 0; i < eventListeners.length; i++) {
            var _eventListeners$i = eventListeners[i];
            temp.addEventListener(
              _eventListeners$i.type,
              _eventListeners$i.attachedListener,
              getAttachOptions(_eventListeners$i.optionsOrUseCapture)
            );
          }
        parentHostFiber.appendChild(temp);
        event = temp.dispatchEvent(event);
        if (eventListeners)
          for (i = 0; i < eventListeners.length; i++)
            _eventListeners$i = eventListeners[i], temp.removeEventListener(
              _eventListeners$i.type,
              _eventListeners$i.attachedListener,
              getAttachOptions(_eventListeners$i.optionsOrUseCapture)
            );
        parentHostFiber.removeChild(temp);
        return event;
      }
      return parentHostFiber.dispatchEvent(event);
    };
    FragmentInstance.prototype.focus = function(focusOptions) {
      traverseVisibleInstancesAndTextInstances(
        this._fragmentFiber.child,
        true,
        setFocusOnFiberIfFocusable,
        focusOptions,
        void 0,
        void 0
      );
    };
    function setFocusOnFiberIfFocusable(fiber, focusOptions) {
      if (6 === fiber.tag) return false;
      fiber = getInstanceFromHostFiber(fiber);
      return setFocusIfFocusable(fiber, focusOptions);
    }
    FragmentInstance.prototype.focusLast = function(focusOptions) {
      var children = [];
      traverseVisibleInstancesAndTextInstances(
        this._fragmentFiber.child,
        true,
        collectChildren,
        children,
        void 0,
        void 0
      );
      for (var i = children.length - 1; 0 <= i && !setFocusOnFiberIfFocusable(children[i], focusOptions); i--) ;
    };
    function collectChildren(child, collection) {
      collection.push(child);
      return false;
    }
    FragmentInstance.prototype.blur = function() {
      var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
        this._fragmentFiber
      );
      null !== parentHostFiber && (parentHostFiber = getInstanceFromHostFiber(parentHostFiber), parentHostFiber = getOwnerDocumentFromRootContainer(parentHostFiber).activeElement, null !== parentHostFiber && traverseVisibleInstancesAndTextInstances(
        this._fragmentFiber.child,
        false,
        blurActiveElementWithinFragment,
        parentHostFiber,
        void 0,
        void 0
      ));
    };
    function blurActiveElementWithinFragment(child, activeElement2) {
      if (6 === child.tag) return false;
      child = getInstanceFromHostFiber(child);
      return child === activeElement2 || child.contains(activeElement2) ? (activeElement2.blur(), true) : false;
    }
    FragmentInstance.prototype.observeUsing = function(observer) {
      null === this._observers && (this._observers = /* @__PURE__ */ new Set());
      this._observers.add(observer);
      traverseVisibleInstancesAndTextInstances(
        this._fragmentFiber.child,
        false,
        observeChild,
        observer,
        void 0,
        void 0
      );
    };
    function observeChild(child, observer) {
      if (6 === child.tag) return false;
      child = getInstanceFromHostFiber(child);
      observer.observe(child);
      return false;
    }
    FragmentInstance.prototype.unobserveUsing = function(observer) {
      var observers = this._observers;
      if (null !== observers && observers.has(observer)) {
        observers.delete(observer);
        traverseVisibleInstancesAndTextInstances(
          this._fragmentFiber.child,
          false,
          unobserveChild,
          observer,
          void 0,
          void 0
        );
        for (var i = observers = 0; i < pendingIntersectionUnobserves.length; i++) {
          var pending = pendingIntersectionUnobserves[i];
          pending.fragmentInstance === this && pending.observer === observer ? observer.unobserve(pending.instance) : pendingIntersectionUnobserves[observers++] = pending;
        }
        pendingIntersectionUnobserves.length = observers;
      }
    };
    function unobserveChild(child, observer) {
      if (6 === child.tag) return false;
      child = getInstanceFromHostFiber(child);
      observer.unobserve(child);
      return false;
    }
    var pendingIntersectionUnobserves = [];
    var intersectionUnobserveScheduled = false;
    function schedulePendingIntersectionUnobserve(fragmentInstance, observer, instance) {
      pendingIntersectionUnobserves.push({
        fragmentInstance,
        observer,
        instance
      });
      intersectionUnobserveScheduled || (intersectionUnobserveScheduled = true, requestPostPaintCallback(function() {
        intersectionUnobserveScheduled = false;
        var pending = pendingIntersectionUnobserves;
        pendingIntersectionUnobserves = [];
        for (var i = 0; i < pending.length; i++) {
          var item = pending[i];
          item.observer.unobserve(item.instance);
        }
      }));
    }
    FragmentInstance.prototype.getClientRects = function() {
      var rects = [];
      traverseVisibleInstancesAndTextInstances(
        this._fragmentFiber.child,
        false,
        collectClientRects,
        rects,
        void 0,
        void 0
      );
      return rects;
    };
    function collectClientRects(child, rects) {
      if (6 === child.tag) {
        child = child.stateNode;
        var range = child.ownerDocument.createRange();
        range.selectNodeContents(child);
        rects.push.apply(rects, range.getClientRects());
      } else
        child = getInstanceFromHostFiber(child), rects.push.apply(rects, child.getClientRects());
      return false;
    }
    FragmentInstance.prototype.getRootNode = function(getRootNodeOptions) {
      var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
        this._fragmentFiber
      );
      return null === parentHostFiber ? this : getInstanceFromHostFiber(parentHostFiber).getRootNode(getRootNodeOptions);
    };
    FragmentInstance.prototype.compareDocumentPosition = function(otherNode) {
      var parentHostFiber = getFragmentParentInstanceOrContainerFiber(
        this._fragmentFiber
      );
      if (null === parentHostFiber) return Node.DOCUMENT_POSITION_DISCONNECTED;
      var children = [];
      traverseVisibleInstancesAndTextInstances(
        this._fragmentFiber.child,
        false,
        collectChildren,
        children,
        void 0,
        void 0
      );
      var parentHostInstance = getInstanceFromHostFiber(parentHostFiber);
      if (0 === children.length) {
        children = parentHostInstance;
        if (fiberIsPortaledIntoHost(this._fragmentFiber)) {
          a: {
            for (parentHostFiber = this._fragmentFiber.return; null !== parentHostFiber; ) {
              if (4 === parentHostFiber.tag) {
                parentHostFiber = parentHostFiber.stateNode.containerInfo;
                break a;
              }
              if (3 === parentHostFiber.tag || 5 === parentHostFiber.tag || 27 === parentHostFiber.tag)
                break;
              parentHostFiber = parentHostFiber.return;
            }
            parentHostFiber = null;
          }
          null != parentHostFiber && (children = parentHostFiber);
        }
        parentHostFiber = this._fragmentFiber;
        var result = parentHostInstance = children.compareDocumentPosition(otherNode);
        children === otherNode ? result = Node.DOCUMENT_POSITION_CONTAINS : parentHostInstance & Node.DOCUMENT_POSITION_CONTAINED_BY && (children = getFragmentInstanceOrTextInstanceSiblings(parentHostFiber)[1], null === children ? result = Node.DOCUMENT_POSITION_PRECEDING : (otherNode = getInstanceFromHostFiber(children).compareDocumentPosition(
          otherNode
        ), result = 0 === otherNode || otherNode & Node.DOCUMENT_POSITION_FOLLOWING ? Node.DOCUMENT_POSITION_FOLLOWING : Node.DOCUMENT_POSITION_PRECEDING));
        return result |= Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
      }
      parentHostFiber = getInstanceFromHostFiber(children[0]);
      result = getInstanceFromHostFiber(children[children.length - 1]);
      var parentHostInstanceFromDOM = fiberIsPortaledIntoHost(this._fragmentFiber) ? parentHostFiber.parentElement : parentHostInstance;
      if (null == parentHostInstanceFromDOM)
        return Node.DOCUMENT_POSITION_DISCONNECTED;
      parentHostInstance = parentHostInstanceFromDOM.compareDocumentPosition(parentHostFiber) & Node.DOCUMENT_POSITION_CONTAINED_BY;
      parentHostInstanceFromDOM = parentHostInstanceFromDOM.compareDocumentPosition(result) & Node.DOCUMENT_POSITION_CONTAINED_BY;
      var firstResult = parentHostFiber.compareDocumentPosition(otherNode), lastResult = result.compareDocumentPosition(otherNode), otherNodeIsWithinFirstOrLastChild = firstResult & Node.DOCUMENT_POSITION_CONTAINED_BY || lastResult & Node.DOCUMENT_POSITION_CONTAINED_BY;
      lastResult = parentHostInstance && parentHostInstanceFromDOM && firstResult & Node.DOCUMENT_POSITION_FOLLOWING && lastResult & Node.DOCUMENT_POSITION_PRECEDING;
      parentHostFiber = parentHostInstance && parentHostFiber === otherNode || parentHostInstanceFromDOM && result === otherNode || otherNodeIsWithinFirstOrLastChild || lastResult ? Node.DOCUMENT_POSITION_CONTAINED_BY : !parentHostInstance && parentHostFiber === otherNode || !parentHostInstanceFromDOM && result === otherNode ? Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC : firstResult;
      return parentHostFiber & Node.DOCUMENT_POSITION_DISCONNECTED || parentHostFiber & Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC || validateDocumentPositionWithFiberTree(
        parentHostFiber,
        this._fragmentFiber,
        children[0],
        children[children.length - 1],
        otherNode
      ) ? parentHostFiber : Node.DOCUMENT_POSITION_IMPLEMENTATION_SPECIFIC;
    };
    function validateDocumentPositionWithFiberTree(documentPosition, fragmentFiber, precedingBoundaryFiber, followingBoundaryFiber, otherNode) {
      var otherFiber = getClosestInstanceFromNode(otherNode);
      if (documentPosition & Node.DOCUMENT_POSITION_CONTAINED_BY) {
        if (precedingBoundaryFiber = !!otherFiber)
          a: {
            for (; null !== otherFiber; ) {
              if (7 === otherFiber.tag && (otherFiber === fragmentFiber || otherFiber.alternate === fragmentFiber)) {
                precedingBoundaryFiber = true;
                break a;
              }
              otherFiber = otherFiber.return;
            }
            precedingBoundaryFiber = false;
          }
        return precedingBoundaryFiber;
      }
      if (documentPosition & Node.DOCUMENT_POSITION_CONTAINS) {
        if (null === otherFiber)
          return otherFiber = otherNode.ownerDocument, otherNode === otherFiber || otherNode === otherFiber.documentElement || otherNode === otherFiber.body;
        a: {
          otherFiber = fragmentFiber;
          for (fragmentFiber = getFragmentParentInstanceOrContainerFiber(fragmentFiber); null !== otherFiber; ) {
            if (!(5 !== otherFiber.tag && 3 !== otherFiber.tag && 27 !== otherFiber.tag || otherFiber !== fragmentFiber && otherFiber.alternate !== fragmentFiber)) {
              otherFiber = true;
              break a;
            }
            otherFiber = otherFiber.return;
          }
          otherFiber = false;
        }
        return otherFiber;
      }
      return documentPosition & Node.DOCUMENT_POSITION_PRECEDING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === precedingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(
        precedingBoundaryFiber,
        otherFiber,
        getParentForFragmentAncestors
      ), null === fragmentFiber ? fragmentFiber = false : (traverseVisibleInstancesAndTextInstances(
        fragmentFiber,
        true,
        isFiberPrecedingCheck,
        otherFiber,
        precedingBoundaryFiber
      ), otherFiber = searchTarget, searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : documentPosition & Node.DOCUMENT_POSITION_FOLLOWING ? ((fragmentFiber = !!otherFiber) && !(fragmentFiber = otherFiber === followingBoundaryFiber) && (fragmentFiber = getLowestCommonAncestor(
        followingBoundaryFiber,
        otherFiber,
        getParentForFragmentAncestors
      ), null === fragmentFiber ? fragmentFiber = false : (traverseVisibleInstancesAndTextInstances(
        fragmentFiber,
        true,
        isFiberFollowingCheck,
        otherFiber,
        followingBoundaryFiber
      ), otherFiber = searchTarget, searchBoundary = searchTarget = null, fragmentFiber = null !== otherFiber)), fragmentFiber) : false;
    }
    function scrollTextNodeIntoView(textNode, resolvedAlignToTop) {
      var range = textNode.ownerDocument.createRange();
      range.selectNodeContents(textNode);
      textNode = range.getBoundingClientRect();
      window.scrollTo(
        window.scrollX + textNode.left,
        resolvedAlignToTop ? window.scrollY + textNode.top : window.scrollY + textNode.bottom - window.innerHeight
      );
    }
    FragmentInstance.prototype.scrollIntoView = function(alignToTop) {
      if ("object" === typeof alignToTop) throw Error(formatProdErrorMessage(566));
      var children = [];
      traverseVisibleInstancesAndTextInstances(
        this._fragmentFiber.child,
        false,
        collectChildren,
        children,
        void 0,
        void 0
      );
      var resolvedAlignToTop = false !== alignToTop;
      if (0 === children.length) {
        var hostSiblings = getFragmentInstanceOrTextInstanceSiblings(
          this._fragmentFiber
        );
        hostSiblings = resolvedAlignToTop ? hostSiblings[1] || hostSiblings[0] || getFragmentParentInstanceOrContainerFiber(this._fragmentFiber) : hostSiblings[0] || hostSiblings[1];
        if (null === hostSiblings) return;
        if (6 === hostSiblings.tag) {
          alignToTop = getInstanceFromHostFiber(hostSiblings);
          scrollTextNodeIntoView(alignToTop, resolvedAlignToTop);
          return;
        }
        hostSiblings = getInstanceFromHostFiber(hostSiblings);
        if (9 !== hostSiblings.nodeType) {
          if (11 === hostSiblings.nodeType) {
            resolvedAlignToTop = "host" in hostSiblings ? hostSiblings.host : null;
            null !== resolvedAlignToTop && resolvedAlignToTop.scrollIntoView(alignToTop);
            return;
          }
          hostSiblings.scrollIntoView(alignToTop);
        }
      }
      for (hostSiblings = resolvedAlignToTop ? children.length - 1 : 0; hostSiblings !== (resolvedAlignToTop ? -1 : children.length); ) {
        var child = children[hostSiblings];
        6 === child.tag ? (child = getInstanceFromHostFiber(child), scrollTextNodeIntoView(child, resolvedAlignToTop)) : getInstanceFromHostFiber(child).scrollIntoView(alignToTop);
        hostSiblings += resolvedAlignToTop ? -1 : 1;
      }
    };
    function addFragmentHandleToFiber(child, fragmentInstance) {
      child = getInstanceFromHostFiber(child);
      addFragmentHandleToInstance(child, fragmentInstance);
      return false;
    }
    function addFragmentHandleToInstance(instance, fragmentInstance) {
      null == instance.reactFragments && (instance.reactFragments = /* @__PURE__ */ new Set());
      instance.reactFragments.add(fragmentInstance);
    }
    function commitNewChildToFragmentInstance(childInstance, fragmentInstance) {
      var eventListeners = fragmentInstance._eventListeners;
      if (null !== eventListeners)
        for (var i$jscomp$0 = 0; i$jscomp$0 < eventListeners.length; i$jscomp$0++) {
          var _eventListeners$i3 = eventListeners[i$jscomp$0];
          childInstance.addEventListener(
            _eventListeners$i3.type,
            _eventListeners$i3.attachedListener,
            getAttachOptions(_eventListeners$i3.optionsOrUseCapture)
          );
        }
      3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
        for (var writeIdx = 0, i = 0; i < pendingIntersectionUnobserves.length; i++) {
          var pending = pendingIntersectionUnobserves[i];
          if (pending.fragmentInstance !== fragmentInstance || pending.observer !== observer || pending.instance !== childInstance)
            pendingIntersectionUnobserves[writeIdx++] = pending;
        }
        pendingIntersectionUnobserves.length = writeIdx;
        observer.observe(childInstance);
      }), addFragmentHandleToInstance(childInstance, fragmentInstance));
    }
    function deleteChildFromFragmentInstance(childInstance, fragmentInstance) {
      var eventListeners = fragmentInstance._eventListeners;
      if (null !== eventListeners)
        for (var i = 0; i < eventListeners.length; i++) {
          var _eventListeners$i4 = eventListeners[i];
          childInstance.removeEventListener(
            _eventListeners$i4.type,
            _eventListeners$i4.attachedListener,
            getAttachOptions(_eventListeners$i4.optionsOrUseCapture)
          );
        }
      3 !== childInstance.nodeType && (eventListeners = fragmentInstance._observers, null !== eventListeners && eventListeners.forEach(function(observer) {
        "string" === typeof observer.rootMargin ? schedulePendingIntersectionUnobserve(
          fragmentInstance,
          observer,
          childInstance
        ) : observer.unobserve(childInstance);
      }), null != childInstance.reactFragments && childInstance.reactFragments.delete(fragmentInstance));
    }
    function clearContainerSparingly(container) {
      var nextNode = container.firstChild;
      nextNode && 10 === nextNode.nodeType && (nextNode = nextNode.nextSibling);
      for (; nextNode; ) {
        var node = nextNode;
        nextNode = nextNode.nextSibling;
        switch (node.nodeName) {
          case "HTML":
          case "HEAD":
          case "BODY":
            clearContainerSparingly(node);
            detachDeletedInstance(node);
            continue;
          case "SCRIPT":
          case "STYLE":
            continue;
          case "LINK":
            if ("stylesheet" === node.rel.toLowerCase()) continue;
        }
        container.removeChild(node);
      }
    }
    function canHydrateInstance(instance, type, props, inRootOrSingleton) {
      for (; 1 === instance.nodeType; ) {
        var anyProps = props;
        if (instance.nodeName.toLowerCase() !== type.toLowerCase()) {
          if (!inRootOrSingleton && ("INPUT" !== instance.nodeName || "hidden" !== instance.type))
            break;
        } else if (!inRootOrSingleton)
          if ("input" === type && "hidden" === instance.type) {
            var name = null == anyProps.name ? null : "" + anyProps.name;
            if ("hidden" === anyProps.type && instance.getAttribute("name") === name)
              return instance;
          } else return instance;
        else if (!instance[internalHoistableMarker])
          switch (type) {
            case "meta":
              if (!instance.hasAttribute("itemprop")) break;
              return instance;
            case "link":
              name = instance.getAttribute("rel");
              if ("stylesheet" === name && instance.hasAttribute("data-precedence"))
                break;
              else if (name !== anyProps.rel || instance.getAttribute("href") !== (null == anyProps.href || "" === anyProps.href ? null : anyProps.href) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin) || instance.getAttribute("title") !== (null == anyProps.title ? null : anyProps.title))
                break;
              return instance;
            case "style":
              if (instance.hasAttribute("data-precedence")) break;
              return instance;
            case "script":
              name = instance.getAttribute("src");
              if ((name !== (null == anyProps.src ? null : anyProps.src) || instance.getAttribute("type") !== (null == anyProps.type ? null : anyProps.type) || instance.getAttribute("crossorigin") !== (null == anyProps.crossOrigin ? null : anyProps.crossOrigin)) && name && instance.hasAttribute("async") && !instance.hasAttribute("itemprop"))
                break;
              return instance;
            default:
              return instance;
          }
        instance = getNextHydratable(instance.nextSibling);
        if (null === instance) break;
      }
      return null;
    }
    function canHydrateTextInstance(instance, text, inRootOrSingleton) {
      if ("" === text) return null;
      for (; 3 !== instance.nodeType; ) {
        if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton)
          return null;
        instance = getNextHydratable(instance.nextSibling);
        if (null === instance) return null;
      }
      return instance;
    }
    function canHydrateHydrationBoundary(instance, inRootOrSingleton) {
      for (; 8 !== instance.nodeType; ) {
        if ((1 !== instance.nodeType || "INPUT" !== instance.nodeName || "hidden" !== instance.type) && !inRootOrSingleton)
          return null;
        instance = getNextHydratable(instance.nextSibling);
        if (null === instance) return null;
      }
      return instance;
    }
    function isSuspenseInstancePending(instance) {
      return "$?" === instance.data || "$~" === instance.data;
    }
    function isSuspenseInstanceFallback(instance) {
      return "$!" === instance.data || "$?" === instance.data && "loading" !== instance.ownerDocument.readyState;
    }
    function registerSuspenseInstanceRetry(instance, callback) {
      var ownerDocument = instance.ownerDocument;
      if ("$~" === instance.data) instance._reactRetry = callback;
      else if ("$?" !== instance.data || "loading" !== ownerDocument.readyState)
        callback();
      else {
        var listener = function() {
          callback();
          ownerDocument.removeEventListener("DOMContentLoaded", listener);
        };
        ownerDocument.addEventListener("DOMContentLoaded", listener);
        instance._reactRetry = listener;
      }
    }
    function getNextHydratable(node) {
      for (; null != node; node = node.nextSibling) {
        var nodeType = node.nodeType;
        if (1 === nodeType || 3 === nodeType) break;
        if (8 === nodeType) {
          nodeType = node.data;
          if ("$" === nodeType || "$!" === nodeType || "$?" === nodeType || "$~" === nodeType || "&" === nodeType || "F!" === nodeType || "F" === nodeType)
            break;
          if ("/$" === nodeType || "/&" === nodeType) return null;
        }
      }
      return node;
    }
    var previousHydratableOnEnteringScopedSingleton = null;
    function getNextHydratableInstanceAfterHydrationBoundary(hydrationInstance) {
      hydrationInstance = hydrationInstance.nextSibling;
      for (var depth = 0; hydrationInstance; ) {
        if (8 === hydrationInstance.nodeType) {
          var data = hydrationInstance.data;
          if ("/$" === data || "/&" === data) {
            if (0 === depth)
              return getNextHydratable(hydrationInstance.nextSibling);
            depth--;
          } else
            "$" !== data && "$!" !== data && "$?" !== data && "$~" !== data && "&" !== data || depth++;
        }
        hydrationInstance = hydrationInstance.nextSibling;
      }
      return null;
    }
    function getParentHydrationBoundary(targetInstance) {
      targetInstance = targetInstance.previousSibling;
      for (var depth = 0; targetInstance; ) {
        if (8 === targetInstance.nodeType) {
          var data = targetInstance.data;
          if ("$" === data || "$!" === data || "$?" === data || "$~" === data || "&" === data) {
            if (0 === depth) return targetInstance;
            depth--;
          } else "/$" !== data && "/&" !== data || depth++;
        }
        targetInstance = targetInstance.previousSibling;
      }
      return null;
    }
    function setFocusIfFocusable(node, focusOptions) {
      function handleFocus() {
        didFocus = true;
      }
      if (node.ownerDocument.activeElement === node) return true;
      var didFocus = false;
      try {
        node.ownerDocument.addEventListener("focus", handleFocus, true), (node.focus || HTMLElement.prototype.focus).call(node, focusOptions);
      } finally {
        node.ownerDocument.removeEventListener("focus", handleFocus, true);
      }
      return didFocus;
    }
    function requestPostPaintCallback(callback) {
      localRequestAnimationFrame(function() {
        localRequestAnimationFrame(function(time) {
          return callback(time);
        });
      });
    }
    function resolveSingletonInstance(type, props, rootContainerInstance) {
      props = getOwnerDocumentFromRootContainer(rootContainerInstance);
      switch (type) {
        case "html":
          type = props.documentElement;
          if (!type) throw Error(formatProdErrorMessage(452));
          return type;
        case "head":
          type = props.head;
          if (!type) throw Error(formatProdErrorMessage(453));
          return type;
        case "body":
          type = props.body;
          if (!type) throw Error(formatProdErrorMessage(454));
          return type;
        default:
          throw Error(formatProdErrorMessage(451));
      }
    }
    function releaseSingletonInstance(instance, type, props) {
      for (var propKey in props) {
        var propValue = props[propKey];
        props.hasOwnProperty(propKey) && null != propValue && setProp(instance, type, propKey, null, emptyProps, propValue);
      }
      null != props.dangerouslySetInnerHTML && (instance.textContent = "");
      instance.onclick === noop$1 && (instance.onclick = null);
      detachDeletedInstance(instance);
    }
    function clearSingletonPreambleContribution(instance) {
      for (var attributes = instance.attributes; attributes.length; )
        instance.removeAttributeNode(attributes[0]);
      detachDeletedInstance(instance);
    }
    var preloadPropsMap = /* @__PURE__ */ new Map();
    var preconnectsSet = /* @__PURE__ */ new Set();
    function getHoistableRoot(container) {
      if ("function" === typeof container.getRootNode) {
        var rootNode = container.getRootNode();
        if (9 === rootNode.nodeType || 11 === rootNode.nodeType) return rootNode;
      }
      return 9 === container.nodeType ? container : container.ownerDocument;
    }
    var previousDispatcher = ReactDOMSharedInternals.d;
    ReactDOMSharedInternals.d = {
      f: flushSyncWork,
      r: requestFormReset,
      D: prefetchDNS,
      C: preconnect,
      L: preload,
      m: preloadModule,
      X: preinitScript,
      S: preinitStyle,
      M: preinitModuleScript
    };
    function flushSyncWork() {
      var previousWasRendering = previousDispatcher.f(), wasRendering = flushSyncWork$1();
      return previousWasRendering || wasRendering;
    }
    function requestFormReset(form) {
      var formInst = getInstanceFromNode(form);
      null !== formInst && 5 === formInst.tag && "form" === formInst.type ? requestFormReset$1(formInst) : previousDispatcher.r(form);
    }
    var globalDocument = "undefined" === typeof document ? null : document;
    function preconnectAs(rel, href, crossOrigin) {
      var ownerDocument = globalDocument;
      if (ownerDocument && "string" === typeof href && href) {
        var limitedEscapedHref = escapeSelectorAttributeValueInsideDoubleQuotes(href);
        limitedEscapedHref = 'link[rel="' + rel + '"][href="' + limitedEscapedHref + '"]';
        "string" === typeof crossOrigin && (limitedEscapedHref += '[crossorigin="' + crossOrigin + '"]');
        preconnectsSet.has(limitedEscapedHref) || (preconnectsSet.add(limitedEscapedHref), rel = { rel, crossOrigin, href }, null === ownerDocument.querySelector(limitedEscapedHref) && (href = ownerDocument.createElement("link"), setInitialProperties(href, "link", rel), markNodeAsHoistable(href), ownerDocument.head.appendChild(href)));
      }
    }
    function prefetchDNS(href) {
      previousDispatcher.D(href);
      preconnectAs("dns-prefetch", href, null);
    }
    function preconnect(href, crossOrigin) {
      previousDispatcher.C(href, crossOrigin);
      preconnectAs("preconnect", href, crossOrigin);
    }
    function preload(href, as, options2) {
      previousDispatcher.L(href, as, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && href && as) {
        var preloadSelector = 'link[rel="preload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"]';
        "image" === as ? options2 && options2.imageSrcSet ? (preloadSelector += '[imagesrcset="' + escapeSelectorAttributeValueInsideDoubleQuotes(
          options2.imageSrcSet
        ) + '"]', "string" === typeof options2.imageSizes && (preloadSelector += '[imagesizes="' + escapeSelectorAttributeValueInsideDoubleQuotes(
          options2.imageSizes
        ) + '"]')) : preloadSelector += '[href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]' : preloadSelector += '[href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]';
        var key = preloadSelector;
        switch (as) {
          case "style":
            key = getStyleKey(href);
            break;
          case "script":
            key = getScriptKey(href);
        }
        if (!(preloadPropsMap.has(key) || (href = assign(
          {
            rel: "preload",
            href: "image" === as && options2 && options2.imageSrcSet ? void 0 : href,
            as
          },
          options2
        ), preloadPropsMap.set(key, href), null !== ownerDocument.querySelector(preloadSelector) || "style" === as && ownerDocument.querySelector(getStylesheetSelectorFromKey(key)) || "script" === as && ownerDocument.querySelector(getScriptSelectorFromKey(key))))) {
          var instance = ownerDocument.createElement("link");
          setInitialProperties(instance, "link", href);
          "style" === as && (instance[internalLoadPendingKey] = true, instance.onload = instance.onerror = function() {
            clearPendingLoadOnNode(instance);
          });
          markNodeAsHoistable(instance);
          ownerDocument.head.appendChild(instance);
        }
      }
    }
    function preloadModule(href, options2) {
      previousDispatcher.m(href, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && href) {
        var as = options2 && "string" === typeof options2.as ? options2.as : "script", preloadSelector = 'link[rel="modulepreload"][as="' + escapeSelectorAttributeValueInsideDoubleQuotes(as) + '"][href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"]', key = preloadSelector;
        switch (as) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            key = getScriptKey(href);
        }
        if (!preloadPropsMap.has(key) && (href = assign({ rel: "modulepreload", href }, options2), preloadPropsMap.set(key, href), null === ownerDocument.querySelector(preloadSelector))) {
          switch (as) {
            case "audioworklet":
            case "paintworklet":
            case "serviceworker":
            case "sharedworker":
            case "worker":
            case "script":
              if (ownerDocument.querySelector(getScriptSelectorFromKey(key)))
                return;
          }
          as = ownerDocument.createElement("link");
          setInitialProperties(as, "link", href);
          markNodeAsHoistable(as);
          ownerDocument.head.appendChild(as);
        }
      }
    }
    function preinitStyle(href, precedence, options2) {
      previousDispatcher.S(href, precedence, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && href) {
        var styles = getResourcesFromRoot(ownerDocument).hoistableStyles, key = getStyleKey(href);
        precedence = precedence || "default";
        var resource = styles.get(key);
        if (!resource) {
          var state = { loading: 0, preload: null };
          if (resource = ownerDocument.querySelector(
            getStylesheetSelectorFromKey(key)
          ))
            state.loading = 5;
          else {
            href = assign(
              { rel: "stylesheet", href, "data-precedence": precedence },
              options2
            );
            (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(href, options2);
            var link = resource = ownerDocument.createElement("link");
            markNodeAsHoistable(link);
            setInitialProperties(link, "link", href);
            link._p = new Promise(function(resolve, reject) {
              link.onload = resolve;
              link.onerror = reject;
            });
            link.addEventListener("load", function() {
              state.loading |= 1;
            });
            link.addEventListener("error", function() {
              state.loading |= 2;
            });
            state.loading |= 4;
            insertStylesheet(resource, precedence, ownerDocument);
          }
          resource = {
            type: "stylesheet",
            instance: resource,
            count: 1,
            state
          };
          styles.set(key, resource);
        }
      }
    }
    function preinitScript(src, options2) {
      previousDispatcher.X(src, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && src) {
        var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
        resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: true }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
          type: "script",
          instance: resource,
          count: 1,
          state: null
        }, scripts.set(key, resource));
      }
    }
    function preinitModuleScript(src, options2) {
      previousDispatcher.M(src, options2);
      var ownerDocument = globalDocument;
      if (ownerDocument && src) {
        var scripts = getResourcesFromRoot(ownerDocument).hoistableScripts, key = getScriptKey(src), resource = scripts.get(key);
        resource || (resource = ownerDocument.querySelector(getScriptSelectorFromKey(key)), resource || (src = assign({ src, async: true, type: "module" }, options2), (options2 = preloadPropsMap.get(key)) && adoptPreloadPropsForScript(src, options2), resource = ownerDocument.createElement("script"), markNodeAsHoistable(resource), setInitialProperties(resource, "link", src), ownerDocument.head.appendChild(resource)), resource = {
          type: "script",
          instance: resource,
          count: 1,
          state: null
        }, scripts.set(key, resource));
      }
    }
    function getResource(type, currentProps, pendingProps, currentResource) {
      var JSCompiler_inline_result = (JSCompiler_inline_result = rootInstanceStackCursor.current) ? getHoistableRoot(JSCompiler_inline_result) : null;
      if (!JSCompiler_inline_result) throw Error(formatProdErrorMessage(446));
      switch (type) {
        case "meta":
        case "title":
          return null;
        case "style":
          return "string" === typeof pendingProps.precedence && "string" === typeof pendingProps.href ? (pendingProps = getStyleKey(pendingProps.href), currentProps = getResourcesFromRoot(
            JSCompiler_inline_result
          ).hoistableStyles, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
            type: "style",
            instance: null,
            count: 0,
            state: null
          }, currentProps.set(pendingProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
        case "link":
          if ("stylesheet" === pendingProps.rel && "string" === typeof pendingProps.href && "string" === typeof pendingProps.precedence) {
            type = getStyleKey(pendingProps.href);
            var styles$268 = getResourcesFromRoot(
              JSCompiler_inline_result
            ).hoistableStyles, resource$269 = styles$268.get(type);
            resource$269 || (JSCompiler_inline_result = JSCompiler_inline_result.ownerDocument || JSCompiler_inline_result, resource$269 = {
              type: "stylesheet",
              instance: null,
              count: 0,
              state: { loading: 0, preload: null }
            }, styles$268.set(type, resource$269), (styles$268 = JSCompiler_inline_result.querySelector(
              getStylesheetSelectorFromKey(type)
            )) ? styles$268._p || (resource$269.instance = styles$268, resource$269.state.loading = 5) : (styles$268 = preloadPropsMap.get(type), styles$268 || (styles$268 = {
              rel: "preload",
              as: "style",
              href: pendingProps.href,
              crossOrigin: pendingProps.crossOrigin,
              integrity: pendingProps.integrity,
              media: pendingProps.media,
              hrefLang: pendingProps.hrefLang,
              referrerPolicy: pendingProps.referrerPolicy
            }, preloadPropsMap.set(type, styles$268)), preloadStylesheet(
              JSCompiler_inline_result,
              type,
              styles$268,
              resource$269.state
            )));
            if (currentProps && null === currentResource)
              throw Error(formatProdErrorMessage(528, ""));
            return resource$269;
          }
          if (currentProps && null !== currentResource)
            throw Error(formatProdErrorMessage(529, ""));
          return null;
        case "script":
          return currentProps = pendingProps.async, pendingProps = pendingProps.src, "string" === typeof pendingProps && currentProps && "function" !== typeof currentProps && "symbol" !== typeof currentProps ? (pendingProps = getScriptKey(pendingProps), currentProps = getResourcesFromRoot(
            JSCompiler_inline_result
          ).hoistableScripts, currentResource = currentProps.get(pendingProps), currentResource || (currentResource = {
            type: "script",
            instance: null,
            count: 0,
            state: null
          }, currentProps.set(pendingProps, currentResource)), currentResource) : { type: "void", instance: null, count: 0, state: null };
        default:
          throw Error(formatProdErrorMessage(444, type));
      }
    }
    function getStyleKey(href) {
      return 'href="' + escapeSelectorAttributeValueInsideDoubleQuotes(href) + '"';
    }
    function getStylesheetSelectorFromKey(key) {
      return 'link[rel="stylesheet"][' + key + "]";
    }
    function stylesheetPropsFromRawProps(rawProps) {
      return assign({}, rawProps, {
        "data-precedence": rawProps.precedence,
        precedence: null
      });
    }
    function preloadStylesheet(ownerDocument, key, preloadProps, state) {
      if (key = ownerDocument.querySelector(
        'link[rel="preload"][as="style"][' + key + "]"
      )) {
        if (true !== key[internalLoadPendingKey]) {
          state.loading = 1;
          return;
        }
      } else
        key = ownerDocument.createElement("link"), key[internalLoadPendingKey] = true, key.onload = key.onerror = clearPendingLoadOnNode.bind(null, key), setInitialProperties(key, "link", preloadProps), markNodeAsHoistable(key), ownerDocument.head.appendChild(key);
      state.preload = key;
      key.addEventListener("load", function() {
        return state.loading |= 1;
      });
      key.addEventListener("error", function() {
        return state.loading |= 2;
      });
    }
    function getScriptKey(src) {
      return '[src="' + escapeSelectorAttributeValueInsideDoubleQuotes(src) + '"]';
    }
    function getScriptSelectorFromKey(key) {
      return "script[async]" + key;
    }
    function acquireResource(hoistableRoot, resource, props) {
      resource.count++;
      if (null === resource.instance)
        switch (resource.type) {
          case "style":
            var instance = hoistableRoot.querySelector(
              'style[data-href~="' + escapeSelectorAttributeValueInsideDoubleQuotes(props.href) + '"]'
            );
            if (instance)
              return resource.instance = instance, markNodeAsHoistable(instance), instance;
            var styleProps = assign({}, props, {
              "data-href": props.href,
              "data-precedence": props.precedence,
              href: null,
              precedence: null
            });
            instance = (hoistableRoot.ownerDocument || hoistableRoot).createElement(
              "style"
            );
            markNodeAsHoistable(instance);
            setInitialProperties(instance, "style", styleProps);
            insertStylesheet(instance, props.precedence, hoistableRoot);
            return resource.instance = instance;
          case "stylesheet":
            styleProps = getStyleKey(props.href);
            var instance$274 = hoistableRoot.querySelector(
              getStylesheetSelectorFromKey(styleProps)
            );
            if (instance$274)
              return resource.state.loading |= 4, resource.instance = instance$274, markNodeAsHoistable(instance$274), instance$274;
            instance = stylesheetPropsFromRawProps(props);
            (styleProps = preloadPropsMap.get(styleProps)) && adoptPreloadPropsForStylesheet(instance, styleProps);
            instance$274 = (hoistableRoot.ownerDocument || hoistableRoot).createElement("link");
            markNodeAsHoistable(instance$274);
            var linkInstance = instance$274;
            linkInstance._p = new Promise(function(resolve, reject) {
              linkInstance.onload = resolve;
              linkInstance.onerror = reject;
            });
            setInitialProperties(instance$274, "link", instance);
            resource.state.loading |= 4;
            insertStylesheet(instance$274, props.precedence, hoistableRoot);
            return resource.instance = instance$274;
          case "script":
            instance$274 = getScriptKey(props.src);
            if (styleProps = hoistableRoot.querySelector(
              getScriptSelectorFromKey(instance$274)
            ))
              return resource.instance = styleProps, markNodeAsHoistable(styleProps), styleProps;
            instance = props;
            if (styleProps = preloadPropsMap.get(instance$274))
              instance = assign({}, props), adoptPreloadPropsForScript(instance, styleProps);
            hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
            styleProps = hoistableRoot.createElement("script");
            markNodeAsHoistable(styleProps);
            setInitialProperties(styleProps, "link", instance);
            hoistableRoot.head.appendChild(styleProps);
            return resource.instance = styleProps;
          case "void":
            return null;
          default:
            throw Error(formatProdErrorMessage(443, resource.type));
        }
      else
        "stylesheet" === resource.type && 0 === (resource.state.loading & 4) && (instance = resource.instance, resource.state.loading |= 4, insertStylesheet(instance, props.precedence, hoistableRoot));
      return resource.instance;
    }
    function insertStylesheet(instance, precedence, root2) {
      for (var nodes = root2.querySelectorAll(
        'link[rel="stylesheet"][data-precedence],style[data-precedence]'
      ), last = nodes.length ? nodes[nodes.length - 1] : null, prior = last, i = 0; i < nodes.length; i++) {
        var node = nodes[i];
        if (node.dataset.precedence === precedence) prior = node;
        else if (prior !== last) break;
      }
      prior ? prior.parentNode.insertBefore(instance, prior.nextSibling) : (precedence = 9 === root2.nodeType ? root2.head : root2, precedence.insertBefore(instance, precedence.firstChild));
    }
    function adoptPreloadPropsForStylesheet(stylesheetProps, preloadProps) {
      null == stylesheetProps.crossOrigin && (stylesheetProps.crossOrigin = preloadProps.crossOrigin);
      null == stylesheetProps.referrerPolicy && (stylesheetProps.referrerPolicy = preloadProps.referrerPolicy);
      null == stylesheetProps.title && (stylesheetProps.title = preloadProps.title);
    }
    function adoptPreloadPropsForScript(scriptProps, preloadProps) {
      null == scriptProps.crossOrigin && (scriptProps.crossOrigin = preloadProps.crossOrigin);
      null == scriptProps.referrerPolicy && (scriptProps.referrerPolicy = preloadProps.referrerPolicy);
      null == scriptProps.integrity && (scriptProps.integrity = preloadProps.integrity);
    }
    var tagCaches = null;
    function getHydratableHoistableCache(type, keyAttribute, ownerDocument) {
      if (null === tagCaches) {
        var cache = /* @__PURE__ */ new Map();
        var caches = tagCaches = /* @__PURE__ */ new Map();
        caches.set(ownerDocument, cache);
      } else
        caches = tagCaches, cache = caches.get(ownerDocument), cache || (cache = /* @__PURE__ */ new Map(), caches.set(ownerDocument, cache));
      if (cache.has(type)) return cache;
      cache.set(type, null);
      ownerDocument = ownerDocument.getElementsByTagName(type);
      for (caches = 0; caches < ownerDocument.length; caches++) {
        var node = ownerDocument[caches];
        if (!(node[internalHoistableMarker] || node[internalInstanceKey] || "link" === type && "stylesheet" === node.getAttribute("rel")) && "http://www.w3.org/2000/svg" !== node.namespaceURI) {
          var nodeKey = node.getAttribute(keyAttribute) || "";
          nodeKey = type + nodeKey;
          var existing = cache.get(nodeKey);
          existing ? existing.push(node) : cache.set(nodeKey, [node]);
        }
      }
      return cache;
    }
    function mountHoistable(hoistableRoot, type, instance) {
      hoistableRoot = hoistableRoot.ownerDocument || hoistableRoot;
      hoistableRoot.head.insertBefore(
        instance,
        "title" === type ? hoistableRoot.querySelector("head > title") : null
      );
    }
    function isHostHoistableType(type, props, hostContext) {
      if (1 === hostContext || null != props.itemProp) return false;
      switch (type) {
        case "meta":
        case "title":
          return true;
        case "style":
          if ("string" !== typeof props.precedence || "string" !== typeof props.href || "" === props.href)
            break;
          return true;
        case "link":
          if ("string" !== typeof props.rel || "string" !== typeof props.href || "" === props.href || props.onLoad || props.onError)
            break;
          switch (props.rel) {
            case "stylesheet":
              return type = props.disabled, "string" === typeof props.precedence && null == type;
            default:
              return true;
          }
        case "script":
          if (props.async && "function" !== typeof props.async && "symbol" !== typeof props.async && !props.onLoad && !props.onError && props.src && "string" === typeof props.src)
            return true;
      }
      return false;
    }
    function maySuspendCommit(type, props) {
      return "img" === type && null != props.src && "" !== props.src && null == props.onLoad && "lazy" !== props.loading;
    }
    function preloadResource(resource) {
      return "stylesheet" === resource.type && 0 === (resource.state.loading & 3) ? false : true;
    }
    function estimateImageBytes(instance) {
      return (instance.width || 100) * (instance.height || 100) * ("number" === typeof devicePixelRatio ? devicePixelRatio : 1) * 0.25;
    }
    function suspendInstance(state, instance) {
      "function" === typeof instance.decode && (state.imgCount++, instance.complete || (state.imgBytes += estimateImageBytes(instance), state.suspenseyImages.push(instance)), state = onUnsuspendImg.bind(state), instance.decode().then(state, state));
    }
    function suspendResource(state, hoistableRoot, resource, props) {
      if ("stylesheet" === resource.type && ("string" !== typeof props.media || false !== matchMedia(props.media).matches) && 0 === (resource.state.loading & 4)) {
        if (null === resource.instance) {
          var key = getStyleKey(props.href), instance = hoistableRoot.querySelector(
            getStylesheetSelectorFromKey(key)
          );
          if (instance) {
            hoistableRoot = instance._p;
            null !== hoistableRoot && "object" === typeof hoistableRoot && "function" === typeof hoistableRoot.then && (state.count++, state = onUnsuspend.bind(state), hoistableRoot.then(state, state));
            resource.state.loading |= 4;
            resource.instance = instance;
            markNodeAsHoistable(instance);
            return;
          }
          instance = hoistableRoot.ownerDocument || hoistableRoot;
          props = stylesheetPropsFromRawProps(props);
          (key = preloadPropsMap.get(key)) && adoptPreloadPropsForStylesheet(props, key);
          instance = instance.createElement("link");
          markNodeAsHoistable(instance);
          var linkInstance = instance;
          linkInstance._p = new Promise(function(resolve, reject) {
            linkInstance.onload = resolve;
            linkInstance.onerror = reject;
          });
          setInitialProperties(instance, "link", props);
          resource.instance = instance;
        }
        null === state.stylesheets && (state.stylesheets = /* @__PURE__ */ new Map());
        state.stylesheets.set(resource, hoistableRoot);
        (hoistableRoot = resource.state.preload) && 0 === (resource.state.loading & 3) && (state.count++, resource = onUnsuspend.bind(state), hoistableRoot.addEventListener("load", resource), hoistableRoot.addEventListener("error", resource));
      }
    }
    var estimatedBytesWithinLimit = 0;
    function waitForCommitToBeReady(state, timeoutOffset) {
      state.stylesheets && 0 === state.count && insertSuspendedStylesheets(state, state.stylesheets);
      return 0 < state.count || 0 < state.imgCount ? function(commit) {
        var stylesheetTimer = setTimeout(function() {
          state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets);
          if (state.unsuspend) {
            var unsuspend = state.unsuspend;
            state.unsuspend = null;
            unsuspend();
          }
        }, 6e4 + timeoutOffset);
        0 < state.imgBytes && 0 === estimatedBytesWithinLimit && (estimatedBytesWithinLimit = 62500 * estimateBandwidth());
        var imgTimer = setTimeout(
          function() {
            state.waitingForImages = false;
            if (0 === state.count && (state.stylesheets && insertSuspendedStylesheets(state, state.stylesheets), state.unsuspend)) {
              var unsuspend = state.unsuspend;
              state.unsuspend = null;
              unsuspend();
            }
          },
          (state.imgBytes > estimatedBytesWithinLimit ? 50 : 800) + timeoutOffset
        );
        state.unsuspend = commit;
        return function() {
          state.unsuspend = null;
          clearTimeout(stylesheetTimer);
          clearTimeout(imgTimer);
        };
      } : null;
    }
    function checkIfFullyUnsuspended(state) {
      if (0 === state.count && (0 === state.imgCount || !state.waitingForImages)) {
        if (state.stylesheets) insertSuspendedStylesheets(state, state.stylesheets);
        else if (state.unsuspend) {
          var unsuspend = state.unsuspend;
          state.unsuspend = null;
          unsuspend();
        }
      }
    }
    function onUnsuspend() {
      this.count--;
      checkIfFullyUnsuspended(this);
    }
    function onUnsuspendImg() {
      this.imgCount--;
      checkIfFullyUnsuspended(this);
    }
    var precedencesByRoot = null;
    function insertSuspendedStylesheets(state, resources) {
      state.stylesheets = null;
      null !== state.unsuspend && (state.count++, precedencesByRoot = /* @__PURE__ */ new Map(), resources.forEach(insertStylesheetIntoRoot, state), precedencesByRoot = null, onUnsuspend.call(state));
    }
    function insertStylesheetIntoRoot(root2, resource) {
      if (!(resource.state.loading & 4)) {
        var precedences = precedencesByRoot.get(root2);
        if (precedences) var last = precedences.get(null);
        else {
          precedences = /* @__PURE__ */ new Map();
          precedencesByRoot.set(root2, precedences);
          for (var nodes = root2.querySelectorAll(
            "link[data-precedence],style[data-precedence]"
          ), i = 0; i < nodes.length; i++) {
            var node = nodes[i];
            if ("LINK" === node.nodeName || "not all" !== node.getAttribute("media"))
              precedences.set(node.dataset.precedence, node), last = node;
          }
          last && precedences.set(null, last);
        }
        nodes = resource.instance;
        node = nodes.getAttribute("data-precedence");
        i = precedences.get(node) || last;
        i === last && precedences.set(null, nodes);
        precedences.set(node, nodes);
        this.count++;
        last = onUnsuspend.bind(this);
        nodes.addEventListener("load", last);
        nodes.addEventListener("error", last);
        i ? i.parentNode.insertBefore(nodes, i.nextSibling) : (root2 = 9 === root2.nodeType ? root2.head : root2, root2.insertBefore(nodes, root2.firstChild));
        resource.state.loading |= 4;
      }
    }
    var HostTransitionContext = {
      $$typeof: REACT_CONTEXT_TYPE,
      Provider: null,
      Consumer: null,
      _currentValue: sharedNotPendingObject,
      _currentValue2: sharedNotPendingObject,
      _threadCount: 0
    };
    function FiberRootNode(containerInfo, tag, hydrate, identifierPrefix, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator, formState) {
      this.tag = 1;
      this.containerInfo = containerInfo;
      this.pingCache = this.current = this.pendingChildren = null;
      this.timeoutHandle = -1;
      this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null;
      this.callbackPriority = 0;
      this.expirationTimes = createLaneMap(-1);
      this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0;
      this.entanglements = createLaneMap(0);
      this.hiddenUpdates = createLaneMap(null);
      this.identifierPrefix = identifierPrefix;
      this.onUncaughtError = onUncaughtError;
      this.onCaughtError = onCaughtError;
      this.onRecoverableError = onRecoverableError;
      this.pooledCache = null;
      this.pooledCacheLanes = 0;
      this.formState = formState;
      this.transitionTypes = null;
      this.incompleteTransitions = /* @__PURE__ */ new Map();
    }
    function createFiberRoot(containerInfo, tag, hydrate, initialChildren, hydrationCallbacks, isStrictMode, identifierPrefix, formState, onUncaughtError, onCaughtError, onRecoverableError, onDefaultTransitionIndicator) {
      containerInfo = new FiberRootNode(
        containerInfo,
        tag,
        hydrate,
        identifierPrefix,
        onUncaughtError,
        onCaughtError,
        onRecoverableError,
        onDefaultTransitionIndicator,
        formState
      );
      tag = 1;
      true === isStrictMode && (tag |= 24);
      isStrictMode = createFiberImplClass(3, null, null, tag);
      containerInfo.current = isStrictMode;
      isStrictMode.stateNode = containerInfo;
      tag = createCache();
      tag.refCount++;
      containerInfo.pooledCache = tag;
      tag.refCount++;
      isStrictMode.memoizedState = {
        element: initialChildren,
        isDehydrated: hydrate,
        cache: tag
      };
      initializeUpdateQueue(isStrictMode);
      return containerInfo;
    }
    function getContextForSubtree(parentComponent) {
      if (!parentComponent) return emptyContextObject;
      parentComponent = emptyContextObject;
      return parentComponent;
    }
    function updateContainerImpl(rootFiber, lane, element, container, parentComponent, callback) {
      parentComponent = getContextForSubtree(parentComponent);
      null === container.context ? container.context = parentComponent : container.pendingContext = parentComponent;
      container = createUpdate(lane);
      container.payload = { element };
      callback = void 0 === callback ? null : callback;
      null !== callback && (container.callback = callback);
      element = enqueueUpdate(rootFiber, container, lane);
      null !== element && (scheduleUpdateOnFiber(element, rootFiber, lane), entangleTransitions(element, rootFiber, lane));
    }
    function markRetryLaneImpl(fiber, retryLane) {
      fiber = fiber.memoizedState;
      if (null !== fiber && null !== fiber.dehydrated) {
        var a = fiber.retryLane;
        fiber.retryLane = 0 !== a && a < retryLane ? a : retryLane;
      }
    }
    function markRetryLaneIfNotHydrated(fiber, retryLane) {
      markRetryLaneImpl(fiber, retryLane);
      (fiber = fiber.alternate) && markRetryLaneImpl(fiber, retryLane);
    }
    function attemptContinuousHydration(fiber) {
      if (13 === fiber.tag || 31 === fiber.tag) {
        var root2 = enqueueConcurrentRenderForLane(fiber, 67108864);
        null !== root2 && scheduleUpdateOnFiber(root2, fiber, 67108864);
        markRetryLaneIfNotHydrated(fiber, 67108864);
      }
    }
    function attemptHydrationAtCurrentPriority(fiber) {
      if (13 === fiber.tag || 31 === fiber.tag) {
        var lane = requestUpdateLane();
        lane = getBumpedLaneForHydrationByLane(lane);
        var root2 = enqueueConcurrentRenderForLane(fiber, lane);
        null !== root2 && scheduleUpdateOnFiber(root2, fiber, lane);
        markRetryLaneIfNotHydrated(fiber, lane);
      }
    }
    var _enabled = true;
    function dispatchDiscreteEvent(domEventName, eventSystemFlags, container, nativeEvent) {
      var prevTransition = ReactSharedInternals.T;
      ReactSharedInternals.T = null;
      var previousPriority = ReactDOMSharedInternals.p;
      try {
        ReactDOMSharedInternals.p = 2, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
      } finally {
        ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
      }
    }
    function dispatchContinuousEvent(domEventName, eventSystemFlags, container, nativeEvent) {
      var prevTransition = ReactSharedInternals.T;
      ReactSharedInternals.T = null;
      var previousPriority = ReactDOMSharedInternals.p;
      try {
        ReactDOMSharedInternals.p = 8, dispatchEvent(domEventName, eventSystemFlags, container, nativeEvent);
      } finally {
        ReactDOMSharedInternals.p = previousPriority, ReactSharedInternals.T = prevTransition;
      }
    }
    function dispatchEvent(domEventName, eventSystemFlags, targetContainer, nativeEvent) {
      if (_enabled) {
        var blockedOn = findInstanceBlockingEvent(nativeEvent);
        if (null === blockedOn)
          dispatchEventForPluginEventSystem(
            domEventName,
            eventSystemFlags,
            nativeEvent,
            return_targetInst,
            targetContainer
          ), clearIfContinuousEvent(domEventName, nativeEvent);
        else if (queueIfContinuousEvent(
          blockedOn,
          domEventName,
          eventSystemFlags,
          targetContainer,
          nativeEvent
        ))
          nativeEvent.stopPropagation();
        else if (clearIfContinuousEvent(domEventName, nativeEvent), eventSystemFlags & 4 && -1 < discreteReplayableEvents.indexOf(domEventName)) {
          for (; null !== blockedOn; ) {
            var fiber = getInstanceFromNode(blockedOn);
            if (null !== fiber)
              switch (fiber.tag) {
                case 3:
                  fiber = fiber.stateNode;
                  if (fiber.current.memoizedState.isDehydrated) {
                    var lanes = getHighestPriorityLanes(fiber.pendingLanes);
                    if (0 !== lanes) {
                      var root2 = fiber;
                      root2.pendingLanes |= 2;
                      for (root2.entangledLanes |= 2; lanes; ) {
                        var lane = 1 << 31 - clz32(lanes);
                        root2.entanglements[1] |= lane;
                        lanes &= ~lane;
                      }
                      ensureRootIsScheduled(fiber);
                      0 === (executionContext & 6) && (workInProgressRootRenderTargetTime = now() + 500, flushSyncWorkAcrossRoots_impl(0, false));
                    }
                  }
                  break;
                case 31:
                case 13:
                  root2 = enqueueConcurrentRenderForLane(fiber, 2), null !== root2 && scheduleUpdateOnFiber(root2, fiber, 2), flushSyncWork$1(), markRetryLaneIfNotHydrated(fiber, 2);
              }
            fiber = findInstanceBlockingEvent(nativeEvent);
            null === fiber && dispatchEventForPluginEventSystem(
              domEventName,
              eventSystemFlags,
              nativeEvent,
              return_targetInst,
              targetContainer
            );
            if (fiber === blockedOn) break;
            blockedOn = fiber;
          }
          null !== blockedOn && nativeEvent.stopPropagation();
        } else
          dispatchEventForPluginEventSystem(
            domEventName,
            eventSystemFlags,
            nativeEvent,
            null,
            targetContainer
          );
      }
    }
    function findInstanceBlockingEvent(nativeEvent) {
      nativeEvent = getEventTarget(nativeEvent);
      return findInstanceBlockingTarget(nativeEvent);
    }
    var return_targetInst = null;
    function findInstanceBlockingTarget(targetNode) {
      return_targetInst = null;
      targetNode = getClosestInstanceFromNode(targetNode);
      if (null !== targetNode) {
        var nearestMounted = getNearestMountedFiber(targetNode);
        if (null === nearestMounted) targetNode = null;
        else {
          var tag = nearestMounted.tag;
          if (13 === tag) {
            targetNode = getSuspenseInstanceFromFiber(nearestMounted);
            if (null !== targetNode) return targetNode;
            targetNode = null;
          } else if (31 === tag) {
            targetNode = getActivityInstanceFromFiber(nearestMounted);
            if (null !== targetNode) return targetNode;
            targetNode = null;
          } else if (3 === tag) {
            if (nearestMounted.stateNode.current.memoizedState.isDehydrated)
              return 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
            targetNode = null;
          } else nearestMounted !== targetNode && (targetNode = null);
        }
      }
      return_targetInst = targetNode;
      return null;
    }
    function getEventPriority(domEventName) {
      switch (domEventName) {
        case "beforetoggle":
        case "cancel":
        case "click":
        case "close":
        case "contextmenu":
        case "copy":
        case "cut":
        case "auxclick":
        case "dblclick":
        case "dragend":
        case "dragstart":
        case "drop":
        case "focusin":
        case "focusout":
        case "input":
        case "invalid":
        case "keydown":
        case "keypress":
        case "keyup":
        case "mousedown":
        case "mouseup":
        case "paste":
        case "pause":
        case "play":
        case "pointercancel":
        case "pointerdown":
        case "pointerup":
        case "ratechange":
        case "reset":
        case "seeked":
        case "submit":
        case "toggle":
        case "touchcancel":
        case "touchend":
        case "touchstart":
        case "volumechange":
        case "change":
        case "selectionchange":
        case "textInput":
        case "compositionstart":
        case "compositionend":
        case "compositionupdate":
        case "beforeblur":
        case "afterblur":
        case "beforeinput":
        case "blur":
        case "fullscreenchange":
        case "fullscreenerror":
        case "focus":
        case "hashchange":
        case "popstate":
        case "select":
        case "selectstart":
          return 2;
        case "drag":
        case "dragenter":
        case "dragexit":
        case "dragleave":
        case "dragover":
        case "mousemove":
        case "mouseout":
        case "mouseover":
        case "pointermove":
        case "pointerout":
        case "pointerover":
        case "resize":
        case "scroll":
        case "touchmove":
        case "wheel":
        case "mouseenter":
        case "mouseleave":
        case "pointerenter":
        case "pointerleave":
          return 8;
        case "message":
          switch (getCurrentPriorityLevel()) {
            case ImmediatePriority:
              return 2;
            case UserBlockingPriority:
              return 8;
            case NormalPriority$1:
            case LowPriority:
              return 32;
            case IdlePriority:
              return 268435456;
            default:
              return 32;
          }
        default:
          return 32;
      }
    }
    var hasScheduledReplayAttempt = false;
    var queuedFocus = null;
    var queuedDrag = null;
    var queuedMouse = null;
    var queuedPointers = /* @__PURE__ */ new Map();
    var queuedPointerCaptures = /* @__PURE__ */ new Map();
    var queuedExplicitHydrationTargets = [];
    var discreteReplayableEvents = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
      " "
    );
    function clearIfContinuousEvent(domEventName, nativeEvent) {
      switch (domEventName) {
        case "focusin":
        case "focusout":
          queuedFocus = null;
          break;
        case "dragenter":
        case "dragleave":
          queuedDrag = null;
          break;
        case "mouseover":
        case "mouseout":
          queuedMouse = null;
          break;
        case "pointerover":
        case "pointerout":
          queuedPointers.delete(nativeEvent.pointerId);
          break;
        case "gotpointercapture":
        case "lostpointercapture":
          queuedPointerCaptures.delete(nativeEvent.pointerId);
      }
    }
    function accumulateOrCreateContinuousQueuedReplayableEvent(existingQueuedEvent, blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
      if (null === existingQueuedEvent || existingQueuedEvent.nativeEvent !== nativeEvent)
        return existingQueuedEvent = {
          blockedOn,
          domEventName,
          eventSystemFlags,
          nativeEvent,
          targetContainers: [targetContainer]
        }, null !== blockedOn && (blockedOn = getInstanceFromNode(blockedOn), null !== blockedOn && attemptContinuousHydration(blockedOn)), existingQueuedEvent;
      existingQueuedEvent.eventSystemFlags |= eventSystemFlags;
      blockedOn = existingQueuedEvent.targetContainers;
      null !== targetContainer && -1 === blockedOn.indexOf(targetContainer) && blockedOn.push(targetContainer);
      return existingQueuedEvent;
    }
    function queueIfContinuousEvent(blockedOn, domEventName, eventSystemFlags, targetContainer, nativeEvent) {
      switch (domEventName) {
        case "focusin":
          return queuedFocus = accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedFocus,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          ), true;
        case "dragenter":
          return queuedDrag = accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedDrag,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          ), true;
        case "mouseover":
          return queuedMouse = accumulateOrCreateContinuousQueuedReplayableEvent(
            queuedMouse,
            blockedOn,
            domEventName,
            eventSystemFlags,
            targetContainer,
            nativeEvent
          ), true;
        case "pointerover":
          var pointerId = nativeEvent.pointerId;
          queuedPointers.set(
            pointerId,
            accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedPointers.get(pointerId) || null,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            )
          );
          return true;
        case "gotpointercapture":
          return pointerId = nativeEvent.pointerId, queuedPointerCaptures.set(
            pointerId,
            accumulateOrCreateContinuousQueuedReplayableEvent(
              queuedPointerCaptures.get(pointerId) || null,
              blockedOn,
              domEventName,
              eventSystemFlags,
              targetContainer,
              nativeEvent
            )
          ), true;
      }
      return false;
    }
    function attemptExplicitHydrationTarget(queuedTarget) {
      var targetInst = getClosestInstanceFromNode(queuedTarget.target);
      if (null !== targetInst) {
        var nearestMounted = getNearestMountedFiber(targetInst);
        if (null !== nearestMounted) {
          if (targetInst = nearestMounted.tag, 13 === targetInst) {
            if (targetInst = getSuspenseInstanceFromFiber(nearestMounted), null !== targetInst) {
              queuedTarget.blockedOn = targetInst;
              runWithPriority(queuedTarget.priority, function() {
                attemptHydrationAtCurrentPriority(nearestMounted);
              });
              return;
            }
          } else if (31 === targetInst) {
            if (targetInst = getActivityInstanceFromFiber(nearestMounted), null !== targetInst) {
              queuedTarget.blockedOn = targetInst;
              runWithPriority(queuedTarget.priority, function() {
                attemptHydrationAtCurrentPriority(nearestMounted);
              });
              return;
            }
          } else if (3 === targetInst && nearestMounted.stateNode.current.memoizedState.isDehydrated) {
            queuedTarget.blockedOn = 3 === nearestMounted.tag ? nearestMounted.stateNode.containerInfo : null;
            return;
          }
        }
      }
      queuedTarget.blockedOn = null;
    }
    function attemptReplayContinuousQueuedEvent(queuedEvent) {
      if (null !== queuedEvent.blockedOn) return false;
      for (var targetContainers = queuedEvent.targetContainers; 0 < targetContainers.length; ) {
        var nextBlockedOn = findInstanceBlockingEvent(queuedEvent.nativeEvent);
        if (null === nextBlockedOn) {
          nextBlockedOn = queuedEvent.nativeEvent;
          var nativeEventClone = new nextBlockedOn.constructor(
            nextBlockedOn.type,
            nextBlockedOn
          );
          currentReplayingEvent = nativeEventClone;
          nextBlockedOn.target.dispatchEvent(nativeEventClone);
          currentReplayingEvent = null;
        } else
          return targetContainers = getInstanceFromNode(nextBlockedOn), null !== targetContainers && attemptContinuousHydration(targetContainers), queuedEvent.blockedOn = nextBlockedOn, false;
        targetContainers.shift();
      }
      return true;
    }
    function attemptReplayContinuousQueuedEventInMap(queuedEvent, key, map) {
      attemptReplayContinuousQueuedEvent(queuedEvent) && map.delete(key);
    }
    function replayUnblockedEvents() {
      hasScheduledReplayAttempt = false;
      null !== queuedFocus && attemptReplayContinuousQueuedEvent(queuedFocus) && (queuedFocus = null);
      null !== queuedDrag && attemptReplayContinuousQueuedEvent(queuedDrag) && (queuedDrag = null);
      null !== queuedMouse && attemptReplayContinuousQueuedEvent(queuedMouse) && (queuedMouse = null);
      queuedPointers.forEach(attemptReplayContinuousQueuedEventInMap);
      queuedPointerCaptures.forEach(attemptReplayContinuousQueuedEventInMap);
    }
    function scheduleCallbackIfUnblocked(queuedEvent, unblocked) {
      queuedEvent.blockedOn === unblocked && (queuedEvent.blockedOn = null, hasScheduledReplayAttempt || (hasScheduledReplayAttempt = true, Scheduler.unstable_scheduleCallback(
        Scheduler.unstable_NormalPriority,
        replayUnblockedEvents
      )));
    }
    var lastScheduledReplayQueue = null;
    function scheduleReplayQueueIfNeeded(formReplayingQueue) {
      lastScheduledReplayQueue !== formReplayingQueue && (lastScheduledReplayQueue = formReplayingQueue, Scheduler.unstable_scheduleCallback(
        Scheduler.unstable_NormalPriority,
        function() {
          lastScheduledReplayQueue === formReplayingQueue && (lastScheduledReplayQueue = null);
          for (var i = 0; i < formReplayingQueue.length; i += 3) {
            var form = formReplayingQueue[i], submitterOrAction = formReplayingQueue[i + 1], formData = formReplayingQueue[i + 2];
            if ("function" !== typeof submitterOrAction)
              if (null === findInstanceBlockingTarget(submitterOrAction || form))
                continue;
              else break;
            var formInst = getInstanceFromNode(form);
            null !== formInst && (formReplayingQueue.splice(i, 3), i -= 3, startHostTransition(
              formInst,
              {
                pending: true,
                data: formData,
                method: form.method,
                action: submitterOrAction
              },
              submitterOrAction,
              formData
            ));
          }
        }
      ));
    }
    function retryIfBlockedOn(unblocked) {
      function unblock(queuedEvent) {
        return scheduleCallbackIfUnblocked(queuedEvent, unblocked);
      }
      null !== queuedFocus && scheduleCallbackIfUnblocked(queuedFocus, unblocked);
      null !== queuedDrag && scheduleCallbackIfUnblocked(queuedDrag, unblocked);
      null !== queuedMouse && scheduleCallbackIfUnblocked(queuedMouse, unblocked);
      queuedPointers.forEach(unblock);
      queuedPointerCaptures.forEach(unblock);
      for (var i = 0; i < queuedExplicitHydrationTargets.length; i++) {
        var queuedTarget = queuedExplicitHydrationTargets[i];
        queuedTarget.blockedOn === unblocked && (queuedTarget.blockedOn = null);
      }
      for (; 0 < queuedExplicitHydrationTargets.length && (i = queuedExplicitHydrationTargets[0], null === i.blockedOn); )
        attemptExplicitHydrationTarget(i), null === i.blockedOn && queuedExplicitHydrationTargets.shift();
      i = (unblocked.ownerDocument || unblocked).$$reactFormReplay;
      if (null != i)
        for (queuedTarget = 0; queuedTarget < i.length; queuedTarget += 3) {
          var form = i[queuedTarget], submitterOrAction = i[queuedTarget + 1], formProps = form[internalPropsKey] || null;
          if ("function" === typeof submitterOrAction)
            formProps || scheduleReplayQueueIfNeeded(i);
          else if (formProps) {
            var action = null;
            if (submitterOrAction && submitterOrAction.hasAttribute("formAction"))
              if (form = submitterOrAction, formProps = submitterOrAction[internalPropsKey] || null)
                action = formProps.formAction;
              else {
                if (null !== findInstanceBlockingTarget(form)) continue;
              }
            else action = formProps.action;
            "function" === typeof action ? i[queuedTarget + 1] = action : (i.splice(queuedTarget, 3), queuedTarget -= 3);
            scheduleReplayQueueIfNeeded(i);
          }
        }
    }
    function defaultOnDefaultTransitionIndicator() {
      function handleNavigate(event) {
        event.canIntercept && "react-transition" === event.info && event.intercept({
          handler: function() {
            return new Promise(function(resolve) {
              return pendingResolve = resolve;
            });
          },
          focusReset: "manual",
          scroll: "manual"
        });
      }
      function handleNavigateComplete() {
        null !== pendingResolve && (pendingResolve(), pendingResolve = null);
        isCancelled || setTimeout(startFakeNavigation, 20);
      }
      function startFakeNavigation() {
        if (!isCancelled && !navigation.transition) {
          var currentEntry = navigation.currentEntry;
          currentEntry && null != currentEntry.url && navigation.navigate(currentEntry.url, {
            state: currentEntry.getState(),
            info: "react-transition",
            history: "replace"
          });
        }
      }
      if ("object" === typeof navigation) {
        var isCancelled = false, pendingResolve = null;
        navigation.addEventListener("navigate", handleNavigate);
        navigation.addEventListener("navigatesuccess", handleNavigateComplete);
        navigation.addEventListener("navigateerror", handleNavigateComplete);
        setTimeout(startFakeNavigation, 100);
        return function() {
          isCancelled = true;
          navigation.removeEventListener("navigate", handleNavigate);
          navigation.removeEventListener("navigatesuccess", handleNavigateComplete);
          navigation.removeEventListener("navigateerror", handleNavigateComplete);
          null !== pendingResolve && (pendingResolve(), pendingResolve = null);
        };
      }
    }
    function ReactDOMRoot(internalRoot) {
      this._internalRoot = internalRoot;
    }
    ReactDOMHydrationRoot.prototype.render = ReactDOMRoot.prototype.render = function(children) {
      var root2 = this._internalRoot;
      if (null === root2) throw Error(formatProdErrorMessage(409));
      var current = root2.current, lane = requestUpdateLane();
      updateContainerImpl(current, lane, children, root2, null, null);
    };
    ReactDOMHydrationRoot.prototype.unmount = ReactDOMRoot.prototype.unmount = function() {
      var root2 = this._internalRoot;
      if (null !== root2) {
        this._internalRoot = null;
        var container = root2.containerInfo;
        updateContainerImpl(root2.current, 2, null, root2, null, null);
        flushSyncWork$1();
        container[internalContainerInstanceKey] = null;
      }
    };
    function ReactDOMHydrationRoot(internalRoot) {
      this._internalRoot = internalRoot;
    }
    ReactDOMHydrationRoot.prototype.unstable_scheduleHydration = function(target) {
      if (target) {
        var updatePriority = resolveUpdatePriority();
        target = { blockedOn: null, target, priority: updatePriority };
        for (var i = 0; i < queuedExplicitHydrationTargets.length && 0 !== updatePriority && updatePriority < queuedExplicitHydrationTargets[i].priority; i++) ;
        queuedExplicitHydrationTargets.splice(i, 0, target);
        0 === i && attemptExplicitHydrationTarget(target);
      }
    };
    var isomorphicReactPackageVersion$jscomp$inline_2043 = React.version;
    if ("19.3.1" !== isomorphicReactPackageVersion$jscomp$inline_2043)
      throw Error(
        formatProdErrorMessage(
          527,
          isomorphicReactPackageVersion$jscomp$inline_2043,
          "19.3.1"
        )
      );
    ReactDOMSharedInternals.findDOMNode = function(componentOrElement) {
      var fiber = componentOrElement._reactInternals;
      if (void 0 === fiber) {
        if ("function" === typeof componentOrElement.render)
          throw Error(formatProdErrorMessage(188));
        componentOrElement = Object.keys(componentOrElement).join(",");
        throw Error(formatProdErrorMessage(268, componentOrElement));
      }
      componentOrElement = findCurrentFiberUsingSlowPath(fiber);
      componentOrElement = null !== componentOrElement ? findCurrentHostFiberImpl(componentOrElement) : null;
      componentOrElement = null === componentOrElement ? null : componentOrElement.stateNode;
      return componentOrElement;
    };
    var internals$jscomp$inline_2586 = {
      bundleType: 0,
      version: "19.3.1",
      rendererPackageName: "react-dom",
      currentDispatcherRef: ReactSharedInternals,
      reconcilerVersion: "19.3.1"
    };
    if ("undefined" !== typeof __REACT_DEVTOOLS_GLOBAL_HOOK__) {
      hook$jscomp$inline_2587 = __REACT_DEVTOOLS_GLOBAL_HOOK__;
      if (!hook$jscomp$inline_2587.isDisabled && hook$jscomp$inline_2587.supportsFiber)
        try {
          rendererID = hook$jscomp$inline_2587.inject(
            internals$jscomp$inline_2586
          ), injectedHook = hook$jscomp$inline_2587;
        } catch (err) {
        }
    }
    var hook$jscomp$inline_2587;
    exports.createRoot = function(container, options2) {
      if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
      var isStrictMode = false, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError;
      null !== options2 && void 0 !== options2 && (true === options2.unstable_strictMode && (isStrictMode = true), void 0 !== options2.identifierPrefix && (identifierPrefix = options2.identifierPrefix), void 0 !== options2.onUncaughtError && (onUncaughtError = options2.onUncaughtError), void 0 !== options2.onCaughtError && (onCaughtError = options2.onCaughtError), void 0 !== options2.onRecoverableError && (onRecoverableError = options2.onRecoverableError));
      options2 = createFiberRoot(
        container,
        1,
        false,
        null,
        null,
        isStrictMode,
        identifierPrefix,
        null,
        onUncaughtError,
        onCaughtError,
        onRecoverableError,
        defaultOnDefaultTransitionIndicator
      );
      container[internalContainerInstanceKey] = options2.current;
      listenToAllSupportedEvents(container);
      return new ReactDOMRoot(options2);
    };
    exports.hydrateRoot = function(container, initialChildren, options2) {
      if (!isValidContainer(container)) throw Error(formatProdErrorMessage(299));
      var isStrictMode = false, identifierPrefix = "", onUncaughtError = defaultOnUncaughtError, onCaughtError = defaultOnCaughtError, onRecoverableError = defaultOnRecoverableError, formState = null;
      null !== options2 && void 0 !== options2 && (true === options2.unstable_strictMode && (isStrictMode = true), void 0 !== options2.identifierPrefix && (identifierPrefix = options2.identifierPrefix), void 0 !== options2.onUncaughtError && (onUncaughtError = options2.onUncaughtError), void 0 !== options2.onCaughtError && (onCaughtError = options2.onCaughtError), void 0 !== options2.onRecoverableError && (onRecoverableError = options2.onRecoverableError), void 0 !== options2.formState && (formState = options2.formState));
      initialChildren = createFiberRoot(
        container,
        1,
        true,
        initialChildren,
        null != options2 ? options2 : null,
        isStrictMode,
        identifierPrefix,
        formState,
        onUncaughtError,
        onCaughtError,
        onRecoverableError,
        defaultOnDefaultTransitionIndicator
      );
      initialChildren.context = getContextForSubtree(null);
      options2 = initialChildren.current;
      isStrictMode = requestUpdateLane();
      isStrictMode = getBumpedLaneForHydrationByLane(isStrictMode);
      identifierPrefix = createUpdate(isStrictMode);
      identifierPrefix.callback = null;
      enqueueUpdate(options2, identifierPrefix, isStrictMode);
      options2 = isStrictMode;
      initialChildren.current.lanes = options2;
      markRootUpdated$1(initialChildren, options2);
      ensureRootIsScheduled(initialChildren);
      container[internalContainerInstanceKey] = initialChildren.current;
      listenToAllSupportedEvents(container);
      return new ReactDOMHydrationRoot(initialChildren);
    };
    exports.version = "19.3.1";
  }
});

// node_modules/react-dom/client.js
var require_client = __commonJS({
  "node_modules/react-dom/client.js"(exports, module) {
    "use strict";
    function checkDCE() {
      if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ === "undefined" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE !== "function") {
        return;
      }
      if (false) {
        throw new Error("^_^");
      }
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(checkDCE);
      } catch (err) {
        console.error(err);
      }
    }
    if (true) {
      checkDCE();
      module.exports = require_react_dom_client_production();
    } else {
      module.exports = null;
    }
  }
});

// node_modules/react/cjs/react-jsx-runtime.production.js
var require_react_jsx_runtime_production = __commonJS({
  "node_modules/react/cjs/react-jsx-runtime.production.js"(exports) {
    "use strict";
    var REACT_ELEMENT_TYPE = Symbol.for("react.transitional.element");
    var REACT_FRAGMENT_TYPE = Symbol.for("react.fragment");
    function jsxProd(type, config, maybeKey) {
      var key = null;
      void 0 !== maybeKey && (key = "" + maybeKey);
      void 0 !== config.key && (key = "" + config.key);
      if ("key" in config) {
        maybeKey = {};
        for (var propName in config)
          "key" !== propName && (maybeKey[propName] = config[propName]);
      } else maybeKey = config;
      config = maybeKey.ref;
      return {
        $$typeof: REACT_ELEMENT_TYPE,
        type,
        key,
        ref: void 0 !== config ? config : null,
        props: maybeKey
      };
    }
    exports.Fragment = REACT_FRAGMENT_TYPE;
    exports.jsx = jsxProd;
    exports.jsxs = jsxProd;
  }
});

// node_modules/react/jsx-runtime.js
var require_jsx_runtime = __commonJS({
  "node_modules/react/jsx-runtime.js"(exports, module) {
    "use strict";
    if (true) {
      module.exports = require_react_jsx_runtime_production();
    } else {
      module.exports = null;
    }
  }
});

// preview/main.jsx
var import_react8 = __toESM(require_react(), 1);
var import_client = __toESM(require_client(), 1);

// preview/sdk-stub.jsx
var import_react = __toESM(require_react(), 1);
var import_jsx_runtime = __toESM(require_jsx_runtime(), 1);
var ROUTES_AREA = "routes";
var SIDEBAR_NAV_AREA = "sidebar.nav";
var PALETTE_AREA = "palette";
var SETTINGS_PLUGINS_AREA = "settings.plugins";
function Button({ variant = "default", size, className, ...p }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: `stub-btn stub-${variant} ${className ?? ""}`, ...p });
}
function SegmentedControl({ options, value, onChange, disabled }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "stub-seg", role: "radiogroup", children: options.map((o) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", role: "radio", disabled, "aria-checked": o.id === value, "data-id": o.id, onClick: () => onChange(o.id), children: o.label }, o.id)) });
}
function Switch({ checked, onCheckedChange, ...p }) {
  return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", role: "switch", className: "stub-switch", "aria-checked": !!checked, onClick: () => onCheckedChange(!checked), ...p, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("i", {}) });
}
var subs = /* @__PURE__ */ new Set();
var mode = new URLSearchParams(location.search).get("theme") === "light" ? "light" : "dark";
var setMode = (m) => {
  mode = m;
  document.documentElement.dataset.theme = m;
  subs.forEach((f) => f());
};
document.documentElement.dataset.theme = mode;
var useTheme = () => ({ resolvedMode: (0, import_react.useSyncExternalStore)((f) => {
  subs.add(f);
  return () => subs.delete(f);
}, () => mode) });
var host = {
  opened: [],
  navigate: (path) => {
    location.hash = "#" + path;
  },
  openSession: async (id) => {
    host.opened.push(id);
    document.documentElement.dataset.opened = id;
  }
};

// src/store.js
var import_react2 = __toESM(require_react(), 1);

// src/settings.js
var DATASETS = [
  { id: "skills", name: "Skills & memories", blurb: "What the agent has learned: every skill and memory, filed by purpose." },
  { id: "sessions", name: "Sessions", blurb: "Every stored conversation: where it ran, which model, how big." },
  { id: "tools", name: "Tool calls", blurb: "Each tool the agent used: how often, how recently, how often it failed." },
  { id: "traces", name: "Event traces", blurb: "Recent sessions step by step: ask, tool call, result." }
];
var ARRANGE = {
  skills: {
    rings: [["purpose", "Purpose \u2192 family \u2192 origin"], ["origin", "Origin \u2192 purpose \u2192 family"]],
    lenses: [["path", "Rings"], ["purpose", "Purposes"], ["origin", "Origin"], ["declared", "Declared vs loaded"], ["time", "Time"], ["use", "Use"]]
  },
  sessions: {
    rings: [["source", "Source \u2192 model \u2192 week"], ["model", "Model \u2192 source \u2192 week"], ["week", "Week \u2192 source \u2192 model"]],
    lenses: [["path", "Rings"], ["source", "Source"], ["model", "Model"], ["lineage", "Lineage"], ["trouble", "Trouble"], ["time", "Time"], ["size", "Size"], ["tokens", "Tokens"], ["cost", "Cost"]]
  },
  tools: {
    rings: [["toolset", "Toolset \u2192 use \u2192 failures"], ["use", "Use \u2192 toolset \u2192 failures"], ["health", "Failures \u2192 toolset \u2192 use"]],
    lenses: [["path", "Rings"], ["toolset", "Toolset"], ["use", "Use"], ["health", "Failures"], ["recency", "Recency"], ["reach", "Reach"]]
  },
  traces: {
    rings: [["session", "Session \u2192 turn \u2192 kind"], ["kind", "Kind \u2192 session \u2192 turn"]],
    lenses: [["path", "Rings"], ["session", "Session"], ["kind", "Kind"], ["outcome", "Outcome"]]
  }
};
var lensOptions = (id, rings) => ARRANGE[id].lenses.filter(([l]) => l !== rings);
var WINDOWS = [["7", "7 days"], ["30", "30 days"], ["90", "90 days"], ["all", "All time"]];
var REFRESH = [["0", "Off"], ["10", "10 s"], ["20", "20 s"], ["60", "1 min"]];
var DEFAULTS = Object.freeze({
  version: 1,
  onboarded: false,
  datasets: { skills: true, sessions: true, tools: true, traces: true },
  arrange: { skills: { rings: "purpose", lens: "path" }, sessions: { rings: "source", lens: "path" }, tools: { rings: "toolset", lens: "path" }, traces: { rings: "session", lens: "path" } },
  window: "30",
  include: { subagent: false, cron: false, hidden: false },
  previews: false,
  pulse: true,
  refresh: "20",
  theme: "app",
  density: "comfortable"
});
var oneOf = (v, list, d) => list.includes(v) ? v : d;
function normalize(raw) {
  const s = raw && typeof raw === "object" ? raw : {}, D = DEFAULTS, out = { version: 1, onboarded: !!s.onboarded };
  out.datasets = Object.fromEntries(DATASETS.map(({ id }) => [id, !!(s.datasets?.[id] ?? D.datasets[id])]));
  if (!Object.values(out.datasets).some(Boolean)) out.datasets.skills = true;
  out.arrange = Object.fromEntries(DATASETS.map(({ id }) => [id, {
    rings: oneOf(s.arrange?.[id]?.rings, ARRANGE[id].rings.map((r) => r[0]), D.arrange[id].rings),
    lens: oneOf(s.arrange?.[id]?.lens, ARRANGE[id].lenses.map((r) => r[0]), D.arrange[id].lens)
  }]));
  out.window = oneOf(String(s.window ?? ""), WINDOWS.map((w) => w[0]), D.window);
  out.include = { subagent: !!s.include?.subagent, cron: !!s.include?.cron, hidden: !!s.include?.hidden };
  out.previews = s.previews === "results" || s.previews === "failures" ? s.previews : !!s.previews;
  out.pulse = s.pulse == null ? D.pulse : !!s.pulse;
  out.refresh = oneOf(String(s.refresh ?? ""), REFRESH.map((r) => r[0]), D.refresh);
  out.theme = oneOf(s.theme, ["app", "dark", "light"], D.theme);
  out.density = oneOf(s.density, ["comfortable", "compact"], D.density);
  return out;
}
var shownDatasets = (s) => DATASETS.filter((d) => s.datasets[d.id]);
var lensFor = (s, id) => {
  const a = s.arrange[id];
  return a.lens === a.rings ? "path" : a.lens;
};
var modeOf = (s, appMode) => s.theme === "app" ? appMode === "light" ? "light" : "dark" : s.theme;
var refreshMs = (s) => Number(s.refresh) * 1e3;
var layoutOf = (s) => s.density === "compact" ? { rows: 9, spacing: 12, minR: 200 } : { rows: 6, spacing: 15, minR: 240 };
function pathFor(id, s, extra = {}) {
  if (id === "skills") return "/graph";
  if (id === "links") {
    const l = new URLSearchParams();
    l.set("days", s.window === "all" ? "0" : s.window);
    const i = Object.entries(s.include).filter(([, v]) => v).map(([k]) => k);
    if (i.length) l.set("include", i.join(","));
    return `/links?${l}`;
  }
  const q = new URLSearchParams();
  q.set("days", s.window === "all" ? "0" : s.window);
  const inc = Object.entries(s.include).filter(([, v]) => v).map(([k]) => k);
  if (inc.length) q.set("include", inc.join(","));
  if (id !== "sessions" && s.previews === true) q.set("previews", "1");
  if (id === "traces" && (s.previews === "results" || s.previews === "failures")) q.set("previews", s.previews);
  if (id === "sessions") q.set("limit", "5000");
  if (id === "traces" && extra.session) q.set("session", extra.session);
  return `/${id}?${q}`;
}

// src/store.js
var ctx = null;
var snap = { settings: normalize(null), setup: false };
var subs2 = /* @__PURE__ */ new Set();
var emit = (next) => {
  snap = { ...snap, ...next };
  subs2.forEach((f) => f());
};
var read = (k, d) => {
  try {
    const v = ctx?.storage?.get(k, d);
    return v === void 0 ? d : v;
  } catch {
    return d;
  }
};
var write = (k, v) => {
  try {
    ctx?.storage?.set(k, v);
  } catch {
  }
};
function init(c) {
  ctx = c;
  snap = { settings: normalize(read("settings", null)), setup: false };
  subs2.forEach((f) => f());
}
function saveSettings(next) {
  const settings = normalize(next);
  write("settings", settings);
  emit({ settings });
}
function resetSettings() {
  try {
    ctx?.storage?.remove("settings");
  } catch {
  }
  emit({ settings: normalize(null) });
}
var openSetup = () => emit({ setup: true });
var closeSetup = () => emit({ setup: false });
var useStore = () => (0, import_react2.useSyncExternalStore)((f) => {
  subs2.add(f);
  return () => subs2.delete(f);
}, () => snap, () => snap);
var recall = (k, d) => read(k, d);
var remember = (k, v) => write(k, v);
var rest = (path, onProgress) => ctx?.restStream && onProgress ? ctx.restStream(path, onProgress) : ctx?.rest ? ctx.rest(path) : Promise.reject(new Error("no host"));

// assets/fonts/ArchivoBlack-Regular.woff2
var ArchivoBlack_Regular_default = "data:font/woff2;base64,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";

// assets/fonts/IBMPlexMono-Regular.woff2
var IBMPlexMono_Regular_default = "data:font/woff2;base64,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";

// assets/fonts/InstrumentSans-Regular.woff2
var InstrumentSans_Regular_default = "data:font/woff2;base64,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";

// assets/fonts/InstrumentSans-Bold.woff2
var InstrumentSans_Bold_default = "data:font/woff2;base64,d09GMgABAAAAADhcABAAAAAAfdQAADf9AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGoIAG/0AHIEeBmA/U1RBVFoAhBgRCArjIM49ATYCJAOGVAuDLAAEIAWFCAcgDAcbsXAV7NgjoDuAcymsXT4KafZmdSARBUWW/f85QY4xGrMOpDL7Fy6Fq1Rqomzy0v3Mphd5syjDy1SFxJYqT9I4xGJkxfRt332pY5Uuk2lBDJftrSKmnVhOMA94Tvv9Av+QfjO8I5HIMUdo7JNcHr5fez337Q8SahwfYzNxBEJHqY6vriMFqDq+vMPz2/w/F1EEETEaFQttkGhpoa9YKKgooM7EAkRd2CuXxnMuvot2ezFX7Z9zpVu/9kWV8vz/j/Fr33NRz3hodFNtNFanBFYnEV1C9JE+bep/AfBwrjBnXNRLOOLg9ohCSjQRq///N637YjrjyWZF63xFap4RMeqkQlWAQM6R3VSUCocRj41nR7B5arP6w2lnTnu47Te7+VH03VfEmPb0zLR40lGb7ggRIgokjntRQLlCAVVQCEN0kdIjO1rn0DpDKcvxBc86DPzz+8kOb3+TKSIajGIRTKXd/GcDaEATK6N+fF79VwUPdXInD/ZS+uBFOmkwGey+3Nv09pGrL2iQgAIA/vdLP6P/uEcO+Y2cUpecVHJSGSBDG41RAsRGxq0nab5vH7/psuX0/i05oudXKle7nVRyjJsC3QwjjN/a3M5y1uZfgzZmuggsQIsWJoyHbYALIFi2cP9/nb7re87X+VIZ7SIOy8etSBvw2a+uXqL39AKy9MGKCwqx7E8u23JSIJoASEkWlZ0UgCbAkWCYe7psHYa55w/zVP9tOtu7127WlJXuOclaPxd/8QQHDr+2JFjVoAwmMlxcgkMVdPXkK+ZrybKs/74T7f1yOtZB7s+295c5gjHGGCGEeAhhQjoum6aXcrUpCWBbgbUQ8iJUQW7zT92hC0Al4BmQhIKgQDACQIJEgBBEgcRIAklDBaGjgzAJQSRkIHJqEC0YRK8QxKAYxKgCxMICUq0GpFYTSLNmkFYOEKdOCBtsgHDKKQjnnAcJgJKASkRJz8wMguLk0sGt04ZtX8oLBlRiUPpfQBqGQJDmmE/bRMuueXDZ5IlMehwE2BYbgti4+fx1wN08N0ECDhIgX1GAuHFpjARvwIuDIaEdgqGs7gfU7lr3ZFSYsh3NVf6MJMqYUpm29GRnHrSXB75DmtCpvbpftIs+RXohCUg70oHsQg57ZnrSPXd63vD83VTi1eZ1yOsdryWvr1FAhKC0KDvKgepC9aDGURdQT1CvvHHefG+Jt9a7xnvY+5b3Xe9lKxKNQyvRJnQP+gj6X1sEho0RYMow9ZgNmAOYacw5zI27378XmB9tf9uxPnIfh8+kzzOfZUcYNhOrxJqxG7CT2CnsE+wrXy9fvG+0r9I339fh2+d7zPcd3yVcNG4Cdxp3F/cE96Nr2Z3gl+mn9DP47fF75PctPgSvxOfjS/Br8RvwR/DT+Lfwz/yZ/o3+zNwEEJKYkeLSjeANwwPWeMEFlEBBTgwVDqMw7ytWjB/SV8JLlskfDVeY7CkQiUmicg6VeBpUk+nAUtSGtAzdFCXKZDEbpkrDYn39bNXqcdi1EXJYQ2adQbANtimyYzLlRnYEZmMmVJg0xeago+qd9Lpmb5nhcM45HS64zG06RkppIS0tqiN56F56uxoFoTEMnHXKYWLQHS+yZvKIgsp3F5JLxabqQPMEFdcbtCHOo3uJBF8OyHePxXIZxQIQZfRYgMgv0QwobVZU5M1ru3h1i8g/AkWkW2HqM3HkGDUHzuM78Ql1MGg8rgGv1Um4FgBuGzsIokg0mgFzhBh9Sz0PkQAavw6r1M+yyE8dC5nQ0vO2URzMg45Vp1r15/uhMI7q0aQUaT5GgVOMKWR9J2czL/bResGt5JVsTfFN1S81UyfyaBbhcfqcf6PQg04I1q4EaIS7aX8h+DkiwFPfdy6MIIz/x3/x6/wiIefNf1rSFj6Vi8zeAEjWKCuO59ECjxEtwpBYZsqP84BjoUK6QpZCPld+8ZDDSofVuBpcEy7Muki/TrvHus+KaJHMMWbClmAcYRWQvLrBIJvKgculEEBJ5uaKJGoM1ik1WGjz7pSPZ328TLwWwG2Td0w+lMENdprs9q7HZISzn3NAeFBqSGSMc4KTotHeMBocdstt1u9yrvIuPgoWFL+7kuzIQMUD1fc1EUSFn6xIttZ1nUS9ZIP9RonLwN6QzdiNc3fK9jzToPyEawpK29aiQ6z1TF5JQLFnVydVAcVM0YkeW5wNAoeb1W6dU4EAkQcWoaw/jiMfU6/3u23Jquxc8UTj8nTW9m07d4hO9KQRm/2LDDgcFB+SoZRon7M10Pby4JaTrM9yjvI2PjqTHCjeqz6z4eObKtuK4rhAgQUJzWduZT3PSX2ULUCZqF/U3DhhHrYTSSu/UIa1umNNcCRKpH3IMMO8iiqj2USbC11+2gjPhqQN0gUa0eCNWI2COREkL0zSnDhVs9qyCWd1nugNJDuOkAAkIbzNFzifOE6LWaqbUWp1K4UUWalrqgTNASLwPmD9C6fhRnWwdjCuhBVmqxCUmiHd2XGAFFCA/sSUZ2tD5oIDjuq+JTTqt+6/G8oIYpQxQY0DE+pJ9W01XkXAvlZOB5AJwF4Q2pjdrOvVJbRJxrBWJZ3VqmIL7Qgxp3O962nbpEUtTE9LwqK8Cqpc1i7fe97tKOPvKuOg1nnqdC8AaTfe5/Ca0ym4FwuWQ17pA4Psl+soReCBpMH7xIHi4JEHUnCH0LcPk4cBuOSGrd3iYgDX1ycCiJMT4CS5LTsUN1dVkwa6l6rmW7Wj7ungOsacxzpMWRS54OdVJbl5S4cLd4TBUce8NwvTtERdHtH4jletFWafo51nX2QQxIg0UMrqBGFqlRlyVmwAQDNsPx4ucL1WeKuQkTBrIYZJNJ11JQJbSjIoY9bbNV3spPGMoKtA0JKY9zIZptwjcE+rZOEc7+p/cW9IMfsxzKjXImcMoALDFE3EtvqUVZfb3kxVWzZFQVzHLdVfcRXy3DpWdbIZ+n2+jlh3800wzqDjEH9Fs2/xhe3p8JYFboM477a3gmffjwuXKwHMYxeyo5jRXFhZjh0LYN9z0dUn9e9oDW1k1g6lW2tVM8IZ9AYwgpsjzVNE5CdswfpWKN4GIAhNAIUMHUUITcU1jcH8GgFK0MohEEHSUBwlDqGIAnJIGsEmVKKbJTEj0siigjLypDzAmyAQqyVYmErRjMLti0Qx+377ifFdTjW9FUyWN4QWIFEAyswT+SZAZQKUXBdhxucR/O/8tljQb0M+q/Kc9TvBD2QhwhzHPMOqF8+F6CSOIbzYyPOQ1QX6Ip3C01iGyFo/AApO0gJIJ2Jfw91hHj/xTT+ReeaT56y+MPCSwwia9qmWALxQVA+z5HcU8pWNrbE/BGW+wmaAX+IH5W+32A9juW7HOpjPBa8tULc+YQxY7fRQlGE7rO7rFUnGgu92QcIK88Tvy4CXIffPiRLONz1Pe57x3MED8oKK0FdUrqqYbdFVvxG9fW4qbTBjsADg7rsx4rbg+aIJygztHxizUUOsNc5czMymb+xX3IGP3Fg+Xn7Go19zlvGwiqy1276CQ/0/LjuDDklLKcerdje83jL9XCXrBzmjeR/eu/xg8qPJT66/mC3Y+t/5d28k72QzikeqX2hGjURbz8W+S0uqmnOTBVeLKrT1uHe8twc2dQSroluzIiFchjSWktmyKxlR/UYv5ZM1b/Z9YhX3McGR5PjX7X9ury7A+9WenwsAnZSB7YVpm/AIgsKrKm+4iJ5Howh2RflwPm8E5hWeioOSDN2frrhc89tqije414l+mguedtCMqpqRu1CrpKccnLXV6q4FEBFNeJT0qILsVzGnU9gLLvNXgFcpuGlByojwYsPngtAqCXWGNup5+l4adM2BsWVtscdwf2ArFDFP/ZYDtkIeFwmhXISx98mO6SR6sHhbedpVtUI9sFi1zRbONtvnue5x6rC8nGDZbDEAikEDGXgUy4Jt+/KQbceIpGCBusBcQQAiOOByk5x+4wl1adWyz3YFDttnxy8QEA1aCDmoclYN6EWPABZ1Zi/wYLIIB2XBuydGoOmMMFXBCbUpyvIV4pgHfnsB7qCBkPdVxkcEWY1k8LKsqg8EhCyBQwSlFJhp5UtbUaq0wbhjrfy7uanI+/cDXsGo7r8wgNJTjes1BFqsJG0MUx+pr4khULQZWiTrTF1+JJmfwtCQJaorg5WVsWBhdW1tZxBFyUAVIA2TJAcpq5yAkA+RukgdLIaF00ZAcDA1NQQLTSXpkvWxEAUIHuEK61pNVwaqii3T9MDIQDdS8SZLNdVgiWoLUXruz5tBpTimsLWY8AJShUlUsAMmJzzRmrrWRND8AG04jKXnUM0x0wRJdP130tAKLYbMtBd6xU66DBIBSZgCEoiSd+pCzRM00RiL6j2Kz4Z3RCQ3yJUUSthLI4D0LL2ABfJwIpHJ6yaNGklsyMdK3dSOlV7WJdEZqcdk6YVaDC02I8RowTSIGho6SBQqpiYDjw8EgQMmMHH4BFPCaWS+NIW0mtp0tVlpra8rd1vSUhZoklCNiBrzjfCrofTGCjYpitg7VXapjUJOouYteFYj4DQ1RRSuCMU6FAxBeKpJsy/IL2sMp6HoFgOUBclJ4QEuBSlanFBOyUA5GRwuJYSTiy9VQz5wamnT7HXablMlGobaUJs0KUFhpChI9/wEFAI9/EVDCVfDML7z5tJnA+2yLcMutmhRo9o6i4+dikpEiZwoSk3hnoLZy+kQJHEdVWS5NZycOml8sjlVQUgkoc0P1Gyv/Zdke/EmufcivqSKIfaflgsM0Vs6DixAhwDhQCUmzJ64DsshyolUoJoqgZCqjpJHNNWxcjcrW79iIu/fXc+gQOKGkbq26acOJ6JPxUppgikYMoBN5JYoMrhF7XMHUvD6+qnsJu3IpUpo6kJbithjA+lGhU7oQGJuVNXheiJfIxBkxUaowgYEn6pMrSUChWDD1mMC5Ku0mihW7xwLvQRVj+0OLYD37Ca6OrrWrk3xBpUoJPmcUgCUl0kCQi0beWnEFl9Uc931Qkrawm5rQI2khAkDWjozQrzJhrM6YiHrMW3tFpMFBHmcqN2iMougjn5iFIKR6ZRATYFjI8CTqi4g0PXb7CMYNeKJRFpPSSFhfrE0ZjqZttJrt4bwVjn8BOGnBmnW8Uoi5kN1cqCfetMH4vEJoKb70Y+5Ym6qS0VUl4HdqeosHWvqVmoZ8oJGFKwCKVgBYxUcdxgsHmm7xyJyT4tpLJojUYLJLCmkfZam78MhXWNLd7btilmjly6IJK8YqNeYtsICpw7uI8cro1R/KG/uoi0bkJQmDOHanEgmJbMsp6beKF5zQbGNnTmOxPnh+Gl0VbfanKjEErUdyMLFVbXgYLq+mIpjkmmcChkULayYPi3ZHy8y0Jar/juKnihpl/3xAy+HEoUD1YDrKq1oymEQdlQ1KUCrrWzJ2eojRkzzsXNQbhjUptYeYXG06DMmG43qw2IaEFWl5BdCZjnAdqpBwfq6FxbVzTog8SKh/pEbbFpk4dJ4PAeL5VS3dvLSPWwc6kzo7vsIDbQGvp1XUcAnjK4FVYOW8jyGhK6zErc8SzhGebxuuW351bbpdIWxIQmTME0f5QFofCdtj5ic1k7G4YlKOItTDSnR+amqshKrJr91OKWVaHc+pxt42ek8WLBsp45Omm9bRRlsw/VsnByvESOjWHlm1a1yRVdoIYGlwJnXLteVvJzpL7qHqK86TV3aJFyiRo7O6gh7JC0xKpXTqhFSo0RUkm5Z1UHS6MUHKF1RXHKgUg/GdL4lBN2mePdu7Ea6adLQ5U3WF+TRjFIs1xJCk4E+Ny+BqSrIOFZ3eAMusTBp8ogkmPxhtimKAKthmjlviKyE9RrVP0JI3kdzPG553eX4yiNQJ7IoNx4ZUJzwoPjzkeOUf0S04hpt+cbfU+CVCa500HuU4yKkRDlLCqR3autx87/sp248SS84/BztR77LcJIIeR+TRaEH+qXf5gdhidFMT0K/s546jtDCblIQryGmKmnVpngClDTZJJaqbd9TwGh4CjQqiLWj5JovWSmIDfTc93RCSY10CUhcyMeORWZDhVdkJptBo7OMNbX8SIJ3bBpBQAtExBJV9YgOxcsMXgkf6ZRwTCbmk+MGgCIJXQYOa4P1bEIBJDxWzNBT9dSonCc5T4gJHYMwPg1+t4sOpKne2nGX20sAUEFcI0QS3Q964iunTpM/iSi0YhWO+AFPXCe4egIVoi6YEO3LV9CUy6buVhaTiioouvUIzKWCm7ucASYySS55OkFVT+U4h2ipbjDVtGgNzLPcm9ISLps7c6MybuMFc0FcU6HbigIOGNnu2oW6IGXtFN0aC//oro+sSeSpQX0oOxOR+sFXlZJUQs4n2hbJbV8BbNQ8zLAgXQpHS9sYeS2VQItioeLs16aFUUiiPbOXOzw6kfUtYpfHlS4gwYQ4veQu6sNtum9aFCtEixWSYAp7QLt5N5PWkpiqfcKssbWSg+q4ZgieqpOYpxFaqkYBoTvqTPmC3JUbALqnr/4W5xzFAgOoOkVJJsIpxKfO5JfXlcZcond3TDthIoQ81yjpK+n9mgNPHEtZ8AIBtUA4igom650qu5ROF1PqkNUWRDQGPl/owTCi7z9rXxY3Irp41zZat8bjPbNXOhvQWvXYAzlzmzqgmi6W+Q+M7R/X/8I5A2qXeY3PzzeVKsJ6O6ow6z93k8yAlunOAPEIXpM9Bb0UaHK2AGxD+h8GSSmvXuGmospuYqHw9WRV/IQEsOjYmZ/LiaYRUba/O2V7AGlvjGBtGTWZ7sIVkQHKm/THoC/suJzRGOUght6YYkdQqpO0a/ko+wNTeWBHxJasAegPYbVStA4u/StF7W1RogZIEriP6Mz9p89mPVujz5A2QXsEzfto+1h1srRLsQGQ4BuwVIukKDWRSlVa7Y0MLsSCuAF910oj4bxP29M35lIACNkRh+BtizjikZdXOA1j0zKccYXQpJC0RsqkBkzqTtkVGRILIiK1+FOf8rNONvmRiM/RCRGZ5TZFl9SLPDYDFzPogwFPMZAZkRnqrNv10HT7M0co13WJ7QPUioGWKAW4k5JLDBAo9CTABaGdOp4CqgAV4x/QyG8SUGMZ8PeLge8TndLfYQFWE5LBK13nHuvVZ105bFRjr6adzly/a8uDyio5VSH4DgwKbt99kyhD6q6u4ArJn/p6GHyw0xopVBFJ3dRIJAGMiBAiYuExcJ2mESAbBCx2JqrqFIxREoQ6lz77EKSrc0uS5Z07cuOD045x6a6Ftea7zJ7ygtTTntQeXfnAvpfcqAbFncOmu5jGO5x3NhgWo3HB7EME0htFj+3AnELVZBIPhIHYfcm0HSI0ZREhzXMwKuWRcA3TtkjcyChICSZk2Y68x1CML/AYj2GOPOZAQI1AZTaRvGnA322I1cdNhmsNU5cNppLpFA99RQRoJiJpWJiYsGE5bbVRaUw3VmCJNUqqqlaCnknCvMPIpTwtlmJHN4E1glMjYpqx01Rk6dTZ8sR20VsUEUWxSrXDTvQLGNLa10z61d3YhMOFsFKnK6lTIBAcCusZqgCMlcxFpMCXgOYBDXzEKmB17h8vgvj3HQpW3EOP0hJGKR6PW0cxtcVrldAguPPLnWstSjm7SDltWdo1aPHkMIW05Euojyin1c/mrxy9vHbqFCK8yCJrau2D9C7XF+zrOzVy5GQYux4I7oHVkQuar4lMQJKBIXf+YKuS/UWXl5xIQq83OLJbbEOjg1NZUcNQyBruA5yotk7ncIZyoqyr5qa+b6lKbHHxQl7U/u4cODtIXXpaD30NE3u9YDCZqc9mM+Re8ZQoVnYmxM5ES9GjGHx1YmL4wOyewilPiQhjuCX1tjj/b1k7olrb/bYIPNyeSesJuExVdRXl5OFhU0PbKnaQzjmMggzapjvBAxTMJwuCCzRmo+5NunpqLMmX5keu2N9bYroryYmikgarv+BVTBCErUcs9LcerYGDmtFnWhXR4kFIicXITiTOHXjy1v6+TN4Sv9/BPitMe914xxPAtieSoDub5XHowg0wP2bEHqH13oFA7mbeFaulUal+KEDDI+bpqNZ2FouUhFGb3fzEgIzvw6HnEFl81DF8TQrdGaJH9jzwv5FNRZ9bVToGpfht61emeBG2E+9TEY7se5GUm7YkM6VRwrFrcPVVSgy5jMhy+KKTgRGSOP7mWYg3UHE0EK3gpWf2Q00Wr2nmvcBTUzqqWZxxxgtLXDpPVzz2hFyTUVxKHu8rzN1qN6/W/JBwhPgGGgknGEkVczvz3vlUwoWA6ba7XMt1Ln/lV73E099V9pQHZwkk5WLp73AunxE25J6BqKIEUQ/pWHkEPdTr9eEC+9eTSnI5ZItSD7nDhOfO+twvbIY0lite5Anf9c3W6wNAscXguHI+0YCmZYfZTBMTqbNTs9ER+SNZpWZYCj06ptzgx7Y7itCaDodxmb1oNpshtcjY2U6+VS9QF/KGfeVc3dHexzUxCBgxRk9y9qHdxbf2VhbmgsHRoWajaJdKxyivaDgwhTaTVPsDL1UpdVsvLluMiFSUXOUYUkyG4IY85ogETiQ+DVUM3g5OEcKozGKJJ7PvbE1eSUIO4KckVUtOXfqlvJS4STGedK3sgA5OU95lrK49c89retSK2HJM0TxH/NIuCCuYkA52bp6euVmnHUTW2YtxLBN21c4wmJtG9P2Hx+SWc8lQ3iOfwNkVsFfESSEsNuTRjPqUN8E0bt+UpN96QkGCHODUZGRffsa2GN5rG+7ZN6CqABBrMYERHlL7Hyy7tPOmvpb6MYhj932SAhKWeAybTqUTst9dYz3rcvR33vYvuauZUTZvzjU30L45IetOTNsiS/mgrMqNsGTJfVnHdv1RwQPjKt7K2fNBCALmhThybcgfPYw8TiCuQwTICV9yR6MicvoatLjSm2L3SnESza+uC2X2j+fAQr4zpAzIimVP+PGCwm7AMCUFmlX7uAafPE0fQK0XjAapkEb5sYLocovmDDhHuBVwBlSRlSRYsjXgp8xPNq9aumD0CgPsiq5mxNlTJ0ali0M5fwxbTB39Z7xunmRLNNqE2qMLcniLN2RXh49ORltJfU0tKsZH72yFrEQxgqNBLf0UaOkf4KkGOfo+RlDIMPVgsp3jSWQ/X5Q1Q6hPKpW+LbKSiGi+/gsxCp8rccUl5iWYZCHpLxjoLnJBnbkbqoZsuHLQVbPSpqgTUllSkPNR3fpR8ITFqIE1v1/3Q5/O7RgxTdihpOP2M9+zgUaaFjtGbnLquIw9dP88L4BOYz0Ux9YU0CUFOgansqlHTdgaVKPOu1UkpqPVuP6x93lQX5nmM+UdnzX7zpQtGvFjPU4P+fj8zr4ReqTP8vzRiwe/vs18x+5nkN2ze84gW6YiuhcdEY6A3akkwpEHYNFSRLMXAb24kBxSYeEjjXw9VyumhAOZ1bAq/+OLx9QQKaCvFHx7cKG/XTM2r+FVdyHa4TECASRIW4T+t253lGBEicL/O00WI5VULDkNHh2YmJ6eVIFCMgYGciUqKFjY5KpWI1+tQYU22qTNVls5bLed06hRLuPGdZiwj9uUKesccEqPGTOGnXfeFpdcstUVV2xzwy3bQSC3eJxTSBYfhO0CpVRYwBUeJjSRwi+FdxKAL00HLAngK4IntTMFYsGdOYhX6ocAD4AaBE8nEgLKSPfmBAAUezI27YJJgXKELwX0CQH0Azedib8CCIYyb+9efz45hXQ59HKJiehoCaQDYEASIN1AbwrrOPL7SHgheZQy8ACbgBkUarQ0UqRKJraUAWYLMIOA6yKYrGFTifBYXslAEAAFcuCNiweQHCoQ5wyN9JEQPyHyxCSBktlmkDoLn3NmBDI55JNBQSmWP69VIEORpY97rK5sk/1McMesVOrdR4YJVPWFk833vH8wLHG0+BAaHq4M6RKxpaECmJFUImUgQmMZY1jz06LQyReHDnCcXWGxFSEGcVXI+6dGW8ObYOl/z89581pfB5CEZIAU2jI4dCJqSBgBIhA5edCAuVgo1gGxeTeEWNFqJw/NmkE2OMk1ObUmE0ajeeX6lwmcKzyB9CAlwDZgHz1OI1WGl9EVFzV6c/+b8ZeBKcRlIx73hhfIvueH1KOYyCJOPUAaWCE2fi4yCXHv4gSBsACcLzGBfAH0qyvnoGAIXgJEC6epglRZwXYQ83MFEITXDAEcCMatUgkxgwzyoGFEPx1eyDjWOuiwk94w44LLVoiLiBHEKGIckUTkxo6srKAXBdeUw446bcY5l1zvgBhGJGCanNjtegAocCB0ngsfH4CPj3+1IquQlplj9t17xldeAN55zwdAnPTy/6dxFPBgq5PGnHfL66btsdeoSzaZsNG4zYZdd9U1250GQcPAwgkUJFiISARRosWIlSxVmnQZMtHQMTCxTXnNfjft9hiHmISMnIaWDqyQQbESRqWsqlSrUauOXbMWrRz2Oet/blhvm3MueNOit3Q56oynZrxhp2e6HbODJwQPKEhevPkI4AfPX4RQYcL5IkoUJ16SBJeRUJFRZGFJsUo2Lh4hPgERKTUFJZUCenny5TCpUKachdkVlZrUa9CojU27w4444I7bZv0fBBor5gLCc4B4BPgNVH4H6j4AkN0F0k4AZGPV10KhsaJLgeSwm7tArOvFJqBzCMLg1iOuS7F4XQu1laqatM2cJdtzjJUNJsRUhqujURC6hD3WISrpmU6oh4k0Xk2Z1wSgbEK1lFMg0ecYK5WJrDZEcdsRCIhHds2YRPLYBntt8Pw+RUTDeFHeB3+CPgaNDXAaAdTVdxv9F3gPxCF4rgwDm/Sly58iNCaxm4wRtuIXDgxvdoeq5zsFcM9T26WZwzmCz+36ea7PReDFQbdX2IEGAzS9SWxPnoDKl4bG2h6xt2YrLKIuMFQPL1smWhYpEXmkZ363Lby+D8NycQYXy1u0byNoENjDayaXcAMWYa4Gh8unJ8shll0YQ1XVMfKEoqjiYTCnsKInOH4fBozBm/svkW9yr5qCkIBxWVoZiOiBTKtE16W4jwXOIoxMIinBODFofewwDuwHAngDF+9LxG5exoqSljrsT13+jk0lRYVYsGKy27lbzT/A8eYhy0PjqHCEWHEz0LyA721Hozfua0Da/AW6lRw9RXr1atIwQLYqdQLOyHH+OUZP6VlD0R23tIv0vWXGPmuGEUcgVNuNjJl4duB+FJmgrmnckr6mqJsMd0jPwHifIyBHr1Uii1uGgf6o6aSVxaZtjgsZTxghVYWNMYm6HvbhvdYdv4ErR02SHUad4Tua5vGrcZqj0sszdOclUii/ETKPwwOPHYk4puGjitRljSV8WspmkQyaT1EXN0sKx3SO9AcNaYdpMe+ATqeJh+KbquGOz1+zGQfKIAXMvIjVpv7rOXHoxKBfipm34hOvWUgSwltwZ+pgxgJmLEqm1V8t12+OdSn5n61/X4mbuYzi+fsppMPdsnqej6C9s7v8sEWE+8FBYLbP38Nd/VbePemvqe2YFl1WJM4ewr52mvPpvOW5A3m74Tjn0tGZ4VQsdssp00cMYRf+9LW8Q3+/jBw+PFNaC/ic2Z7C9/y5kTokKyv46wTBEyq7Vh4T6qEwn+JO50z82dKibWHsRL1pJHw+g9PdeDq+Wc4Z5Bkj7fi2hZlWAqOq1668T7jegTnBCvVyR5pF3f16RlZmw/nEUtTh/dvstOzi40OWRWPuEEfGbnshnS3SFTVwUgXn/L6fe46ldZHGS13CjIpIJlH23TeV3K32PN1nTLbTE8OvP24FXOyOWFF3hyJfCW2i1Y/5As8myyDFd0G804587KZjqoQQXfYJVgoYtkoxuuXfkX44NGbnuSRAvNWNeXIjyc7X5U17n1LPEhbpir7VVy9ZWbJYkvNF4boHMvpSeGoNrr/4GN/HH5/lL0UAnsJtfDW7j2UJhSVkVx+MK0yKp3wm3do3iq4qcqmy5CkUL/Uf7NqYhrhA4DvkiYqNhe1EmaLI6ZNvC+m3zTSLqeUuAioRe2/+8ldM/R2lS9wzU7/TWjzS2bJVzKCbVz7IM6sm3Gr0wQDrmmLefzVvihuFlSJllpT0x8YW6xy9rhRmCAwy/HHOJ+SAu7qzFEmymcxQCak76+dffx309FY8OXbyxdV5g1CMMCTo5wKe+skntiskXkq7GiTs0Jk5bV3ZoLHQzug8a9BA9T01GtOQ9s2LeG6e63lxrAiys6lF33Vwr2saE+BqcbplVbasdXdWzutdr7G3sZ8OGyw3t8DxH+EqfTX85TUG8Me9ueRri9VyHK3FK3JP/YTWuhuRxpjpiiQAjU2LGOFsZSqD9ENCA1nDz6aZszBanJVPvTRBG3e8QZjMXte4H3+OQfsmUZbpF4dcT/ICXRu71HQlWqbr9t7KRW9Uc2tw1QIHfVXcZvfve3XNuU3n/eYXkKr7+o1Y8Jo3ri7Xj/O3VrfLdm1/f8+UXvHbI73mrXCPuW/QAV0XDujX2cb3jGOoaRJK0OFEOK1dnT4WlSZMi1qVNuSE0DwBMspiTdITLlMaG7jNOPCeNePirvUDumXGPz/TSLuc5/hclfvfxJvtZUNYVxmn+iON/HLMdEzLGOSR8JlTATGWocFZYk6lPPD3t3l2LT5PZbOVp6JHziM7zrZbFcFPobmJ1+aY2hsGp+d8tFGKOrnrNW1hMvudZMuJ+3MMRjIkK+TLZpTYHcp7LRprROsYsRjgqbVysZGy+y3am8dX4UpI/gW//pqJgxELPIunFlO5ToA3d0GWOd9Xoel+XL9HuQuWkB8whsAW1M255/U4cSJiogHbXKYhDo3hg7pRvrj//uitfXsMehYNDovbdAz0HG/YdO7SOcymYwCzkgXn7PFTF/TaGQ8qDqZOtM8RmRx9RefkxT6Es1dBz7MwaGHg24WObxY2QQtJIaPuUdBVMvT9AnNxcjHf1eO6xnDscXDjXVYJeMN+iUrKotbRztpPkbHp6d9mYuyPK52WQkaWpiCJLmObyAwDj8cssZKlZY9+YcEQGu5nVtoYG/Ly6IOV1n56rnGrzLQaXTCO1drgnOwyDq1RB9NbyvnZYpsOp53AFpSu3iIF293n4EYBu0khZ9U18nLPuM90njFYp+x224G3StzB/d6T6Ax3v/vLjE6SqsNSi66FpU45psksrn8J8kJce117JK4ZFxhDO4+Wmg4320uPHChvNA4LDXaUcnLSJJEJy7m0Jp2e1lLFVfMLokw7OLsm+GzXne+vuThRfQg2W+PfXHSpeE5gEE3KwfwxFRIewU7Iwk4GVjmtW5+G4pQaHxYZJ5xFzqt1TjrWNAn/x7my+HPYnxaZwxG3Dv3vxr7w/53MNSfs9tkw/lUx2IrWDzGsVuaGAnv5oSOlDU2HS82H7fkt9ODF6TuFFUJmi0bNaKrgiYSMozdqtIyWCgHoRMPKxsnpoi+e3PXtpy4a9G0sgU0qFVa3sXPfcz1jnKBQjjNmTODomOsJYz49fZ7xxPVebhtLaBWLhLbamFs0pv8DbEU3HCk3H20eaovy9G6rUR+8PWtP2cx2fSaP0dZXJGhvHAt0iaoQRo9yBLgXJXA7/Ra82EJzXbiE77bOsg5kkrezD5n+JToP6pzA6D18dLVv62idRaIVSNIS47uwgwk1BHOVViwxd1Lz14650JbRUW0Wn/4yLiLCPJhQRyir0jWOtQMP0zeuFtc3JlCGnpw4dmDb5AlzXrFSmVdcfnJyx9SuYyACWpiaLQ78f/EEtAC+u7ew5+jOrLGdr4/spBzbOXZvYXpiMHlyECDvcINHZy4lxx6pOnoz6WDWsV+uxR3MPAhC432mLz5dXfxk9XGf6XiQXLslVXnYFVW7Pj72dRdYUySORf70W18yab52G1rWaay3t1vKPgq3rlagtUatSFFvqMCOBhV3BzgrCOGcaLKYGuebW2LkgMbt8zFvkWLRuyQdxlUNrd/fi8RJ2KKT8U2GWtyGwOIq/AtRWBgnPjSUFAInxRuapQq9QyLogHMFrjaJTt0sFLTq8BGRR2wsi6Ari2Qn5PDgbA03Yf2J7WEqZyFoQ6tM0q4W18jiuLT3qFmkzKkSMZ36PE7HKnFLB0OskcslKiZdokaUGsSh9Z1SWYdOR0C8XlpPkRXt2nFokJQgjRRnZCAoTSANHtqxywF3VHC4dce4VZwjrxGxZDXWiuXDHGtKOb6IaWKI77NMuqT3jwVkouFunrw1L1dpd3ClbH0iJaeiUlwi694hbg+12I8zHXX8yapdW08MO4nD2WRyeFdsGCXKofyjEW/KUMac4XMBaeiiNRJZB5wrc3VL8nPbhUKtoy/ZxDsEJ2g8Ua4eFiX9BNa9La/E/XmzEcts5dbgTz5tt1JxJFpc9Neb2wraAOlF/YDRR7u1TZoie8pqbn2tQqSQVQlYrTqY014rlCtN0q5K18iX9h1r3XkMsVImkyiZdImqVqIA/MXxxYf81OMp8c1fkLBd6yv711ZkNOuNgL88vgxiXvg/+6S9LQATcSE8Y5ysM5R0Hu3Np96Pfj31s4/9N2JTv/Mlj7g9hm7KkgYSidpnCdi29WaJVF9ilNXnJOR4Vom8oKRMU/lYfkg/A1249p5Cd26u3LlWXFjEdI7TuLuPLXDG98dKyDlKNYOh1MjIOKP9HaNaSIdicygKpY7Lpa2gSPDQ0S6ZbGkJ6Du0OCkdvz/SOj0WE7nXe8elb2osYUakYleqBlz3/geCm8HDPPWI+xguoo4tUD0F/2thsG5/UZ40O7B/WIz3VUqpAI1u6Td6wkPiA3TyifDAAa88vCmgSJutbs2vqe7QeyqGOH+nJ9cEB/yqKA3Q+sEGnsaRDxrRhJcvWm9/FsieoZPFbEGmIy56diwiPTaLRROLPh5/p33d8CDcksUv4dLJqoJEpkNRmUUxsITZ5XYqyMBYzWbL5THWn3F5yX5jt9vufMEfb+tsA0topjYzCc4yjvNTd5HihF8mYruGKqR2tNtjaHwZzN39b/+edwt3v7v37n/gyO7/9ulsSItt2GpDam2Tu//bbrMibVawd/zDV1HHhu5+Safyh24c+iRlbvv9g9/SQdGDYdZk/6op+r2UF7d/OTA1B9JrI0ueUdtO1AbnXWW2+fuENecdNLP2xMvjy6yfhtt82+JP7BrfBU6F/NR71nPpxmVglkKQx8B83bt6dHVhb7ierk0Kp0fNt1fHz9xNtDERRV0ywvDPciM/IxvhuwK+3M8XBEMbfCmBfsk51bUKpkiq5LH7A3XCBc/UKFL68Zp8jEjk8/E9H8w/jmCCf8dtK3iwmw4npSkoyoqiXL25SKmsLNaVRBUTiQVRhKqY2BpQiDYNm3OPNTXlHhouM5VuLlv8Jnvu0T7GuI4mlsY0SyQxDWIhzYRIjOZ/a3BRi/veoU54NS7LJYmY7/YugnC3VT/ggI2xqsT0pdT0Mfskpnqbo83R66qnEks1lj6HRa0ddIEUtNbNVNd7anetuURLP0ilbJKJHNk8WjKphZLypnXSWyq1tNK12sZMXhGfmqGRpcQjGRpqUiFdLK1wUoHrWvvuG/F9cjrGJXFZHk8sgkR085ZWfM2uNb+mkNkiiZAhIUf++c9wwsg+V20exn8pZEKdys1ZxeM0qGFxk5ML5OitkxeOd6inN5aX1w3YcZZdGnuKSrFmQPzl66ycwkSGvI7NrclRSOo6OeVOmozL4cjZNLqCzUpM2AzGcCc28esHAvtcgXZpZfXt7AfezYCMzu9m5FSImJkFhWT2r7w8UqqKyheUtFJgmCA2nyrQZ/hIdgDhZ8QSySq66PlOxlEa9SWVNkeln6OJUihpacLUFGJqmgjEo+FGdnYVSrxLVkhNwD7AWuTinv0CFtSyeVUSuXQVKsjbPnnhdZf8xJAJ3sbuziQORN+K5YnI5GuAd2rAlG0oul5WXvj1CuYPAP7hayHIPqr67mzawiZEOHNVraDUP/jxkc3Z6s/vzHkQfKEL1v38Pfrcn7yt+801A+EkUgZLTmsZQUtUlg4GrG0mCwzclJObfu47Rpjc5V0KeqFpyRTkM1KPb1wZMcJ3pm92X1vdFxEto2XlJNWObFGXdJDRz1AZ3q9fXKPBnvHIOr1W2NAY1UjY4YDG6rnduKChgdAQJegEXbaFvk/Z85k7G9ff1R/WMeeCsFz8SH4fmwE0gmDBPsB76ra7NfXK/rkdkIBobFN1WeX77a2WD6rKR55/DlUvOrtWvbCUgUs/8SqhNcAlWQTDeT/FTAE1zhVHLTzzw8//gpMY2OoyxX7VF6j5m1YgEJD/fRyt76tYkwuMfHf/UlGGuUXPFKoFM9t4Lqogt8Ekd12wX8DiHd+NE/BOtGjyWgqxKs9fyk9ueg1wTqiCP1nxw15Q3wyG3+w/V5bauu5cAze7BHhDeu3OShnf2lYC7AcTe84fCA9AqaOj1aiA8APnp+sG1P1xPrAwdxrddSbPOr7KwNvpaDrBb2nYJy9eZ+CQ6qT5xWRKSh5zO7Jcx6CI4DIdjWhiy9SkNDFfZukJLuhjPj3hDg6xP8PLSDnZprYMfdlQZnFBaqtEp7D3c020msA4YqGnM6TYJwja9m5EajYxyH/7OxFpjUDUvvlnxiIhk6YpzxDwzalMmCUw1RYR5IWfNcRFlZASU0Lxt18tbRt9hDb0MBTl2Ya2ltZ4mWFElDIcQYEZSrIxUiVMq4O3yJM7VdbqnO4E8EvvXTynnMIs5vCYRjOVV5M/8intUxA5Y6Z2RUZEeilxpsAiWKhrLaqp7ijwVA1xD33LhQT+Nq9RADuK+j/fvggmTfusmOBptmzow09BKfx6pzAXIsEoDl7PqanhrIdhQgU7LbhZqBOJ7OTCInKzAAFgoc2gwiiwsJlV8z9spqWSJdQ3mNCqstp9KUypViSS6VmkbevLfdSNRiX/aqoyn74j1wnYxa2h+NjWTAUmOaY8NCwgM4VE2qTaG/V3RPhX0dVWcP5GspiUKE5KShSJE5NTfksQJSUliH9P1hAUhEg5IcoQSSgGWb0TfRPgy4+GuoYe9Xb17j0tTgecz9NDF4+ccDnzhU90HyBqYmJszxqSRIJKJ0uf72bLqzzFO6tmeBxnOkF6SBWXnGxpChnpIQT1LPaAv+K/m754e7L91uTx76bja3+ycqzSzb9Zbz0+Yn0F3h14v+X98PONtxvBsW1uNwy7PxKwB7L4Z793aYp4LI54nBg1T4y7S6irQUSn0rfmNAiy9rdra0Mut99+a8wFfpXmY9iISVckZGg41jpTVPjPyp9T0pZ4NdfayY2O+Dn5YzD9dcvEn91SYcvOBSPQ+C60Yxc2o1NVSRl5QmG6vvK0O4Fcb9BCjU0titmZRe4lEi3kLGs1IS1oSEcoqklUaiUlAhQOZJuKDNfLywq/rmABNweOA98KFoa77E4TG7Gig1MHh5gB8MQHpg6AJfmhPXese8B1+cCyfgfw5Gv27HlurRleuzorOErJ/CAj/YPMzEfpYW/GowwVLnAOLmCO39T5+FXp+LYmkP+S+kATKUb8VQZh66/fB4Q2/kGU3AW8q43DgzD7RqCkEqyEDLxPxAycYEFEbcFb91ECSUwHXqtBgBL3PPdkxffV8pxWnlfPD9ytPlQBTLrgHCA46Tjh4ZDt4SD3cBAi5PNe/inw/byD5/Ke6nzeKTE0UCyxis9/zfi+9TxnO8/bWH1oLTL5ntt8n4HnVFTnlQgTMC8cqG8GlsXud1dkbqQ430seXMQPmyCJF05ELhFbXbnpAzI3Hs8P6Fxy90/+3o++ed/W4SZzTwNBdU2KwBg/XJdSChhxS81wReZmkvnRQaa7vDq85taZcaiaWxiAnkTr270ziOfq5hulpBuB2HS26XExia9GFj9yVlkCCrX9sxXn7NqeWJNeYNMtIhPlw96eFmMKGu+IOmJXOy5qj7sLmC5Pe2GngLlPzOMeHlGTheDO/I+WrtZHT38nH/9JFvEpAHQuxXPwAPATaAXSlz7HlHcKLogeKXmRllLF9mhQGSGqsU0bZ+gOeoWu7zsLeI+RD2Vlfm+AoeQAkqpm5+Ag5QOklyIRVyIwn8LM9oaCzwWNlBDT0iCRikHlKRbgLUlWY582LtMDdJZuT10FfM9+PFKgiw+kNf8bRalyCDkoZdKkwcBBjOVBS+wW8AGf4utFRwmqeuVvHQZiucOZA3JDfT5mcUeyDznx62RdmQQX9NLYMsgKBb2FWofqjXyPH3HdAmDHiqpO1tXJPP8+jJTKgV37X3SMZLm+8X0UavH1+4WVf//98Ic7P6ysFAEIoPGPb/cZN/9/6eHxJcCH8n/vA3w8/cbDlTMTB6Sp3wHxggAQQPZteIHSiwHxxI3Sl4frdRpFzZKw93S/rGJjnP1edFb4K2ojASZtEg4UFv8oWXQtAyFqnaFXvLO1d6T2CWalXovKsn3U0aLTmULXHplNNr36GRbW69zJK1KR6qiTBOLyQFDu8oHDqltyeBLV7thaHPihCgLbcFhqRUcQBi3VBdeW24BfOMACMpKcXrkMOkuvJj52wuED1D6HWAN2UZkgVI+AsrXamvoTPj13/jBcbJgwUsxYbgpMyoVVJmwRA9J7Fq7ntTSQdTHTqmCqU2JNis6JKV29I8PTBEQuKHZhUUE0+0JYk2aEtDS7BmSHINuPX1Fq/lulqOQrlwZBRsSGOOONdlFy3kOsq8Iz8XmWmO3eBN26QHwhB02m0ZQq9Sw3Erd+x0cdV0UXNwIZSLHKJQNUfJzhWEE64+p60e0FArJOSAKEdapoOFbZJfsc1Y102DPD1C6fJKGKpEApqOPPSNkdIL7p+F0z1cCFBECrZcVKd5OMJwEBXiuCouDVaACy8Ph0VQ7wAE1CA+AlUK0LiTa7LoK3j9f1wPf1ukjJRVrXE7fgdbyQasOmICzA1Ol1fQG2Lkh/eQxEkKfMimAoiyJk7LN7j1SzFp3a1FmllgMRFQUVFVGhWtWIVOzaObRxalLNjskWsOQAod+WblZfZRNieA61vWxrk8lSPYeWxuMil+wqda2Q6bLKZFtEk1NWBWBqdSKjY4rPTAqx0SWaNaqSJRPltYsHlkuRc5QTM68aMmAoupuYrEG1tqKuFXavRB0orZHNKK9dqXqZOLw1qNjKKaSK1akStUdDtbMkbOINN7FopELWU8cm36BIz/Xwsm+5Fkn+i6wMPkZuAQ==";

// assets/fonts/InstrumentSerif-Italic.woff2
var InstrumentSerif_Italic_default = "data:font/woff2;base64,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";

// src/ui/css.js
var FACES = [["Archivo Black", ArchivoBlack_Regular_default, {}], ["IBM Plex Mono", IBMPlexMono_Regular_default, {}], ["Instrument Sans", InstrumentSans_Regular_default, { weight: "400" }], ["Instrument Sans", InstrumentSans_Bold_default, { weight: "600 700" }], ["Instrument Serif", InstrumentSerif_Italic_default, { style: "italic" }]];
var loaded = null;
function loadFonts() {
  if (loaded || typeof FontFace === "undefined" || !globalThis.document?.fonts) return loaded ?? Promise.resolve();
  const faces = FACES.map(([name, url, d]) => new FontFace(name, `url(${url}) format("woff2")`, d));
  loaded = Promise.all(faces.map((f) => f.load().then((x) => document.fonts.add(x)).catch(() => null)));
  loaded.faces = faces;
  return loaded;
}
function unloadFonts() {
  for (const f of loaded?.faces ?? []) {
    try {
      document.fonts.delete(f);
    } catch {
    }
  }
  loaded = null;
}
var CSS2 = `
.matlas{position:relative;display:flex;flex-direction:column;height:100%;min-height:0;min-width:0;color:var(--ui-text-primary);font-size:13px;line-height:1.35;overflow:hidden}
.matlas *{box-sizing:border-box}
.matlas button[class*="matlas-"]{font:inherit;color:inherit}
.matlas-bar{display:flex;align-items:center;gap:8px;padding:8px 12px;border-bottom:1px solid var(--ui-stroke-tertiary);flex-wrap:wrap}
.matlas-bar .grow{flex:1 1 0;min-width:0}
.matlas-scroll{overflow-x:auto;max-width:100%;scrollbar-width:none}
.matlas-scroll::-webkit-scrollbar{display:none}
.matlas-count{color:var(--ui-text-tertiary);font-variant-numeric:tabular-nums;white-space:nowrap}
.matlas-row{display:flex;align-items:center;gap:6px;padding:6px 12px;overflow-x:auto;scrollbar-width:none;border-bottom:1px solid var(--ui-stroke-tertiary);min-height:38px}
.matlas-row::-webkit-scrollbar{display:none}
.matlas-lab{color:var(--ui-text-quaternary);font-size:11px;text-transform:uppercase;letter-spacing:.06em;white-space:nowrap;margin-right:2px}
.matlas-chip{display:inline-flex;align-items:center;gap:6px;white-space:nowrap;border:1px solid var(--ui-stroke-secondary);background:transparent;border-radius:999px;padding:3px 10px;cursor:pointer;color:var(--ui-text-secondary)}
.matlas-chip:hover{background:var(--ui-control-hover-background)}
.matlas-chip[aria-pressed="true"]{background:var(--ui-control-active-background);color:var(--ui-text-primary);border-color:var(--ui-accent)}
.matlas-chip i{width:8px;height:8px;border-radius:50%;flex:none}
.matlas-chip small{color:var(--ui-text-quaternary);font-variant-numeric:tabular-nums}
.matlas-sep{width:1px;align-self:stretch;background:var(--ui-stroke-tertiary);margin:2px 4px;flex:none}
.matlas-body{flex:1 1 0;min-height:0;display:flex;position:relative}
.matlas-map{flex:1 1 0;min-width:0;position:relative;overflow:hidden}
.matlas-map canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;outline:none}
.matlas-over{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none}
.matlas-over>*{pointer-events:auto}
.matlas-side{flex:none;width:360px;max-width:44%;border-left:1px solid var(--ui-stroke-tertiary);background:var(--ui-bg-elevated);display:flex;flex-direction:column;min-height:0}
.matlas-side header{display:flex;align-items:flex-start;gap:8px;padding:12px 12px 8px}
.matlas-side header div{flex:1;min-width:0}
.matlas-kicker{color:var(--ui-text-tertiary);font-size:11px;text-transform:uppercase;letter-spacing:.06em}
.matlas-title{font-size:16px;font-weight:600;overflow-wrap:anywhere}
.matlas-pad{padding:0 12px 12px;overflow-y:auto;min-height:0;flex:1}
.matlas-meta{list-style:none;margin:0 0 8px;padding:0;color:var(--ui-text-secondary)}
.matlas-note{color:var(--ui-text-tertiary);margin:0 0 8px}
.matlas-pre{white-space:pre-wrap;overflow-wrap:anywhere;font-family:var(--font-mono,ui-monospace,monospace);font-size:12px;background:var(--ui-bg-tertiary);border-radius:6px;padding:8px;margin:0 0 8px;max-height:320px;overflow:auto}
.matlas-h{color:var(--ui-text-quaternary);font-size:11px;text-transform:uppercase;letter-spacing:.06em;margin:10px 0 4px}
.matlas-tags{display:flex;flex-wrap:wrap;gap:4px}
.matlas-tag{border:1px solid var(--ui-stroke-tertiary);border-radius:4px;padding:1px 6px;color:var(--ui-text-secondary);background:transparent}
button.matlas-tag{cursor:pointer}
button.matlas-tag:hover{background:var(--ui-control-hover-background)}
.matlas-list{list-style:none;margin:0;padding:0}
.matlas-list li{border-top:1px solid var(--ui-stroke-tertiary)}
.matlas-item{display:block;width:100%;text-align:left;background:transparent;border:0;padding:6px 4px;cursor:pointer}
.matlas-item:hover{background:var(--ui-control-hover-background)}
.matlas-item[aria-current="true"]{background:var(--ui-row-active-background)}
.matlas-item b{display:block;font-weight:500;overflow-wrap:anywhere}
.matlas-item span{color:var(--ui-text-tertiary);font-size:12px;overflow-wrap:anywhere}
.matlas-item i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px}
.matlas-out{font-style:normal;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.05em;margin-left:8px;padding:0 5px;border-radius:3px;color:var(--ui-red);background:color-mix(in srgb,var(--ui-red) 16%,transparent);white-space:nowrap}
.matlas-out[data-out="refused"]{color:var(--ui-yellow);background:color-mix(in srgb,var(--ui-yellow) 16%,transparent)}
.matlas-item[data-out="error"]{background:color-mix(in srgb,var(--ui-red) 11%,transparent);box-shadow:inset 3px 0 0 var(--ui-red)}
.matlas-item[data-out="refused"]{background:color-mix(in srgb,var(--ui-yellow) 10%,transparent);box-shadow:inset 3px 0 0 var(--ui-yellow)}
.matlas-item[data-out="error"]:hover{background:color-mix(in srgb,var(--ui-red) 18%,transparent)}
.matlas-item[data-out="refused"]:hover{background:color-mix(in srgb,var(--ui-yellow) 17%,transparent)}
.matlas-item[data-out][aria-current="true"]{outline:1px solid var(--ui-stroke-secondary);outline-offset:-1px}
.matlas-group u{text-decoration:none;display:inline-block;width:14px;color:var(--ui-text-tertiary)}
.matlas-wall{display:flex;flex-wrap:wrap;gap:2px;margin-top:5px}
.matlas-item .matlas-wall i{width:9px;height:12px;border-radius:2px;margin:0;background:var(--ui-stroke-secondary)}
.matlas-item[data-out="error"] .matlas-wall i[data-on="true"]{background:var(--ui-red)}
.matlas-item[data-out="refused"] .matlas-wall i[data-on="true"]{background:var(--ui-yellow)}
.matlas-acts{display:flex;gap:6px;flex-wrap:wrap;margin:10px 0 0}
.matlas-foot{display:flex;gap:10px;align-items:center;padding:5px 12px;border-top:1px solid var(--ui-stroke-tertiary);color:var(--ui-text-tertiary);font-size:12px;min-height:28px}
.matlas-foot .grow{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.matlas-live{color:var(--ui-accent)}
.matlas-peek{position:fixed;z-index:5;pointer-events:none;transform:translate(-50%,-100%);margin-top:-170px;background:var(--ui-bg-elevated);border:1px solid var(--ui-stroke-secondary);border-radius:8px;padding:6px 10px;max-width:260px}
.matlas-peek b{display:block;font-weight:600;overflow-wrap:anywhere}
.matlas-peek span{color:var(--ui-text-tertiary);font-size:12px}
.matlas-play{display:flex;align-items:center;gap:8px;position:absolute;left:12px;right:12px;bottom:10px;background:var(--ui-bg-elevated);border:1px solid var(--ui-stroke-secondary);border-radius:10px;padding:6px 10px}
.matlas-play input{flex:1;min-width:0;accent-color:var(--ui-accent)}
.matlas-play span{color:var(--ui-text-secondary);font-variant-numeric:tabular-nums;white-space:nowrap;max-width:46%;overflow:hidden;text-overflow:ellipsis}
.matlas-setup{flex:1;min-height:0;overflow-y:auto;padding:20px 16px 28px}
.matlas-setup>div{max-width:680px;margin:0 auto}
.matlas-setup h1{font-size:20px;font-weight:600;margin:0 0 4px}
.matlas-setup h2{font-size:14px;font-weight:600;margin:22px 0 2px}
.matlas-setup p{color:var(--ui-text-tertiary);margin:0 0 10px}
.matlas-steps{display:flex;gap:6px;margin:12px 0 4px}
.matlas-steps i{flex:1;height:3px;border-radius:2px;background:var(--ui-stroke-secondary)}
.matlas-steps i[data-on="true"]{background:var(--ui-accent)}
.matlas-opt{display:flex;align-items:center;gap:12px;padding:9px 0;border-top:1px solid var(--ui-stroke-tertiary)}
.matlas-opt>div:first-child{flex:1;min-width:0}
.matlas-opt b{display:block;font-weight:500}
.matlas-opt span{color:var(--ui-text-tertiary);font-size:12px}
.matlas-opt.col{flex-direction:column;align-items:flex-start;gap:6px}
.matlas-opt.col>div:first-child{flex:none}
.matlas-nav{display:flex;gap:8px;align-items:center;margin-top:20px;flex-wrap:wrap}
.matlas-nav .grow{flex:1}
.matlas-prog{position:relative;height:4px;border-radius:2px;background:var(--ui-stroke-secondary);overflow:hidden}
.matlas-prog i{position:absolute;left:0;top:0;bottom:0;background:var(--ui-accent);border-radius:2px;transition:width .18s ease-out}
.matlas-prog[data-shimmer="1"]::after{content:"";position:absolute;top:0;bottom:0;left:-40%;width:40%;background:linear-gradient(90deg,transparent,var(--ui-accent),transparent);opacity:.6;animation:matlas-slide 1.1s linear infinite}
.matlas-load{width:min(440px,92%);background:var(--ui-bg-elevated);border:1px solid var(--ui-stroke-secondary);border-radius:12px;padding:14px 16px;text-align:left}
.matlas-load-head{display:flex;align-items:baseline;gap:10px;margin:0 0 10px}
.matlas-load-head b{font-size:14px;font-weight:600}
.matlas-load-head span{margin-left:auto;color:var(--ui-text-tertiary);font-size:12px;font-variant-numeric:tabular-nums;white-space:nowrap}
.matlas-stages{list-style:none;margin:10px 0 0;padding:0}
.matlas-stages li{display:flex;align-items:center;gap:8px;padding:3px 0;color:var(--ui-text-tertiary)}
.matlas-stages li i{width:8px;height:8px;border-radius:50%;flex:none;border:1px solid var(--ui-stroke-secondary)}
.matlas-stages li b{font-weight:500;flex:none}
.matlas-stages li span{margin-left:auto;min-width:0;font-size:12px;font-variant-numeric:tabular-nums;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.matlas-stages li[data-state="done"] b,.matlas-stages li[data-state="loading"] b{color:var(--ui-text-primary)}
.matlas-stages li[data-state="done"] i{background:var(--ui-green);border-color:var(--ui-green)}
.matlas-stages li[data-state="loading"] i{background:var(--ui-accent);border-color:var(--ui-accent);animation:matlas-pulse 1s ease-in-out infinite}
.matlas-stages li[data-state="error"] i{background:var(--ui-red);border-color:var(--ui-red)}
.matlas-stages li[data-state="error"] span{color:var(--ui-red)}
.matlas-strip{position:absolute;left:12px;top:10px;z-index:2;display:flex;flex-direction:column;gap:6px;min-width:220px;max-width:calc(100% - 24px);background:var(--ui-bg-elevated);border:1px solid var(--ui-stroke-secondary);border-radius:8px;padding:7px 10px;color:var(--ui-text-secondary);font-size:12px;font-variant-numeric:tabular-nums;pointer-events:none}
.matlas-skel{display:block;height:10px;border-radius:5px;margin:0 0 8px;background:linear-gradient(90deg,var(--ui-bg-tertiary),var(--ui-stroke-secondary),var(--ui-bg-tertiary));background-size:200% 100%;animation:matlas-skel 1.3s linear infinite}
.matlas-skel-row{display:flex;flex-wrap:wrap;gap:4px}
.matlas-skel-row .matlas-skel{height:18px;margin:0}
@keyframes matlas-slide{to{left:100%}}
@keyframes matlas-pulse{50%{opacity:.35}}
@keyframes matlas-skel{to{background-position:-200% 0}}
@media (prefers-reduced-motion:reduce){.matlas-prog[data-shimmer="1"]::after,.matlas-stages li i,.matlas-skel{animation:none}.matlas-prog i{transition:none}}
@media (max-width:640px){
  .matlas-body{flex-direction:column}
  .matlas-side{position:absolute;left:0;right:0;bottom:0;width:auto;max-width:none;max-height:56%;border-left:0;border-top:1px solid var(--ui-stroke-secondary);z-index:3}
  .matlas-bar{padding:6px 8px;gap:6px}
  .matlas-peek{margin-top:-150px}
}
`;

// src/ui/Page.jsx
var import_react7 = __toESM(require_react(), 1);

// node_modules/atlas-engine/src/core/color.js
var clamp = (x, a, b) => Math.max(a, Math.min(b, x));
var parse = (c) => {
  let m = /^#([0-9a-f]{6})$/i.exec(c);
  if (m) {
    const v = parseInt(m[1], 16);
    return [v >> 16, v >> 8 & 255, v & 255];
  }
  m = /^rgb\((\d+),\s*(\d+),\s*(\d+)\)$/.exec(c);
  if (m) return m.slice(1).map(Number);
  m = /^hsl\(([\d.]+),\s*([\d.]+)%,\s*([\d.]+)%\)$/.exec(c);
  if (m) return { h: +m[1], s: +m[2], l: +m[3] };
  return null;
};
function shade(c, [dh, dl] = [0, 0]) {
  let v = parse(c);
  if (!v) return c;
  if (Array.isArray(v)) {
    const [r, g, b] = v.map((x) => x / 255), mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
    const s = d ? d / (1 - Math.abs(2 * l - 1)) : 0, h = !d ? 0 : mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    v = { h: h * 60, s: s * 100, l: l * 100 };
  }
  return `hsl(${Math.round((v.h + dh + 360) % 360)},${Math.round(v.s)}%,${Math.round(clamp(v.l + dl, 18, 88))}%)`;
}
var RAMPS = Object.freeze({
  coolWarm: [[64, 120, 220], [95, 211, 220], [236, 232, 223], [244, 178, 90], [234, 92, 84]],
  darkLight: [[110, 70, 40], [196, 132, 60], [240, 214, 150], [220, 246, 255]],
  quietLoud: [[70, 92, 110], [95, 211, 220], [255, 214, 102], [255, 110, 150]]
});
var ramp = (stops, x) => {
  x = clamp(x, 0, 1) * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(x)), k = x - i, a = stops[i], b = stops[i + 1];
  return `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(",")})`;
};
var quant = (x) => Math.round(clamp(x, 0, 1) * 10) / 10;

// node_modules/atlas-engine/src/core/measure.js
function percentiles(items, keys) {
  const sorted = {};
  for (const k of keys) sorted[k] = items.map((t) => t.m?.[k]).filter((v) => v != null && Number.isFinite(+v)).map(Number).sort((a, b) => a - b);
  const pct = (k, v) => {
    const a = sorted[k];
    if (!a?.length || v == null) return null;
    let lo = 0, hi = a.length;
    while (lo < hi) {
      const m = lo + hi >> 1;
      a[m] < v ? lo = m + 1 : hi = m;
    }
    return lo / a.length;
  };
  for (const t of items) {
    t.p = {};
    for (const k of keys) {
      const v = t.m?.[k];
      if (v != null) t.p[k] = pct(k, +v);
    }
  }
  return pct;
}
var UNMEASURED = Object.freeze({ id: "none", name: "Unmeasured", color: "#8a857a", night: "#8f8a80", ask: "no measurement" });
function lens(groups, top, inner) {
  const all = [...groups, UNMEASURED], byId = Object.fromEntries(all.map((G, i) => [G.id, { ...G, i }]));
  const of = (t) => top(t) ?? "none";
  const path = (t) => {
    const G = byId[of(t)];
    return [[G.id, G.name, G.i], ...inner(t)];
  };
  return { groups: all, byId, of, path };
}
function bandLens(key, names, stops, inner) {
  const n = names.length;
  const groups = names.map((name, i) => {
    const c = ramp(stops, (i + 0.5) / n);
    return { id: name.toLowerCase(), name, color: c, night: c, ask: `${Math.round(i * 100 / n)}\u2013${Math.round((i + 1) * 100 / n)}th pct` };
  });
  return lens(groups, (t) => t.p?.[key] == null ? null : groups[Math.min(n - 1, Math.floor(t.p[key] * n))].id, inner);
}

// node_modules/atlas-engine/src/core/adapter.js
var measuredKeys = (A) => [.../* @__PURE__ */ new Set([...(A.lenses ?? []).filter((L) => L.key).map((L) => L.key), ...(A.meters ?? []).map((M) => M.key)])];
function measure(items, A) {
  return percentiles(items, measuredKeys(A));
}
function tintTable(items, A) {
  const fixed = A.tints ?? {}, by = /* @__PURE__ */ new Map();
  for (const t of items) {
    const g = t.path[0][0], s = t.path[1][0];
    if (!by.has(g)) by.set(g, /* @__PURE__ */ new Set());
    by.get(g).add(s);
  }
  const out = {};
  for (const [g, set] of by) {
    const subs4 = [...set].sort(), n = subs4.length;
    subs4.forEach((s, i) => {
      const k = n > 1 ? i / (n - 1) : 0.5;
      out[g + "|" + s] = fixed[s] ?? [Math.round(-16 + 32 * k), Math.round(10 - 20 * k)];
    });
  }
  return out;
}
function organise(A, lensId, items) {
  const L = (A.lenses ?? [{ id: "path", name: A.levels?.[0] ?? "Group" }]).find((x) => x.id === lensId) ?? { id: "path" };
  const tints = tintTable(items, A), gIx = Object.fromEntries(A.groups.map((G, i) => [G.id, i])), n = A.groups.length;
  const light = (i) => Math.round(12 - 26 * (i ?? 0) / Math.max(1, n - 1));
  const rank2 = (t) => t.path[1][2] ?? 0, rank3 = (t) => t.path[2][2] ?? 0;
  if (L.id === "path") {
    const byId = Object.fromEntries(A.groups.map((G, i) => [G.id, { ...G, i }]));
    return {
      id: "path",
      lens: L,
      groups: A.groups.map((G, i) => ({ ...G, i })),
      byId,
      of: (t) => t.path[0][0],
      path: (t) => [[t.path[0][0], byId[t.path[0][0]]?.name ?? t.path[0][1], gIx[t.path[0][0]] ?? 99], [t.path[1][0], t.path[1][1], rank2(t), tints[t.path[0][0] + "|" + t.path[1][0]]], [t.path[2][0], t.path[2][1], rank3(t)]],
      color: null
    };
  }
  const inner = (t) => [[t.path[0][0], A.groups[gIx[t.path[0][0]]]?.name ?? t.path[0][1], gIx[t.path[0][0]] ?? 99, [0, light(gIx[t.path[0][0]])]], [t.path[1][0], t.path[1][1], rank2(t)]];
  let o;
  if (L.groups) o = lens(L.groups, (t) => L.of(t) ?? null, inner);
  else {
    o = bandLens(L.key, L.bands, L.stops, inner);
    o.groups.forEach((G, i) => {
      if (L.asks?.[i]) G.ask = L.asks[i];
    });
    for (const G of o.groups) if (L.asks) o.byId[G.id].ask = G.ask;
  }
  if (L.none) {
    o.groups = o.groups.map((G) => G.id === "none" ? { ...G, name: L.none, ask: L.noneAsk ?? G.ask } : G);
    o.byId.none.name = L.none;
    if (L.noneAsk) o.byId.none.ask = L.noneAsk;
  }
  const color = L.key && L.color ? (t) => t.p?.[L.key] == null ? null : ramp(L.stops, quant(t.p[L.key])) : null;
  return { id: L.id, lens: L, groups: o.groups, byId: o.byId, of: o.of, path: o.path, color };
}
var leafOrder = (A) => {
  const r = A.radius ?? (() => null);
  return (a, b) => {
    const x = r(a), y = r(b);
    return (x == null ? -1 : 0) - (y == null ? -1 : 0) || (x ?? 0) - (y ?? 0) || String(a.name).localeCompare(String(b.name));
  };
};

// src/taxonomy.js
var WHEEL = [
  {
    id: "think",
    name: "Think",
    ask: "principles, reasoning, how to decide",
    hue: ["#6d4bc4", "#b59cff"],
    cats: ["principles"],
    words: "principle think reason reasoning decide decision why plan planning architect reflect sharpen premise teach explain tradeoff strategy brainstorm critique"
  },
  {
    id: "automate",
    name: "Automate",
    ask: "schedules, workflows, routines",
    hue: ["#c27c0e", "#ffbf4d"],
    cats: ["automation", "smart-home", "home"],
    words: "cron schedule scheduled workflow automation automate routine pipeline batch job trigger webhook home light lights thermostat tv reminder timer habit"
  },
  {
    id: "craft",
    name: "Craft",
    ask: "pictures, film, music, 3D, design",
    hue: ["#c2457a", "#ff86b8"],
    cats: ["creative", "media"],
    words: "blender render image images video film music song sound art design visual ui ux style theme svg animation 3d mesh texture storyboard palette color colour icon font typography photo draw sketch"
  },
  {
    id: "build",
    name: "Build",
    ask: "code, tests, git, shipping",
    hue: ["#4f5fb8", "#9aa8ff"],
    cats: ["software-development", "verification", "github"],
    words: "code coding test tests tdd e2e debug debugging git github pr fork branch merge commit review refactor typescript python node rust go build compile lint type release ship bug patch rebase"
  },
  {
    id: "agents",
    name: "Agents",
    ask: "Hermes, models, subagents, memory",
    hue: ["#2b8a93", "#5fd3dc"],
    cats: ["autonomous-ai-agents", "mlops"],
    words: "hermes agent agents model models routing llm subagent delegate swarm orchestration session profile gateway prompt memory skill skills mcp tool tools handoff context token inference"
  },
  {
    id: "operate",
    name: "Operate & secure",
    ask: "machines, secrets, uptime",
    hue: ["#d6453d", "#ff6b5f"],
    cats: ["devops", "operations", "security"],
    words: "secret secrets key keys password vault ssh device host network router disk cleanup backup restore service restart deploy server docker kubernetes monitor uptime log logs incident firewall"
  },
  {
    id: "research",
    name: "Research",
    ask: "finding out, sources, history",
    hue: ["#2f6fd6", "#6ea8ff"],
    cats: ["research", "data-science"],
    words: "research arxiv source sources study paper papers search find history corpus wiki benchmark eval evaluation survey citation dataset digest literature compare analysis analyze"
  },
  {
    id: "connect",
    name: "Connect",
    ask: "mail, calendar, docs, people",
    hue: ["#1f8a5b", "#4fd69a"],
    cats: ["email", "productivity", "apple", "social-media", "note-taking"],
    words: "email mail inbox calendar docs notes office word excel powerpoint pptx docx xlsx pdf meeting chat message messages contact contacts social post share slack discord telegram outline"
  }
];
var WHEEL_BY_ID = Object.fromEntries(WHEEL.map((w, i) => [w.id, { ...w, i }]));
var PROOF = /-(qualification|receipts?|gates?|audit|evidence|verification|parity|proof|review|critic|harness|check)$/;
var words = /* @__PURE__ */ new Map();
WHEEL.forEach((w) => {
  for (const t of w.words.split(/\s+/)) if (t) {
    if (!words.has(t)) words.set(t, []);
    words.get(t).push(w.id);
  }
});
var cats = new Map(WHEEL.flatMap((w) => w.cats.map((c) => [c, w.id])));
var toks = (s) => String(s ?? "").toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
function classify(n) {
  const score = /* @__PURE__ */ new Map();
  const add = (id, w) => score.set(id, (score.get(id) ?? 0) + w);
  toks(n.id ?? n.label).forEach((t, k) => (words.get(t) ?? []).forEach((x) => add(x, k === 0 ? 3 : 2)));
  if (n.category && cats.has(n.category)) add(cats.get(n.category), 2.5);
  for (const t of new Set(toks(n.description))) (words.get(t) ?? []).forEach((x) => add(x, 0.6));
  let best = null, top = 0;
  for (const w of WHEEL) {
    const s = score.get(w.id) ?? 0;
    if (s > top) {
      top = s;
      best = w.id;
    }
  }
  return best;
}

// src/palette.js
var HUES = [
  ["#2b8a93", "#5fd3dc"],
  ["#c27c0e", "#ffbf4d"],
  ["#6d4bc4", "#b59cff"],
  ["#1f8a5b", "#4fd69a"],
  ["#c2457a", "#ff86b8"],
  ["#2f6fd6", "#6ea8ff"],
  ["#d6453d", "#ff6b5f"],
  ["#7a8a1f", "#c8dc5a"],
  ["#4f5fb8", "#9aa8ff"],
  ["#b0552a", "#ffc2a0"],
  ["#1f7a8a", "#7fe0f0"],
  ["#9a3fc4", "#e0a6ff"]
];
var GREY = ["#8a857a", "#8f8a80"];
var hue = (i) => HUES[i % HUES.length];
var band = (id, name, night, color, ask) => ({ id, name, night, color, ask });
var RAMP = {
  ember: [[119, 113, 106], [160, 122, 76], [207, 143, 60], [242, 171, 58], [255, 211, 107]],
  frost: [[93, 108, 143], [125, 147, 196], [163, 186, 240], [205, 220, 255], [255, 255, 255]],
  alarm: [[79, 214, 154], [200, 220, 90], [255, 191, 77], [255, 134, 96], [255, 90, 80]],
  coin: [[110, 120, 130], [95, 180, 160], [120, 215, 150], [205, 225, 110], [255, 215, 100]]
};
var TIME_BANDS = [
  band("day", "Last day", "#ffffff", "#14286b", "within a day of the latest"),
  band("week", "Last week", "#cddcff", "#33508f", "within 7 days"),
  band("month", "Last month", "#a3baf0", "#5d73a8", "within 30 days"),
  band("quarter", "3 months", "#7d93c4", "#8d9cc0", "within 3 months"),
  band("earlier", "Earlier", "#5d6c8f", "#b9c2d6", "more than 3 months before the latest")
];
var DAY = 86400;
var timeBand = (t, latest) => {
  if (!t) return null;
  const d = latest - t;
  return d <= DAY ? "day" : d <= 7 * DAY ? "week" : d <= 30 * DAY ? "month" : d <= 91 * DAY ? "quarter" : "earlier";
};

// src/datasets/common.js
var pretty = (s) => String(s || "").replace(/[-_]+/g, " ").replace(/^./, (c) => c.toUpperCase());
var fmtDate = (t) => t ? new Date(t * 1e3).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "unknown";
var fmtTime = (t) => t ? new Date(t * 1e3).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" }) : "unknown";
var fmtN = (n) => n == null ? "\u2013" : n >= 1e6 ? (n / 1e6).toFixed(1) + "M" : n >= 1e4 ? Math.round(n / 1e3) + "k" : n >= 1e3 ? (n / 1e3).toFixed(1) + "k" : String(n);
var weekOf = (t) => {
  const d = new Date((t || 0) * 1e3);
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7);
  return d.getTime() / 1e3;
};
function groupsOf(rows, dim, fixed = {}) {
  const n = /* @__PURE__ */ new Map(), names = /* @__PURE__ */ new Map();
  for (const r of rows) {
    const [id, name] = dim.of(r);
    n.set(String(id), (n.get(String(id)) ?? 0) + 1);
    names.set(String(id), name);
  }
  const ids = [...n.keys()].sort((a, b) => (dim.order ? dim.order(a) - dim.order(b) : 0) || n.get(b) - n.get(a) || String(a).localeCompare(String(b)));
  return ids.map((id, i) => {
    const f = fixed[id], [color, night] = f?.hue ?? (id === "unset" || id === "unknown" || id === "other" ? GREY : hue(i));
    return { id, name: String(names.get(id) || id), color, night, ask: f?.ask ?? dim.ask?.(id) ?? `${n.get(id)} here` };
  });
}
function assemble(spec, rows, opts = {}) {
  const order = spec.orders.find((o) => o.id === opts.rings) ?? spec.orders[0];
  const [d1, d2, d3] = order.rings.map((id) => ({ id, ...spec.dims[id] }));
  const groups = groupsOf(rows, d1, d1.fixed);
  const items = rows.map((r) => ({ ...spec.item(r), path: [d1.of(r), d2.of(r), d3.of(r)].map(([id, name, rank]) => [String(id), String(name || id), rank ?? 0]), row: r }));
  const dimLenses = Object.entries(spec.dims).filter(([id, d]) => id !== d1.id && d.lens !== false).map(([id, d]) => {
    const g = groupsOf(rows, d, d.fixed);
    return { id, name: d.name, legend: d.legend, groups: g.length ? g : [{ id: "none", name: "None", color: GREY[0], night: GREY[1] }], of: (t) => String(d.of(t.row)[0]) };
  });
  const lenses = [{ id: "path", name: d1.name, legend: d1.legend }, ...dimLenses, ...spec.lenses?.(rows) ?? []];
  const adapter = {
    id: spec.id,
    title: spec.title,
    noun: spec.noun,
    caps: true,
    media: false,
    api: null,
    embedMissing: false,
    levels: [d1.name, d2.name, d3.name, spec.noun[0]],
    groups: groups.length ? groups : [{ id: "none", name: "Nothing yet", color: GREY[0], night: GREY[1], ask: "no data in this window" }],
    lenses,
    radius: spec.radius,
    activity: spec.activity,
    count: spec.count
    // count(items) -> the count line, when one noun will not do
  };
  return { adapter, items, order, orders: spec.orders };
}

// node_modules/atlas-engine/src/core/graph.js
var ROLE = /* @__PURE__ */ new Set(["part", "source", "link"]);
function entityGraph({ nodes = [], edges = [] } = {}, kinds = {}) {
  const byId = /* @__PURE__ */ new Map(), out = /* @__PURE__ */ new Map(), inn = /* @__PURE__ */ new Map(), errors = [];
  for (const n of nodes) {
    if (!n?.id) {
      errors.push("node without id");
      continue;
    }
    if (byId.has(n.id)) errors.push(`node ${n.id} is repeated`);
    byId.set(n.id, n);
    out.set(n.id, []);
    inn.set(n.id, []);
  }
  for (const [t, k] of Object.entries(kinds)) if (!ROLE.has(k?.role)) errors.push(`kind ${t}: role must be part, source or link`);
  const E = [];
  for (const e of edges) {
    if (!byId.has(e?.from) || !byId.has(e?.to)) {
      errors.push(`edge ${e?.from} -${e?.type}-> ${e?.to}: unknown end`);
      continue;
    }
    const k = kinds[e.type] ?? { role: "link" };
    const [a, b] = k.reverse ? [e.to, e.from] : [e.from, e.to];
    const r = { ...e, role: k.role, a, b };
    E.push(r);
    out.get(a).push(r);
    inn.get(b).push(r);
  }
  return { byId, edges: E, out, inn, errors, kinds };
}
function steps(G, id, role, dir) {
  const res = [];
  if (dir !== "up") {
    for (const e of G.out.get(id) ?? []) if (!role || e.role === role) res.push([e.b, e, "down"]);
  }
  if (dir !== "down") {
    for (const e of G.inn.get(id) ?? []) if (!role || e.role === role) res.push([e.a, e, "up"]);
  }
  return res;
}
function walk(G, starts, role, dir, maxDepth = Infinity, keep = () => true) {
  const seen = new Map(starts.map((s) => [s, { depth: 0, via: null, from: null }]));
  let frontier = [...starts];
  for (let d = 1; frontier.length && d <= maxDepth; d++) {
    const next = [];
    for (const id of frontier) for (const [n, e] of steps(G, id, role, dir)) {
      if (seen.has(n) || !keep(G.byId.get(n), e)) continue;
      seen.set(n, { depth: d, via: e, from: id });
      next.push(n);
    }
    frontier = next;
  }
  return seen;
}
function chains(G, id, { max = 12, depth = 8, types = null, cap = 2e3 } = {}) {
  const out = [], ok = types ? new Set(types) : null;
  const go2 = (cur, path, seen) => {
    if (out.length >= cap) return;
    const nx = steps(G, cur, "source", "down").filter(([n, e]) => !seen.has(n) && (!ok || ok.has(e.type)));
    if (!nx.length || path.length >= depth) {
      if (path.length) out.push(path);
      return;
    }
    for (const [n, e] of nx) go2(n, [...path, { id: n, edge: e }], /* @__PURE__ */ new Set([...seen, n]));
  };
  go2(id, [], /* @__PURE__ */ new Set([id]));
  out.sort((a, b) => b.length - a.length);
  const key = (p) => p.map((s) => s.id).join(">");
  const kept = [];
  for (const p of out) if (!kept.some((k) => key(k).startsWith(key(p) + ">") || key(k) === key(p))) kept.push(p);
  return kept.slice(0, max);
}
var REL = { "part:down": "holds", "part:up": "part of", "source:down": "came from", "source:up": "led to", "link:down": "linked", "link:up": "linked" };
function lens2(G, id, { grey = 2, perGroup = 24 } = {}) {
  if (!G.byId.has(id)) return null;
  const groups = /* @__PURE__ */ new Map(), shown = /* @__PURE__ */ new Set([id]);
  for (const [n, e, dir] of steps(G, id, null, "both")) {
    const rel = REL[`${e.role}:${dir}`];
    const g = groups.get(rel) ?? { rel, ids: [], edges: [] };
    if (!g.ids.includes(n) && g.ids.length < perGroup) {
      g.ids.push(n);
      g.edges.push(e);
      shown.add(n);
    }
    groups.set(rel, g);
  }
  const greyed = /* @__PURE__ */ new Set();
  for (const g of groups.values()) {
    let k = 0;
    for (const n of g.ids) for (const [m] of steps(G, n, null, "both")) {
      if (k >= grey) break;
      if (!shown.has(m) && !greyed.has(m)) {
        greyed.add(m);
        k++;
      }
    }
  }
  const hidden = G.byId.size - shown.size - greyed.size;
  return { id, groups: [...groups.values()], shown, grey: greyed, hidden };
}
function route(G, a, b, { maxDepth = 8 } = {}) {
  if (!G.byId.has(a) || !G.byId.has(b)) return null;
  const seen = walk(G, [a], null, "both", maxDepth);
  if (!seen.has(b)) return null;
  const path = [];
  for (let cur = b; cur !== a; cur = seen.get(cur).from) path.unshift({ id: cur, edge: seen.get(cur).via });
  return path;
}

// node_modules/atlas-engine/src/core/similar.js
var clamp2 = (x, a, b) => Math.max(a, Math.min(b, x));
function neighbours(seed, pool, scorers2, { k = 8, whyAt = 0.6, fallback = "close overall" } = {}) {
  const rows = [];
  for (const u of pool) {
    if (u === seed || u.id === seed.id) continue;
    rows.push({ t: u, s: scorers2.map((sc) => sc.score(seed, u)) });
  }
  scorers2.forEach((sc, j) => {
    if (!sc.rescale) return;
    const vs = rows.map((r) => r.s[j]).filter((x) => x != null).sort((a, b) => a - b);
    const lo = vs[Math.floor(vs.length * 0.5)] ?? 0, hi = vs[vs.length - 1] ?? 1;
    for (const r of rows) if (r.s[j] != null) r.s[j] = clamp2((r.s[j] - lo) / Math.max(1e-6, hi - lo), 0, 1);
  });
  for (const r of rows) {
    let s = 0, w = 0;
    scorers2.forEach((sc, j) => {
      if (r.s[j] != null) {
        s += sc.w * r.s[j];
        w += sc.w;
      }
    });
    r.score = w ? s / w : 0;
  }
  rows.sort((a, b) => b.score - a.score);
  return rows.slice(0, k).map((r) => {
    const why = scorers2.map((sc, j) => sc.why && r.s[j] != null && r.s[j] >= whyAt ? sc.why(seed, r.t, r.s[j]) : null).filter(Boolean);
    return { t: r.t, score: r.score, parts: Object.fromEntries(scorers2.map((sc, j) => [sc.id, r.s[j]])), why: why.length ? why.slice(0, 3).join(" \xB7 ") : fallback };
  });
}

// src/links.js
var KINDS = {
  spawned_by: { role: "source", verb: ["was spawned by", "spawned"] },
  refused_by: { role: "source", verb: ["was refused by", "refused"] },
  // order only: a repeat is not recorded derivation, so it never enters a chain (chains walk "source" edges only)
  retries: { role: "link", verb: ["repeated", "was repeated by"] },
  holds: { role: "part", verb: ["holds", "is part of"] },
  loaded: { role: "link", verb: ["loaded", "was loaded by"] },
  declares: { role: "link", verb: ["declares", "is declared by"] }
};
var PROJECTIONS = {
  lineage: { name: "Lineage", types: ["spawned_by"], depth: 8 },
  friction: { name: "Friction", types: ["holds", "refused_by", "retries"], depth: 4 },
  knowhow: { name: "Know-how", types: ["loaded", "declares"], depth: 4 },
  // lens and neighbours only: never a route
  declared: { name: "Declared", types: ["declares"], depth: 4 }
};
var TIER_NOTE = { Recorded: "recorded in the store", Declared: "the author lists it", Order: "order only: it says the call came again, not why" };
var skillName = (id) => String(id).replace(/^skill:/, "");
function buildLinks(payload, sessions = []) {
  const nodes = /* @__PURE__ */ new Map();
  for (const n of payload?.nodes ?? []) if (n?.id) nodes.set(n.id, { ...n });
  for (const s of sessions) if (s?.id) nodes.set(String(s.id), { id: String(s.id), type: "session", label: s.title || `Session ${String(s.id).slice(-6)}`, state: "on-map", source: s.source });
  const edges = [];
  for (const e of payload?.edges ?? []) {
    for (const end of [e.from, e.to]) if (!nodes.has(end)) nodes.set(end, { id: end, type: end.startsWith("skill:") ? "skill" : "session", label: skillName(end), state: "off-map" });
    edges.push(e);
  }
  const all = [...nodes.values()];
  const hub = (id) => nodes.get(id)?.hub || nodes.get(id)?.state === "redacted";
  const project = (name) => {
    const P = PROJECTIONS[name], keep = new Set(P.types);
    const es = edges.filter((e) => keep.has(e.type) && !(e.type === "loaded" && hub(e.to)));
    const used = new Set(es.flatMap((e) => [e.from, e.to]));
    const G2 = entityGraph({ nodes: all.filter((n) => used.has(n.id)), edges: es }, KINDS);
    return G2;
  };
  const G = {};
  for (const name of Object.keys(PROJECTIONS)) G[name] = project(name);
  const full = entityGraph({ nodes: all, edges }, KINDS);
  const by = (id, type) => edges.filter((e) => e.type === type && (e.from === id || e.to === id));
  return { nodes, edges, G, full, coverage: payload?.coverage ?? {}, sessions: payload?.sessions ?? {}, hubShare: payload?.hubShare ?? 0.15, hub, by };
}
function sentence(L, path, start) {
  let prev2 = start;
  return path.map(({ id, edge }) => {
    const fwd = edge.from === prev2, K = KINDS[edge.type] ?? { verb: ["is linked to", "is linked to"] };
    const s = { from: prev2, to: id, type: edge.type, tier: edge.tier, text: `${label(L, prev2)} ${K.verb[fwd ? 0 : 1]} ${label(L, id)}`, evidence: edge.evidence };
    prev2 = id;
    return s;
  });
}
var label = (L, id) => L.nodes.get(id)?.label ?? skillName(id);
function explain(L, a, b) {
  if (a === b) return { found: false, same: true, lines: [] };
  const names = L.nodes.get(a)?.type === "skill" && L.nodes.get(b)?.type === "skill" ? ["declared"] : ["lineage", "friction"];
  for (const name of names) {
    const G = L.G[name], P = PROJECTIONS[name];
    if (!G.byId.has(a) || !G.byId.has(b)) continue;
    const path = route(G, a, b, { maxDepth: P.depth });
    if (path) return { found: true, projection: P.name, lines: sentence(L, path, a), via: path.map((p) => p.id) };
  }
  return { found: false, lines: [], note: "no recorded connection (a missing link is not recorded, not proof there is none)" };
}
function lineage(L, id) {
  const G = L.G.lineage;
  if (!G.byId.has(id)) return { up: [], down: [] };
  const up = chains(G, id, { types: ["spawned_by"], max: 4 }).map((p) => sentence(L, p, id));
  const l = lens2(G, id, { perGroup: 24 }), kids = l.groups.find((g) => g.rel === "led to");
  return { up, down: kids ? kids.ids.map((k, i) => ({ id: k, edge: kids.edges[i], name: label(L, k) })) : [] };
}
function friction(L, id) {
  const G = L.G.friction;
  if (!G.byId.has(id)) return [];
  const held = (G.out.get(id) ?? []).filter((e) => e.type === "holds").map((e) => e.b);
  return held.map((att2) => {
    const node = G.byId.get(att2);
    const rule = (G.out.get(att2) ?? []).find((e) => e.type === "refused_by");
    const again = (G.out.get(att2) ?? []).find((e) => e.type === "retries");
    return { id: att2, name: node.label, state: node.state, rule: rule ? { id: rule.b, label: label(L, rule.b), evidence: rule.evidence } : null, repeat: again ? { of: again.b, evidence: again.evidence } : null };
  }).sort((x, y) => (y.state === "blocked") - (x.state === "blocked") || x.id.localeCompare(y.id));
}
function skillsOf(L, id) {
  return L.by(id, "loaded").filter((e) => e.from === id).map((e) => ({ id: e.to, name: skillName(e.to), n: e.n, evidence: e.evidence, hub: !!L.hub(e.to), state: L.nodes.get(e.to)?.state }));
}
function descriptors(L, id) {
  const s = L.sessions[id];
  return s ? { results: s.results ?? 0, flagged: s.flagged ?? 0, blocks: s.blocks ?? 0, retries: s.retries ?? 0, skills: s.skills ?? 0 } : null;
}
function scorers(L) {
  const loaded2 = /* @__PURE__ */ new Map(), rules = /* @__PURE__ */ new Map();
  for (const e of L.edges) if (e.type === "loaded" && !L.hub(e.to)) {
    if (!loaded2.has(e.from)) loaded2.set(e.from, /* @__PURE__ */ new Set());
    loaded2.get(e.from).add(e.to);
  }
  const att2 = /* @__PURE__ */ new Map();
  for (const e of L.edges) if (e.type === "holds") att2.set(e.to, e.from);
  for (const e of L.edges) if (e.type === "refused_by") {
    const s = att2.get(e.from);
    if (!s) continue;
    if (!rules.has(s)) rules.set(s, /* @__PURE__ */ new Set());
    rules.get(s).add(e.to);
  }
  const parent = /* @__PURE__ */ new Map();
  for (const e of L.edges) if (e.type === "spawned_by") parent.set(e.from, e.to);
  const count2 = /* @__PURE__ */ new Map();
  for (const set of loaded2.values()) for (const k of set) count2.set(k, (count2.get(k) ?? 0) + 1);
  const w = (k) => 1 / Math.log2(2 + (count2.get(k) ?? 1));
  const jac = (A, B) => {
    if (!A?.size || !B?.size) return null;
    let i = 0, u = 0;
    const all = /* @__PURE__ */ new Set([...A, ...B]);
    for (const k of all) {
      const wk = w(k);
      u += wk;
      if (A.has(k) && B.has(k)) i += wk;
    }
    return u ? i / u : null;
  };
  const kin = (a, b) => {
    const pa = parent.get(a), pb = parent.get(b);
    return pa === b || pb === a || pa && pa === pb ? 1 : null;
  };
  return [
    { id: "skills", w: 0.4, score: (a, b) => jac(loaded2.get(a.id), loaded2.get(b.id)), why: (a, b) => `both loaded ${[...loaded2.get(a.id) ?? []].filter((k) => loaded2.get(b.id)?.has(k)).slice(0, 2).map(skillName).join(", ")}` },
    {
      id: "rule",
      w: 0.35,
      score: (a, b) => {
        const A = rules.get(a.id), B = rules.get(b.id);
        return A && B ? [...A].some((r) => B.has(r)) ? 1 : 0 : null;
      },
      why: (a, b) => `both refused by ${label(L, [...rules.get(a.id)].find((r) => rules.get(b.id).has(r))).slice(0, 48)}`
    },
    { id: "kin", w: 0.25, score: (a, b) => kin(a.id, b.id), why: () => "recorded parent, child or sibling" }
  ];
}
function similar(L, seed, pool, { k = 5, floor = 0.25 } = {}) {
  return neighbours(seed, pool, scorers(L), { k: k * 3, whyAt: 0.5, fallback: "" }).filter((r) => r.why && r.score >= floor).slice(0, k).map((r) => ({ id: r.t.id, name: r.t.name, why: r.why, score: r.score }));
}

// src/datasets/skills.js
var ORIGINS = {
  agent: band("agent", "Agent-made", "#7ee0c8", "#1f8a72", "the agent wrote it"),
  learn: band("learn", "Taught", "#e0a6ff", "#9a3fc4", "you taught it"),
  used: band("used", "Installed", "#c9c2b2", "#7d786e", "came installed"),
  memory: band("memory", "Agent notes", "#ff9f43", "#d9480f", "what the agent noted"),
  profile: band("profile", "About you", "#ffc2a0", "#b0552a", "what it knows about you")
};
var ORIGIN_ORDER = Object.keys(ORIGINS);
var originOf = (n) => n.kind === "memory" ? n.memorySource === "profile" ? "profile" : "memory" : n.createdBy === "agent" ? "agent" : n.createdBy === "learn" ? "learn" : "used";
var USE = [["never", "Never"], ["once", "Once"], ["few", "A few"], ["often", "Often"], ["constant", "Constantly"]];
var useBand = (n) => {
  const u = n.useCount ?? 0;
  return u <= 0 ? 0 : u === 1 ? 1 : u < 5 ? 2 : u < 20 ? 3 : 4;
};
var count = (xs) => xs.reduce((m, k) => m.set(k, (m.get(k) ?? 0) + 1), /* @__PURE__ */ new Map());
function buildSkills(graph, opts = {}) {
  const nodes = (graph?.nodes ?? []).filter((n) => n && n.id);
  const adj = /* @__PURE__ */ new Map(), link = (a, b) => {
    if (!adj.has(a)) adj.set(a, /* @__PURE__ */ new Set());
    adj.get(a).add(b);
  };
  for (const e of graph?.edges ?? []) {
    link(e.source, e.target);
    link(e.target, e.source);
  }
  const L = opts.links ? buildLinks(opts.links, []) : null, bare = (id) => String(id).replace(/^skill:/, "");
  const ids = new Set(nodes.map((n) => n.id));
  const declares = L ? L.edges.filter((e) => e.type === "declares") : [];
  const dec = /* @__PURE__ */ new Map(), dlink = (a, b) => {
    if (!dec.has(a)) dec.set(a, /* @__PURE__ */ new Set());
    dec.get(a).add(b);
  };
  for (const e of declares) {
    const a = bare(e.from), b = bare(e.to);
    if (ids.has(a) && ids.has(b)) {
      dlink(a, b);
      dlink(b, a);
    }
  }
  const dOut = (id) => declares.filter((e) => bare(e.from) === id), dIn = (id) => declares.filter((e) => bare(e.to) === id);
  const loadedIn = (id) => L?.nodes.get(`skill:${id}`)?.m?.loadSessions ?? null;
  const related = (id) => [...(dec.size ? dec : adj).get(id) ?? []];
  const graphLinked = (id) => [...adj.get(id) ?? []];
  const wedge = /* @__PURE__ */ new Map();
  for (const n of nodes) if (n.kind !== "memory") wedge.set(n.id, classify(n) ?? "build");
  for (const n of nodes) if (n.kind === "memory") {
    const votes = [...count(graphLinked(n.id).map((id) => wedge.get(id)).filter(Boolean)).entries()].sort((a, b) => b[1] - a[1] || WHEEL_BY_ID[a[0]].i - WHEEL_BY_ID[b[0]].i)[0];
    wedge.set(n.id, votes?.[0] ?? classify({ id: "", description: n.label }) ?? "agents");
  }
  const gN = count(nodes.map((n) => wedge.get(n.id))), key = (n) => String(n.id).split(/[-_:]/)[0] || n.id;
  const kN = count(nodes.map((n) => wedge.get(n.id) + "|" + key(n)));
  const family = (n) => {
    const g = wedge.get(n.id);
    if (n.kind === "memory") return ["~mem", "memories", 1e9];
    if (gN.get(g) <= 8) return ["all", WHEEL_BY_ID[g].name, 0];
    const k = key(n), m = kN.get(g + "|" + k);
    return m >= Math.max(3, Math.ceil(gN.get(g) / 12)) ? [k, pretty(k), -m] : ["more", "more", 1e8];
  };
  const latest = Math.max(0, ...nodes.map((n) => n.timestamp ?? 0));
  const spec = {
    id: "skills",
    title: "Skills & memories",
    noun: ["item", "items"],
    // two kinds of thing on one map: the count names both
    count: (items) => {
      const m = items.filter((n) => n.kind === "memory").length, k = items.length - m, w = (n, one, many) => `${n} ${n === 1 ? one : many}`;
      return [k ? w(k, "skill", "skills") : null, m ? w(m, "memory", "memories") : null].filter(Boolean).join(" \xB7 ");
    },
    dims: {
      purpose: {
        name: "Purposes",
        legend: "what it's for",
        of: (n) => {
          const w = WHEEL_BY_ID[wedge.get(n.id)];
          return [w.id, w.name, w.i];
        },
        order: (id) => WHEEL_BY_ID[id]?.i ?? 99,
        fixed: Object.fromEntries(WHEEL.map((w) => [w.id, { hue: w.hue, ask: w.ask }]))
      },
      family: { name: "Family", legend: "name prefix", of: family, lens: false },
      origin: {
        name: "Origin",
        legend: "who put it there",
        of: (n) => {
          const o = originOf(n);
          return [o, ORIGINS[o].name, ORIGIN_ORDER.indexOf(o)];
        },
        order: (id) => ORIGIN_ORDER.indexOf(id),
        fixed: Object.fromEntries(ORIGIN_ORDER.map((o) => [o, { hue: [ORIGINS[o].color, ORIGINS[o].night], ask: ORIGINS[o].ask }]))
      }
    },
    orders: [{ id: "purpose", name: "Purpose \u2192 family \u2192 origin", rings: ["purpose", "family", "origin"] }, { id: "origin", name: "Origin \u2192 purpose \u2192 family", rings: ["origin", "purpose", "family"] }],
    lenses: () => [
      ...L ? [{
        id: "declared",
        name: "Declared vs loaded",
        legend: "what authors link \u2194 what sessions loaded",
        none: "Memories",
        groups: [["both", "Linked and loaded", "an author links it and a session loaded it"], ["linked", "Linked, no load seen", "an author links it; none of the sessions on this map loaded it by a name this home knows (opaque loads and hidden sessions are not counted)"], ["loaded", "Loaded, not linked", "sessions on this map loaded it; no author links it"], ["neither", "Neither seen", "no link and no load seen"], ["unread", "Load count not read", "the connections pass has no count for it"]].map(([id, name, ask], i) => ({ id, name, ask, color: `rgb(${RAMP.ember[Math.min(i, 4)].map((c) => Math.round(c * 0.72))})`, night: `rgb(${RAMP.ember[Math.min(i, 4)]})` })),
        of: (t) => {
          if (t.kind === "memory") return null;
          const n = loadedIn(t.id);
          if (n == null) return "unread";
          const l = dOut(t.id).length + dIn(t.id).length > 0, s = n > 0;
          return l && s ? "both" : l ? "linked" : s ? "loaded" : "neither";
        }
      }] : [],
      { id: "time", name: "Time", legend: "long ago \u2194 just now", groups: [...TIME_BANDS].reverse(), of: (t) => timeBand(t.row.timestamp, latest) },
      {
        id: "use",
        name: "Use",
        legend: "never \u2194 constantly",
        groups: USE.map(([id, name], i) => ({ id, name, color: `rgb(${RAMP.ember[i].map((c) => Math.round(c * 0.72))})`, night: `rgb(${RAMP.ember[i]})`, ask: name.toLowerCase() })),
        of: (t) => t.row.kind === "memory" ? null : USE[useBand(t.row)][0],
        none: "Memories"
      }
    ],
    radius: (t) => t.ts || null,
    activity: (t) => {
      const age = latest - (t.ts || 0);
      return age < 86400 ? 1 - age / 86400 : 0;
    },
    item: (n) => ({
      id: String(n.id),
      name: n.label || n.id,
      sub: n.kind === "memory" ? "memory" : `${n.useCount ?? 0} uses`,
      kind: n.kind,
      ts: n.timestamp ?? 0,
      born: n.createdAt ?? n.timestamp ?? 0,
      m: { uses: n.kind === "memory" ? null : n.useCount ?? 0 },
      pinned: !!n.pinned,
      proof: PROOF.test(String(n.id))
    })
  };
  const built = assemble(spec, nodes, opts);
  const sectionsFor = (t) => {
    const out = [], on = (id) => built.byId?.has(id) || ids.has(id), mk = (e, id) => {
      const n2 = L.nodes.get(`skill:${id}`);
      return { text: `${id}${n2?.state === "missing" ? " (no SKILL.md in this home)" : ""}`, sub: e.evidence, pick: on(id) ? id : null };
    };
    const o = dOut(t.id), i = dIn(t.id);
    if (o.length) out.push({ id: "declares", title: "Declares related", tag: "Declared", note: TIER_NOTE.Declared, rows: o.map((e) => mk(e, bare(e.to))) });
    if (i.length) out.push({ id: "declared_by", title: "Declared by", tag: "Declared", note: TIER_NOTE.Declared, rows: i.map((e) => mk(e, bare(e.from))) });
    const n = loadedIn(t.id), node = L.nodes.get(`skill:${t.id}`);
    if (n != null) out.push({ id: "loaded", title: "Loaded in sessions", tag: "Recorded", note: node?.hub ? "loaded by most sessions: left out of routes and similarity" : "a load, not proof the skill was used or helped", rows: [{ text: `${n} ${n === 1 ? "session" : "sessions"} in this window`, sub: `${L.coverage.skill_calls ?? 0} skill_view calls read, ${L.coverage.redacted_calls ?? 0} opaque` }] });
    return out;
  };
  return {
    ...built,
    links: L,
    related,
    source: graph?.source ?? "core",
    pins: [{ id: "proof", label: "Proof skills", test: (t) => t.proof }, { id: "memories", label: "Memories", test: (t) => t.kind === "memory" }],
    card: (t) => ({
      kicker: [built.adapter.groups.find((G) => G.id === t.path[0][0])?.name, t.kind === "memory" ? "memory" : ORIGINS[originOf(t.row)].name].filter(Boolean).join(" \xB7 "),
      title: t.name,
      meta: t.kind === "memory" ? [`saved ${fmtDate(t.ts)}`] : [`${t.row.useCount ?? 0} ${t.row.useCount === 1 ? "use" : "uses"}`, `learned ${fmtDate(t.born)}`, `last active ${fmtDate(t.ts)}`],
      note: t.row.description,
      sections: L && t.kind !== "memory" ? sectionsFor(t) : [],
      text: { path: `/node?id=${encodeURIComponent(t.id)}` },
      links: related(t.id)
    })
  };
}

// src/datasets/sessions.js
var taskOf = (title) => String(title ?? "").replace(/\s+#\d+$/, "").trim().toLowerCase();
function buildSessions(payload, opts = {}) {
  const rows = (payload?.sessions ?? []).filter((s) => s && s.id);
  const latest = Math.max(0, ...rows.map((s) => s.last ?? s.started ?? 0));
  const hasCost = rows.some((s) => s.cost != null);
  const L = opts.links ? buildLinks(opts.links, rows) : null;
  const grp = (list) => list.map(([id, name, ask], i) => {
    const [color, night] = id === "none" || id === "unread" ? GREY : hue(i);
    return { id, name, color, night, ask };
  });
  const lineageOf = (t) => {
    const kin = L.by(t.id, "spawned_by");
    return kin.some((e) => e.to === t.id) ? "spawned" : kin.some((e) => e.from === t.id) ? "child" : t.row.source === "subagent" ? "orphan" : "top";
  };
  const troubleOf = (t) => {
    if (!(t.row.toolCalls > 0)) return "none";
    const d = descriptors(L, t.id);
    return d?.blocks ? "blocked" : d?.retries ? "retried" : d?.flagged ? "flagged" : "clean";
  };
  const wk = (s) => {
    const w = weekOf(s.started);
    return [String(w), "Week of " + new Date(w * 1e3).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" }), -w];
  };
  const descM = (id) => {
    const d = L && descriptors(L, String(id));
    return d ? { flagged: d.flagged, blocks: d.blocks, retries: d.retries } : {};
  };
  const spec = {
    id: "sessions",
    title: "Sessions",
    noun: ["session", "sessions"],
    dims: {
      source: { name: "Source", legend: "where it ran", of: (s) => [s.source || "unknown", pretty(s.source || "unknown")], ask: () => "sessions started here" },
      model: { name: "Model", legend: "which model", of: (s) => [s.model || "unset", s.model || "No model"] },
      week: { name: "Week", legend: "when it started", of: wk, order: (id) => -Number(id), lens: false }
    },
    orders: [
      { id: "source", name: "Source \u2192 model \u2192 week", rings: ["source", "model", "week"] },
      { id: "model", name: "Model \u2192 source \u2192 week", rings: ["model", "source", "week"] },
      { id: "week", name: "Week \u2192 source \u2192 model", rings: ["week", "source", "model"] }
    ],
    lenses: () => [
      { id: "time", name: "Time", legend: "long ago \u2194 just now", groups: [...TIME_BANDS].reverse(), of: (t) => timeBand(t.ts, latest) },
      { id: "size", name: "Size", legend: "few \u2194 many messages", key: "messages", bands: ["Tiny", "Short", "Medium", "Long", "Huge"], stops: RAMP.ember, color: true },
      { id: "tokens", name: "Tokens", legend: "light \u2194 heavy", key: "tokens", bands: ["Light", "Modest", "Medium", "Heavy", "Heaviest"], stops: RAMP.frost, color: true },
      ...L ? [
        {
          id: "lineage",
          name: "Lineage",
          legend: "who spawned whom, as recorded",
          of: lineageOf,
          groups: grp([["spawned", "Spawned others", "has recorded child sessions"], ["child", "Spawned by another", "has a recorded parent"], ["orphan", "Subagent, parent not recorded", "a subagent with no parent id in the store"], ["top", "Top-level", "not a subagent"]])
        },
        {
          id: "trouble",
          name: "Trouble",
          legend: `flagged = a structured result reads as an error, not a verdict (${L.coverage.classifiable ?? "?"} of ${L.coverage.results ?? "?"} results are structured; the rest are not read)`,
          of: troubleOf,
          groups: grp([["blocked", "Refused by a guard", "a result began BLOCKED"], ["retried", "Repeated a flagged call", "same tool, same arguments, after a flagged result"], ["flagged", "Had flagged results", "a result read as an error"], ["clean", "No flagged result", "no structured result read as an error"], ["none", "No tool calls", "nothing to read"]])
        }
      ] : [],
      ...hasCost ? [{ id: "cost", name: "Cost", legend: "cheap \u2194 costly", key: "cost", bands: ["Cheapest", "Cheap", "Medium", "Costly", "Costliest"], stops: RAMP.coin, color: true, none: "No cost recorded" }] : []
    ],
    radius: (t) => t.ts || null,
    activity: (t) => {
      const age = latest - (t.row.last || t.ts || 0);
      return age < 3600 ? 1 - age / 3600 : 0;
    },
    item: (s) => ({
      id: String(s.id),
      name: s.title || `Untitled ${String(s.id).slice(-6)}`,
      sub: `${s.messages ?? 0} messages`,
      ts: s.started ?? 0,
      born: s.started ?? 0,
      m: { messages: s.messages ?? 0, tokens: (s.tokensIn ?? 0) + (s.tokensOut ?? 0), cost: s.cost ?? null, ...descM(s.id) },
      pinned: !!s.pinned
    })
  };
  const built = assemble(spec, rows, opts);
  const byId = new Map(built.items.map((t) => [t.id, t]));
  const runs = /* @__PURE__ */ new Map();
  for (const s of rows) {
    const k = taskOf(s.title);
    if (k) runs.set(k, [...runs.get(k) ?? [], String(s.id)]);
  }
  const sameAs = (s) => {
    const r = runs.get(taskOf(s.title));
    return r && r.length > 1 ? r : null;
  };
  const sectionsFor = (t) => {
    const out = [], on = (id) => byId.has(id), pick = (id) => on(id) ? id : null, d = descriptors(L, t.id), cov = L.coverage;
    const lin = lineage(L, t.id);
    const rows2 = [];
    for (const path of lin.up.slice(0, 2)) for (const s of path) rows2.push({ text: s.text, sub: s.evidence, pick: pick(s.to) });
    for (const k of lin.down.slice(0, 8)) rows2.push({ text: `${k.name} was spawned by this session`, sub: k.edge.evidence, pick: pick(k.id) });
    if (lin.down.length > 8) rows2.push({ text: `+${lin.down.length - 8} more spawned sessions` });
    if (!rows2.length && s_isSub(t)) rows2.push({ text: "Parent not recorded: this subagent session has no parent id in the store", tag: "Not recorded" });
    if (rows2.length) out.push({ id: "lineage", title: "Lineage", tag: "Recorded", note: `${TIER_NOTE.Recorded}. Only ${cov.children ?? 0} spawn links are recorded in this window; a missing parent is not recorded, never "root"`, rows: rows2 });
    const fr = friction(L, t.id);
    if (d && d.flagged) out.push({
      id: "friction",
      title: "Friction",
      tag: fr.some((a) => a.repeat) ? "Recorded \xB7 Order" : "Recorded",
      note: `${d.flagged} of ${d.results} results read as errors (flagged, not a verdict; only structured results are read)${d.blocks ? ` \xB7 ${d.blocks} refused by a guard` : ""}`,
      rows: fr.slice(0, 8).map((a) => ({ text: a.rule ? `${a.name} was refused by: ${a.rule.label}` : `${a.name} ${a.state === "error" ? "returned an error" : ""}`.trim() + (a.repeat ? ", a repeat of an earlier flagged call" : ""), sub: a.rule?.evidence ?? a.repeat?.evidence }))
    });
    const sk = skillsOf(L, t.id);
    if (sk.length) out.push({
      id: "skills",
      title: "Skills loaded",
      tag: "Recorded",
      note: "a load, not proof the skill was used or helped",
      rows: sk.slice(0, 8).map((k) => ({ text: `${k.name}${k.n > 1 ? ` \xD7${k.n}` : ""}${k.state === "redacted" ? " (opaque in this data)" : k.hub ? " (loaded by most sessions)" : ""}`, sub: k.evidence }))
    });
    const sim = similar(L, t, built.items);
    if (sim.length) out.push({ id: "similar", title: "Similar", tag: "Hypothesis", note: "resemblance on stated reasons, not a cause", rows: sim.map((x) => ({ text: x.name, sub: x.why, pick: x.id })) });
    return out;
  };
  const s_isSub = (t) => t.row.source === "subagent";
  return {
    ...built,
    total: payload?.total ?? rows.length,
    truncated: !!payload?.truncated,
    links: L,
    explain: L ? (a, b) => explain(L, a, b) : null,
    // arcs: the recorded parent and children that are dots on this map (direct, one type)
    related: (id) => L ? L.by(id, "spawned_by").map((e) => e.from === id ? e.to : e.from).filter((x) => byId.has(x)) : [],
    pins: [
      { id: "tools", label: "Used tools", test: (t) => (t.row.toolCalls ?? 0) > 0 },
      { id: "children", label: "Delegated", test: (t) => !!t.row.parent },
      ...L ? [{ id: "blocked", label: "Refused by a guard", test: (t) => (descriptors(L, t.id)?.blocks ?? 0) > 0 }, { id: "retried", label: "Repeated a flagged call", test: (t) => (descriptors(L, t.id)?.retries ?? 0) > 0 }] : []
    ],
    card: (t) => {
      const s = t.row, same = sameAs(s);
      return {
        kicker: [pretty(s.source), s.model].filter(Boolean).join(" \xB7 "),
        title: t.name,
        meta: [
          same ? `this task ran ${same.length} times (sessions with this title)` : null,
          `started ${fmtTime(s.started)}`,
          s.ended ? `ended ${fmtTime(s.ended)}` : "no end recorded",
          `${s.messages ?? 0} messages \xB7 ${s.toolCalls ?? 0} tool calls`,
          `${fmtN(s.tokensIn ?? 0)} tokens in \xB7 ${fmtN(s.tokensOut ?? 0)} out`,
          s.cost != null ? `cost $${Number(s.cost).toFixed(s.cost < 1 ? 3 : 2)}` : null,
          s.parent ? "spawned by another session" : null
        ].filter(Boolean),
        chips: s.tools ?? [],
        chipsLabel: "Top tools",
        sections: L ? sectionsFor(t) : [],
        actions: [
          { id: "open", label: "Open session", session: s.id },
          { id: "trace", label: "Show its trace", trace: s.id },
          ...same ? [{ id: "same", label: `Show all ${same.length} runs`, same }] : []
        ]
      };
    }
  };
}

// src/datasets/tools.js
var USE2 = [["rare", "Rare", 5], ["some", "Some", 25], ["often", "Often", 100], ["heavy", "Heavy", Infinity]];
var HEALTH = {
  clean: band("clean", "Clean", "#4fd69a", "#1f8a5b", "no failed results"),
  flaky: band("flaky", "Some failures", "#ffbf4d", "#c27c0e", "under 10% failed"),
  failing: band("failing", "Failing", "#ff6b5f", "#d6453d", "10% or more failed"),
  unknown: band("unknown", "No results seen", "#8f8a80", "#8a857a", "calls without a stored result")
};
var HEALTH_ORDER = ["clean", "flaky", "failing", "unknown"];
var useOf = (t) => USE2.findIndex((u) => (t.calls ?? 0) < u[2]);
var healthOf = (t) => t.failRate == null ? "unknown" : t.failRate === 0 ? "clean" : t.failRate < 0.1 ? "flaky" : "failing";
function buildTools(payload, opts = {}) {
  const rows = (payload?.tools ?? []).filter((t) => t && t.name);
  const latest = Math.max(0, ...rows.map((t) => t.last ?? 0));
  const spec = {
    id: "tools",
    title: "Tool calls",
    noun: ["tool", "tools"],
    dims: {
      toolset: { name: "Toolset", legend: "which toolset", of: (t) => [t.toolset || "other", pretty(t.toolset || "other")] },
      use: {
        name: "Use",
        legend: "rare \u2194 heavy",
        of: (t) => {
          const i = useOf(t);
          return [USE2[i][0], USE2[i][1], i];
        },
        order: (id) => USE2.findIndex((u) => u[0] === id),
        fixed: Object.fromEntries(USE2.map(([id, name], i) => [id, { hue: [`rgb(${RAMP.ember[i + 1].map((c) => Math.round(c * 0.72))})`, `rgb(${RAMP.ember[i + 1]})`], ask: name.toLowerCase() }]))
      },
      health: {
        name: "Failures",
        legend: "clean \u2194 failing",
        of: (t) => {
          const h = healthOf(t);
          return [h, HEALTH[h].name, HEALTH_ORDER.indexOf(h)];
        },
        order: (id) => HEALTH_ORDER.indexOf(id),
        fixed: Object.fromEntries(HEALTH_ORDER.map((h) => [h, { hue: [HEALTH[h].color, HEALTH[h].night], ask: HEALTH[h].ask }]))
      }
    },
    orders: [
      { id: "toolset", name: "Toolset \u2192 use \u2192 failures", rings: ["toolset", "use", "health"] },
      { id: "use", name: "Use \u2192 toolset \u2192 failures", rings: ["use", "toolset", "health"] },
      { id: "health", name: "Failures \u2192 toolset \u2192 use", rings: ["health", "toolset", "use"] }
    ],
    lenses: () => [
      { id: "recency", name: "Recency", legend: "long ago \u2194 just now", groups: [...TIME_BANDS].reverse(), of: (t) => timeBand(t.ts, latest) },
      { id: "reach", name: "Reach", legend: "one session \u2194 many", key: "sessions", bands: ["Narrow", "Few", "Several", "Many", "Everywhere"], stops: RAMP.frost, color: true }
    ],
    radius: (t) => t.m.calls,
    activity: (t) => {
      const age = latest - (t.ts || 0);
      return age < 3600 ? 1 - age / 3600 : 0;
    },
    item: (t) => ({ id: "tool:" + t.name, name: t.name, sub: `${t.calls} calls`, ts: t.last ?? 0, born: t.first ?? t.last ?? 0, m: { calls: t.calls, sessions: t.sessions, fail: t.failRate } })
  };
  const built = assemble(spec, rows, opts);
  return {
    ...built,
    related: () => [],
    scanned: payload?.sessionsScanned ?? 0,
    truncated: !!payload?.truncated,
    pins: [{ id: "failing", label: "Has failures", test: (t) => (t.row.errors ?? 0) + (t.row.refused ?? 0) > 0 }],
    card: (t) => {
      const r = t.row;
      return {
        kicker: pretty(r.toolset || "other"),
        title: t.name,
        meta: [`${r.calls} calls in ${r.sessions} sessions`, r.results ? `${r.errors} errors \xB7 ${r.refused} refused of ${r.results} results (${Math.round((r.failRate ?? 0) * 100)}%)` : "no stored results", `last used ${fmtTime(r.last)}`],
        note: "Outcomes are inferred from the stored result text.",
        rows: (r.recent ?? []).map((c) => ({ title: c.title || "Untitled session", sub: [fmtTime(c.t), c.outcome, c.args?.text ?? (c.args?.keys?.length ? `args: ${c.args.keys.join(", ")}` : null)].filter(Boolean).join(" \xB7 "), trace: c.session, tone: c.outcome })),
        rowsLabel: "Recent calls"
      };
    }
  };
}

// src/datasets/traces.js
var KINDS2 = {
  user: band("user", "User turns", "#6ea8ff", "#2f6fd6", "what was asked"),
  assistant: band("assistant", "Replies", "#b59cff", "#6d4bc4", "what the model said"),
  call: band("call", "Tool calls", "#ffbf4d", "#c27c0e", "tools the model reached for"),
  result: band("result", "Results", "#4fd69a", "#1f8a5b", "what came back")
};
var KIND_ORDER = ["user", "assistant", "call", "result"];
var OUT = {
  ok: band("ok", "Worked", "#4fd69a", "#1f8a5b", "result looks fine"),
  error: band("error", "Errors", "#ff6b5f", "#d6453d", "result looks like an error"),
  refused: band("refused", "Refused", "#ffbf4d", "#c27c0e", "blocked or denied")
};
var OUT_ORDER = ["ok", "error", "refused"];
var short = (s, n = 28) => {
  const c = [...String(s ?? "").replace(/\s+/g, " ").trim()];
  return c.length <= n ? c.join("") : c.slice(0, n - 1).join("").replace(/[\s…]+$/, "") + "\u2026";
};
var label2 = (e) => e.kind === "user" ? `Turn ${e.turn}` : e.kind === "assistant" ? "Reply" : e.name || e.kind;
function buildTraces(payload, opts = {}) {
  const sessions = (payload?.sessions ?? []).filter((s) => s && s.id);
  const rows = [];
  sessions.forEach((s, si) => {
    const events = s.events ?? [];
    const outcome = new Map(events.filter((e) => e.kind === "result" && e.call).map((e) => [e.call, e.outcome]));
    events.forEach((e, i) => rows.push({ ...e, sid: s.id, si, i, stitle: s.title || `Untitled ${String(s.id).slice(-6)}`, out: e.kind === "result" ? e.outcome ?? null : e.kind === "call" ? outcome.get(e.call) ?? null : null }));
  });
  const spec = {
    id: "traces",
    title: "Event traces",
    noun: ["event", "events"],
    dims: {
      session: { name: "Session", legend: "which session", of: (e) => [e.sid, short(e.stitle), e.si], order: (id) => sessions.findIndex((s) => s.id === id) },
      turn: { name: "Turn", legend: "which user turn", of: (e) => [`${e.sid}:${e.turn}`, `Turn ${e.turn}`, e.turn], lens: false },
      kind: {
        name: "Kind",
        legend: "ask, reply, call, result",
        of: (e) => [e.kind, KINDS2[e.kind]?.name ?? e.kind, KIND_ORDER.indexOf(e.kind)],
        order: (id) => KIND_ORDER.indexOf(id),
        fixed: Object.fromEntries(KIND_ORDER.map((k) => [k, { hue: [KINDS2[k].color, KINDS2[k].night], ask: KINDS2[k].ask }]))
      }
    },
    orders: [{ id: "session", name: "Session \u2192 turn \u2192 kind", rings: ["session", "turn", "kind"] }, { id: "kind", name: "Kind \u2192 session \u2192 turn", rings: ["kind", "session", "turn"] }],
    lenses: () => [
      { id: "outcome", name: "Outcome", legend: "worked, error, refused", groups: OUT_ORDER.map((o) => OUT[o]), of: (t) => t.row.out, none: "Not a tool event" }
    ],
    radius: (t) => t.seq,
    item: (e) => ({ id: `${e.sid}#${e.i}`, name: label2(e), sub: e.kind, ts: e.t ?? 0, born: e.t ?? 0, seq: e.i, sid: e.sid, kind: e.kind, m: { chars: e.chars ?? null } })
  };
  const built = assemble(spec, rows, opts);
  const bySession = new Map(sessions.map((s) => [s.id, built.items.filter((t) => t.sid === s.id)]));
  return {
    ...built,
    sessions,
    bySession,
    truncated: !!payload?.truncated,
    related: (id) => {
      const t = built.items.find((x) => x.id === id);
      if (!t?.row.call) return [];
      return built.items.filter((x) => x.sid === t.sid && x.row.call === t.row.call && x.id !== id).map((x) => x.id);
    },
    pins: [{ id: "failed", label: "Failed", test: (t) => t.row.out === "error" || t.row.out === "refused" }],
    card: (t) => {
      const e = t.row;
      return {
        kicker: [KINDS2[e.kind]?.name, `turn ${e.turn}`].join(" \xB7 "),
        title: t.name,
        meta: [
          e.stitle,
          e.t ? fmtTime(e.t) : null,
          e.chars != null ? `${e.chars} characters` : null,
          e.out ? `outcome: ${e.out} (inferred)` : null,
          e.args?.keys?.length ? `arguments: ${e.args.keys.join(", ")}` : null
        ].filter(Boolean),
        body: e.preview ?? e.args?.text ?? null,
        bodyOff: e.preview == null && e.args?.text == null,
        actions: [{ id: "open", label: "Open session", session: e.sid }]
      };
    }
  };
}

// src/model.js
var BUILD = { skills: buildSkills, sessions: buildSessions, tools: buildTools, traces: buildTraces };
function buildView(id, payload, settings, extras = {}) {
  const built = BUILD[id](payload, { rings: settings.arrange[id].rings, links: extras.links ?? null });
  measure(built.items, built.adapter);
  built.byId = new Map(built.items.map((t) => [t.id, t]));
  built.leafOrder = leafOrder(built.adapter);
  return built;
}
function lensIdFor(built, settings, id, want) {
  const ok = (l2) => built.adapter.lenses.some((L) => L.id === l2);
  if (want && ok(want)) return want;
  const l = lensFor(settings, id);
  return ok(l) ? l : "path";
}
var orgFor = (built, lensId) => organise(built.adapter, lensId, built.items);
var sorts = (built) => built.adapter.lenses.map((L) => ({ id: L.id, name: L.name, legend: L.legend ?? "" }));
function legend(built, org) {
  const n = /* @__PURE__ */ new Map();
  for (const t of built.items) {
    const g = org.of(t);
    n.set(g, (n.get(g) ?? 0) + 1);
  }
  return org.groups.filter((G) => n.get(G.id)).map((G) => ({ id: G.id, name: G.name, color: G.color, night: G.night, ask: G.ask, n: n.get(G.id) }));
}
var sinceOf = (built, seen) => seen ? built.items.filter((t) => (t.born || 0) > seen).map((t) => t.id) : [];
var replayOrder = (built) => [...built.items].sort((a, b) => (a.born || 0) - (b.born || 0) || (a.seq ?? 0) - (b.seq ?? 0) || String(a.id).localeCompare(String(b.id)));
function litFor(built, org, { groups, pins, since, replay, only } = {}) {
  let ids = null;
  const keep = (test) => {
    ids = (ids ?? built.items).filter(test);
  };
  if (groups?.size) keep((t) => groups.has(org.of(t)));
  for (const p of built.pins ?? []) if (pins?.has(p.id)) keep(p.test);
  if (since) {
    const s = new Set(since);
    keep((t) => s.has(t.id));
  }
  if (replay) {
    const s = new Set(replay);
    keep((t) => s.has(t.id));
  }
  if (only) {
    const s = new Set(only);
    keep((t) => s.has(t.id));
  }
  return ids ? ids.map((t) => t.id) : null;
}
var signature = (built) => new Map(built.items.map((t) => [t.id, `${t.ts}|${t.sub}`]));
function changed(was, built) {
  if (!was) return [];
  return built.items.filter((t) => was.get(t.id) !== `${t.ts}|${t.sub}`).sort((a, b) => (b.ts || 0) - (a.ts || 0));
}
var failed = (e) => e.out === "error" || e.out === "refused";
function timelineRows(items, min = 3) {
  const key = (t) => t.row.kind === "result" && failed(t.row) ? `${t.row.out}|${t.row.sig ?? t.row.chars}` : null;
  const callAt = /* @__PURE__ */ new Map();
  items.forEach((t, i) => {
    if (t.row.kind === "call" && t.row.call) callAt.set(t.row.call, i);
  });
  const res = items.map((_, i) => i).filter((i) => items[i].row.kind === "result"), groupOf = /* @__PURE__ */ new Map();
  const talk = (a, b) => {
    for (let i = a + 1; i < b; i++) if (items[i].row.kind === "user" || items[i].row.kind === "assistant") return true;
    return false;
  };
  for (let a = 0; a < res.length; ) {
    const k = key(items[res[a]]);
    let b = a + 1;
    if (k) while (b < res.length && key(items[res[b]]) === k && !talk(res[b - 1], res[b])) b++;
    if (k && b - a >= min) {
      const g = { id: items[res[a]].id, out: items[res[a]].row.out, n: b - a, members: [], results: [] };
      for (let j = a; j < b; j++) {
        const c = callAt.get(items[res[j]].row.call);
        if (c != null && !groupOf.has(c)) groupOf.set(c, g);
        groupOf.set(res[j], g);
        g.results.push(res[j]);
      }
    }
    a = b;
  }
  const rows = [], seen = /* @__PURE__ */ new Set();
  items.forEach((t, i) => {
    const g = groupOf.get(i);
    if (!g) {
      rows.push({ t, i });
      return;
    }
    g.members.push({ t, i });
    if (!seen.has(g)) {
      seen.add(g);
      rows.push({ group: g });
    }
  });
  for (const g of seen) {
    const n = /* @__PURE__ */ new Map();
    for (const i of g.results) n.set(items[i].name, (n.get(items[i].name) ?? 0) + 1);
    g.names = [...n.entries()].sort((x, y) => y[1] - x[1] || x[0].localeCompare(y[0])).map(([name]) => name);
    g.first = g.members[0].i;
    g.last = g.members[g.members.length - 1].i;
  }
  return rows;
}
function topTools(events, k = 6) {
  const n = /* @__PURE__ */ new Map();
  for (const e of events ?? []) if (e.kind === "call" && e.name) n.set(e.name, (n.get(e.name) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, k).map(([name, c]) => `${name} \xD7${c}`);
}

// src/data.js
var import_react3 = __toESM(require_react(), 1);
var STALE_MS = 6e4;
var MAX = 80;
var entries = /* @__PURE__ */ new Map();
var subs3 = /* @__PURE__ */ new Set();
var version = 0;
var stats = { requests: 0, hits: 0 };
var emit2 = () => {
  version++;
  subs3.forEach((f) => f());
};
var subscribe = (f) => {
  subs3.add(f);
  return () => subs3.delete(f);
};
function touch(path) {
  let e = entries.get(path);
  if (e) entries.delete(path);
  else e = { data: void 0, error: null, at: 0, ms: 0, got: 0, total: 0, promise: null };
  entries.set(path, e);
  for (const k of entries.keys()) {
    if (entries.size <= MAX) break;
    if (k !== path && !entries.get(k).promise) entries.delete(k);
  }
  return e;
}
function load(path, { force = false, stale = STALE_MS } = {}) {
  const e = touch(path);
  if (e.promise) return e.promise;
  if (e.data !== void 0 && !force && Date.now() - e.at < stale) {
    stats.hits++;
    return Promise.resolve(e.data);
  }
  const t0 = performance.now();
  e.got = e.total = 0;
  stats.requests++;
  e.promise = rest(path, (got, total) => {
    e.got = got;
    e.total = total || 0;
    emit2();
  }).then(
    (data) => {
      e.data = data;
      e.error = null;
      e.at = Date.now();
      e.ms = performance.now() - t0;
      e.promise = null;
      emit2();
      return data;
    },
    (err) => {
      e.error = String(err?.message ?? err);
      e.at = Date.now();
      e.ms = performance.now() - t0;
      e.promise = null;
      emit2();
      throw err;
    }
  );
  emit2();
  return e.promise;
}
function useData(path, every = 0) {
  (0, import_react3.useSyncExternalStore)(subscribe, () => version, () => version);
  (0, import_react3.useEffect)(() => {
    if (!path) return;
    load(path).catch(() => {
    });
    if (!(every > 0)) return;
    const timer = setInterval(() => {
      if (!globalThis.document?.hidden) load(path, { force: true }).catch(() => {
      });
    }, every);
    return () => clearInterval(timer);
  }, [path, every]);
  const e = path ? entries.get(path) : null;
  const has = e?.data !== void 0 && e?.data !== null;
  return { path, data: has ? e.data : null, error: !has && e && !e.promise ? e.error : null, loading: !!e?.promise, at: e?.at ?? 0, got: e?.got ?? 0, total: e?.total ?? 0 };
}
function useStages(stages, on, first = null, nonce = 0) {
  (0, import_react3.useSyncExternalStore)(subscribe, () => version, () => version);
  const key = stages.map((s) => s.path).join("\n");
  (0, import_react3.useEffect)(() => {
    if (!on) return;
    let live = true;
    const order = [...stages.slice(0, 1), ...stages.slice(1).filter((s) => s.id === first), ...stages.slice(1).filter((s) => s.id !== first)];
    (async () => {
      for (const s of order) {
        if (!live) return;
        try {
          await load(s.path, { stale: Infinity });
        } catch {
        }
      }
    })();
    return () => {
      live = false;
    };
  }, [on, key, nonce]);
  const rows = stages.map((s) => {
    const e = entries.get(s.path), done2 = e?.data !== void 0 && e?.data !== null;
    return {
      id: s.id,
      label: s.label,
      path: s.path,
      state: done2 ? "done" : e?.promise ? "loading" : e?.error ? "error" : "pending",
      ms: e?.ms ?? 0,
      got: e?.got ?? 0,
      total: e?.total ?? 0,
      error: e?.error ?? null,
      count: done2 ? s.count?.(e.data) ?? "" : ""
    };
  });
  const done = rows.filter((r) => r.state === "done").length, active = rows.find((r) => r.state === "loading") ?? null;
  const part = active && active.total > 0 ? Math.min(1, active.got / active.total) : 0;
  return {
    rows,
    done,
    total: rows.length,
    active,
    failed: rows.filter((r) => r.state === "error"),
    fraction: rows.length ? (done + part) / rows.length : 1,
    ms: rows.reduce((a, r) => a + (r.state === "done" ? r.ms : 0), 0),
    busy: on && rows.some((r) => r.state === "pending" || r.state === "loading")
  };
}

// src/ui/Loader.jsx
var import_jsx_runtime2 = __toESM(require_jsx_runtime(), 1);
var kb = (n) => n >= 1048576 ? (n / 1048576).toFixed(1) + " MB" : n >= 1024 ? Math.round(n / 1024) + " KB" : n + " B";
var took = (n) => n >= 1e3 ? (n / 1e3).toFixed(1) + " s" : Math.max(1, Math.round(n)) + " ms";
function Bar({ fraction, shimmer }) {
  const pct = Math.round(Math.max(0, Math.min(1, fraction)) * 100);
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "matlas-prog", role: "progressbar", "aria-label": "Loading", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": pct, "data-shimmer": shimmer ? "1" : "0", "data-testid": "bar", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { style: { width: pct + "%" } }) });
}
var detail = (r) => r.state === "done" ? [r.count, took(r.ms)].filter(Boolean).join(" \xB7 ") : r.state === "loading" ? r.total ? `${kb(r.got)} of ${kb(r.total)}` : r.got ? kb(r.got) : "reading\u2026" : r.state === "error" ? "could not be read" : "waiting";
var attrs = (boot) => ({ "data-testid": "progress", "data-done": boot.done, "data-total": boot.total, "data-stage": boot.active?.id ?? "", "data-busy": boot.busy ? "1" : "0" });
var headline = (boot) => boot.busy ? (boot.active ? `Reading ${boot.active.label.toLowerCase()}` : "Starting") + ` \xB7 ${boot.done} of ${boot.total}` : boot.failed.length ? `${boot.done} of ${boot.total} read` : `All ${boot.total} read in ${took(boot.ms)}`;
function LoadPanel({ boot, onRetry }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "matlas-load", ...attrs(boot), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "matlas-load-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: "Loading the map" }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { "data-testid": "progress-text", children: headline(boot) })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Bar, { fraction: boot.fraction, shimmer: boot.busy && !(boot.active?.total > 0) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("ol", { className: "matlas-stages", children: boot.rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("li", { "data-testid": "stage", "data-id": r.id, "data-state": r.state, title: r.error ?? void 0, children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", {}),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: r.label }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: detail(r) })
    ] }, r.id)) }),
    !boot.busy && boot.failed.length && onRetry ? /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: "matlas-acts", children: /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Button, { size: "sm", variant: "outline", "data-testid": "retry", onClick: onRetry, children: "Try again" }) }) : null
  ] });
}
function LoadStrip({ boot }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "matlas-strip", "data-compact": "1", ...attrs(boot), children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { "data-testid": "progress-text", children: headline(boot) }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Bar, { fraction: boot.fraction, shimmer: boot.busy && !(boot.active?.total > 0) })
  ] });
}
function Reading({ label: label3 = "Reading\u2026", got = 0, total = 0 }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "matlas-load", "data-testid": "reading", children: [
    /* @__PURE__ */ (0, import_jsx_runtime2.jsxs)("div", { className: "matlas-load-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("b", { children: label3 }),
      /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("span", { children: total ? `${kb(got)} of ${kb(total)}` : got ? kb(got) : "" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime2.jsx)(Bar, { fraction: total ? got / total : 0, shimmer: !total })
  ] });
}
function Skeleton({ lines = 4, chips = false }) {
  return /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("div", { className: chips ? "matlas-skel-row" : void 0, "data-testid": "skeleton", "aria-busy": "true", "aria-label": "Loading", children: Array.from({ length: lines }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime2.jsx)("i", { className: "matlas-skel", style: chips ? { width: 56 + i % 3 * 18 } : { width: `${[96, 88, 93, 64, 90, 72][i % 6]}%` } }, i)) });
}

// src/ui/Map.jsx
var import_react4 = __toESM(require_react(), 1);

// node_modules/atlas-engine/src/core/layout.js
var TAU = Math.PI * 2;
var LAYOUT = Object.freeze({ rows: 7, spacing: 15, gapTop: 5, gapMid: 1.4, minR: 240, share: "count", squeeze: 0.62 });
var nameOf = (t) => t.name ?? t.title ?? t.id;
var byRank = (x, y) => (x[2] ?? 0) - (y[2] ?? 0) || String(x[0]).localeCompare(String(y[0]));
var defaultOrder = (a, b) => (a.sort ?? 999) - (b.sort ?? 999) || String(nameOf(a)).localeCompare(String(nameOf(b)));
function radialLayout(items, { pathOf, leafOrder: leafOrder2 = defaultOrder, title = "Atlas", ...o } = {}) {
  const { rows: ROWS, spacing: SPACING, gapTop, gapMid, minR, share, squeeze } = { ...LAYOUT, ...o };
  if (!["count", "sqrt", "equal"].includes(share)) throw new Error(`layout.share must be count, sqrt or equal, not ${share}`);
  const root = { id: "root", level: 0, name: title, children: [], a: 0, x: 0, y: 0 };
  const byId = /* @__PURE__ */ new Map([["root", root]]);
  const node = (id, level, name, parent, extra) => {
    let n = byId.get(id);
    if (!n) {
      n = { id, level, name, parent, children: [], ...extra };
      byId.set(id, n);
      parent.children.push(n);
    }
    return n;
  };
  const groups = /* @__PURE__ */ new Map();
  for (const t of items) {
    const p = pathOf(t), k = p.map((s) => s[0]).join("|");
    if (!groups.has(k)) groups.set(k, { p, list: [] });
    groups.get(k).list.push(t);
  }
  const ordered = [...groups.values()].sort((x, y) => byRank(x.p[0], y.p[0]) || byRank(x.p[1], y.p[1]) || byRank(x.p[2], y.p[2]));
  const wedges = [];
  for (const { p: [a, b, c], list } of ordered) {
    const top = a[0], tint = b[3];
    const fn = node("f:" + top, 1, a[1], root, { top });
    const fa = node(`a:${top}:${b[0]}`, 2, b[1], fn, { top, mid: b[0], tint });
    const st = node(`s:${top}:${b[0]}:${c[0]}`, 3, c[1], fa, { top, mid: b[0], group: c[0], tint });
    list.sort(leafOrder2);
    st.items = list;
    wedges.push(st);
  }
  const per = /* @__PURE__ */ new Map();
  let last = null;
  for (const st of wedges) {
    st.cols = Math.max(1, Math.ceil(st.items.length / ROWS));
    per.set(st.top, (per.get(st.top) ?? 0) + st.cols + (st.top !== last ? gapTop : gapMid));
    last = st.top;
  }
  const slots = [...per.values()].reduce((a, b) => a + b, 0);
  const weight = (n) => share === "equal" ? 1 : share === "sqrt" ? Math.sqrt(n) : n, W = [...per.values()].reduce((a, n) => a + weight(n), 0) || 1;
  const stepOf = new Map([...per].map(([k, n]) => [k, TAU * weight(n) / W / n]));
  const step = TAU / Math.max(slots, 1), tight = Math.min(step, ...stepOf.values());
  const R4 = Math.max(minR, slots * SPACING / TAU, SPACING * squeeze / (tight || step));
  const radii = [0, R4 * 0.3, R4 * 0.55, R4 * 0.8, R4];
  const leaves = [];
  let at = -Math.PI / 2;
  last = null;
  for (const st of wedges) {
    const sp = stepOf.get(st.top) ?? step;
    at += (st.top !== last ? gapTop : gapMid) * sp;
    last = st.top;
    st.step = sp;
    st.a0 = at;
    st.a1 = st.a0 + (st.cols - 1) * sp;
    st.items.forEach((t, k) => {
      const row = Math.floor(k / st.cols), col = k % st.cols, a = st.a0 + col * sp, r = R4 + 14 + row * SPACING * 0.92;
      const leaf = { id: t.id, level: 4, name: nameOf(t), t, parent: st, children: [], top: st.top, tint: st.tint, a, r, x: Math.cos(a) * r, y: Math.sin(a) * r };
      byId.set(t.id, leaf);
      st.children.push(leaf);
      leaves.push(leaf);
    });
    st.rm = R4 + 14 + (Math.ceil(st.items.length / st.cols) - 1) * SPACING * 0.46;
    at += st.cols * sp;
  }
  const angle = (n) => n.level === 4 ? n.a : n.level === 3 ? (n.a0 + n.a1) / 2 : (angle(n.children[0]) + angle(n.children[n.children.length - 1])) / 2;
  for (const n of byId.values()) if (n.level > 0 && n.level < 4) {
    n.a = angle(n);
    n.x = Math.cos(n.a) * radii[n.level];
    n.y = Math.sin(n.a) * radii[n.level];
  }
  return { root, byId, leaves, wedges, R4, radii, step, share, outer: R4 + 14 + ROWS * SPACING };
}

// node_modules/atlas-engine/src/core/motion.js
var TAU2 = Math.PI * 2;
var frac = (x) => x - Math.floor(x);
var smooth = (x) => x * x * (3 - 2 * x);
var att = (ph, A, d) => {
  const p = frac(ph + A);
  return p < A ? smooth(p / A) : Math.exp(-(p - A) * d);
};
var TUFT = Object.freeze({ hz: 2.2, zeta: 0.32, gain: 14 });
function tuft(s, k, da, dt, hz = TUFT.hz, zeta = TUFT.zeta) {
  if (!s) return { y: k, v: 0, a: da, va: 0, spread: 0 };
  const w = TAU2 * hz, c = 2 * zeta * w, t = Math.min(Math.max(dt, 0), 0.1), n = Math.ceil(t / 4e-3), h = n ? t / n : 0;
  for (let j = 0; j < n; j++) {
    s.v += (w * w * (k - s.y) - c * s.v) * h;
    s.y += s.v * h;
    s.va += (w * w * (da - s.a) - c * s.va) * h;
    s.a += s.va * h;
  }
  const e = TUFT.gain * (s.y - k);
  s.spread = Math.max(-0.3, Math.min(1, (e < 0 ? e / 2 : e) + 6 * Math.abs(s.a - da)));
  return s;
}
var zoomDamp = (s, fit = 0.12) => {
  if (s <= fit) return 1;
  const fade = s <= 0.95 ? 1 : Math.max(0, 1 - Math.log(s / 0.95) / Math.log(2.6 / 0.95));
  return (fit / s) ** 1.5 * fade;
};
function seedOf(id) {
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619);
  return (h >>> 0) / 4294967296;
}

// node_modules/atlas-engine/src/render/dance.js
var REST = Object.freeze({ k: 1, da: 0, spread: 0, hop: 0, jit: 0, tw: 0, open: 0 });
var frac2 = (x) => x - Math.floor(x);
var attOf = (tune) => 0.045 * (tune.bpm > 0 ? Math.min(tune.bpm, 400) : 100) / 60;
function pose(lens3, gid, gi, pos, tune = {}) {
  if (gid === "none" || !Number.isFinite(pos)) return REST;
  const e = Math.max(0, Math.min(1, tune.e ?? 1)), acc = tune.acc ?? 0.65, kick = att(frac2(pos), attOf(tune), 6) * acc;
  return { ...REST, k: 1 + (0.015 + 0.05 * e) * kick, tw: 0.3 * e * kick };
}
function tuftOf(lens3, gid, gi, bpm) {
  const base2 = Math.min(3.6, Math.max(1.2, 1.32 * (bpm > 0 ? Math.min(bpm, 200) : 100) / 60));
  return { hz: base2, zeta: TUFT.zeta + 0.1 };
}

// node_modules/atlas-engine/src/render/atlas.js
var DOT = 4.4;
var LOOK_R = 1560;
var TAU3 = Math.PI * 2;
var C2D = globalThis.CanvasRenderingContext2D?.prototype;
if (C2D && !C2D.roundRect) C2D.roundRect = function(x, y, w, h, r) {
  r = Math.min(+r || 0, w / 2, h / 2);
  this.moveTo(x + r, y);
  this.arcTo(x + w, y, x + w, y + h, r);
  this.arcTo(x + w, y + h, x, y + h, r);
  this.arcTo(x, y + h, x, y, r);
  this.arcTo(x, y, x + w, y, r);
  this.closePath();
};
var easeIO = (x) => x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
var easeOutBack = (x) => {
  const c = 1.4;
  return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2);
};
var clamp3 = (x, a, b) => Math.max(a, Math.min(b, x));
var reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function layout(items, org = null, leafOrder2, title = "Atlas", opts = {}) {
  if (!org) {
    const g2 = radialLayout([], { pathOf: () => [], title, ...opts });
    g2.styles = g2.wedges;
    g2.colors = null;
    return g2;
  }
  const g = radialLayout(items, { pathOf: org.path, leafOrder: leafOrder2, title, ...opts });
  g.styles = g.wedges;
  g.colors = org.byId;
  return g;
}
var GROUPS = 16;
var rowOff = (n) => n.parent?.rm && n.r ? (n.r - n.parent.rm) * ((n.pr ?? Math.hypot(n.px ?? n.x, n.py ?? n.y)) / n.r) : 0;
function glDance(gl) {
  const sh = (type, src2) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src2);
    gl.compileShader(s);
    return s;
  };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, `precision highp float;
attribute vec4 p; attribute vec4 c; attribute vec4 q; // q: undanced parent x, y; group index; offset from the tuft's middle row
uniform vec4 m; uniform vec2 u; uniform vec4 A[${GROUPS}]; uniform vec4 B[${GROUPS}]; uniform vec4 C[${GROUPS}]; uniform float dpos;
varying float r; varying vec4 col;
const float TAU = 6.2831853;
float rnd(float s, float n) { return fract(sin(s * 9301.17 + n * 49.297) * 43758.5453); }
float wrp(float d) { return d - TAU * floor(d / TAU + 0.5); }
void main() {
  int i = int(q.z); vec4 P = A[i], Q = B[i], T = C[i]; // P: k, da, spread, ac; Q: hop, jit, tw, step; T: the tuft's k, da, stretch
  // dance.js tufts: rows spread about the tuft's middle row, columns about the stalk's angle (as atlas.js place())
  float a0 = atan(p.y, p.x), ap = atan(q.y, q.x), st = T.z * (0.8 + 0.4 * p.w);
  float a = ap + wrp(a0 - ap) * (1.0 + 0.35 * st) + T.y + wrp(a0 - P.w) * P.z;
  float rr = (length(p.xy) - q.w) * T.x + q.w * (1.0 + st) + Q.x * (p.w < 0.5 ? 1.0 : -0.6);
  vec2 w = vec2(cos(a), sin(a)) * rr + (vec2(rnd(p.w, Q.w), rnd(p.w + 0.37, Q.w)) - 0.5) * 2.0 * Q.y;
  vec2 v = w * m.xy + m.zw;
  gl_Position = vec4(v.x / u.x * 2.0 - 1.0, 1.0 - v.y / u.y * 2.0, 0.0, 1.0);
  r = p.z * (1.0 + 0.6 * Q.z * (0.5 + 0.5 * sin(TAU * (dpos / 4.0 + p.w)))) * m.x;
  gl_PointSize = 2.0 * r + 1.0; col = c;
}`));
  gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, "precision mediump float; varying float r; varying vec4 col;void main() { float q = length((gl_PointCoord - 0.5) * (2.0 * r + 1.0)); gl_FragColor = col * clamp(r + 0.5 - q, 0.0, 1.0); }"));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return null;
  gl.useProgram(pr);
  const U = (k) => gl.getUniformLocation(pr, k), uM = U("m"), uU = U("u"), uA = U("A"), uB = U("B"), uC = U("C"), uD = U("dpos");
  const aP = gl.getAttribLocation(pr, "p"), aC = gl.getAttribLocation(pr, "c"), aQ = gl.getAttribLocation(pr, "q");
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  for (const k of [aP, aC, aQ]) gl.enableVertexAttribArray(k);
  gl.vertexAttribPointer(aP, 4, gl.FLOAT, false, 48, 0);
  gl.vertexAttribPointer(aC, 4, gl.FLOAT, false, 48, 16);
  gl.vertexAttribPointer(aQ, 4, gl.FLOAT, false, 48, 32);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.clearColor(0, 0, 0, 0);
  const rgb = /* @__PURE__ */ new Map(), probe = document.createElement("canvas").getContext("2d");
  const parse2 = (c) => {
    let v = rgb.get(c);
    if (v) return v;
    probe.fillStyle = "#000";
    probe.fillStyle = c;
    const s = probe.fillStyle;
    v = s[0] === "#" ? [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16) / 255).concat(1) : s.match(/[\d.]+/g).map(Number).map((x, i) => i < 3 ? x / 255 : x);
    if (v.length < 4) v.push(1);
    rgb.set(c, v);
    return v;
  };
  const pa = new Float32Array(GROUPS * 4), pb = new Float32Array(GROUPS * 4), pc = new Float32Array(GROUPS * 4);
  let count2 = 0, groups = [], src = null;
  return {
    get src() {
      return src;
    },
    clear() {
      gl.clear(gl.COLOR_BUFFER_BIT);
    },
    // set: { b: Map("colour|alpha" -> nodes) } with each node's undanced px, py and base radius br; parents hold still.
    load(set, seedOf2) {
      src = set;
      groups = [];
      let n = 0;
      for (const ns of set.b.values()) n += ns.length;
      const f = new Float32Array(n * 12);
      let o = 0;
      for (const [k, ns] of set.b) {
        const i = k.lastIndexOf("|"), al = +k.slice(i + 1);
        if (al < 0.02) continue;
        const c = parse2(k.slice(0, i)), a = al * c[3];
        for (const d of ns) {
          let gi = groups.indexOf(d.top);
          if (gi < 0) {
            gi = groups.length;
            groups.push(d.top);
          }
          f.set([d.px, d.py, d.br, d.seed ??= seedOf2(d.id), c[0] * a, c[1] * a, c[2] * a, a, d.parent?.vx ?? 0, d.parent?.vy ?? 0, Math.min(gi, GROUPS - 1), rowOff(d)], o);
          o += 12;
        }
      }
      count2 = o / 12;
      gl.bufferData(gl.ARRAY_BUFFER, f.subarray(0, o), gl.STATIC_DRAW);
    },
    dance(t, w, h, poses, dpos) {
      pa.fill(0);
      pb.fill(0);
      pc.fill(0);
      for (let i = 0; i < groups.length && i < GROUPS; i++) {
        const P = poses?.get(groups[i]);
        if (!P) {
          pc[i * 4] = 1;
          continue;
        }
        const T = P.T;
        pa.set([P.k, P.da, P.spread, P.ac], i * 4);
        pb.set([P.hop, P.jit, P.tw, P.step], i * 4);
        pc.set(T ? [T.y, T.a, (T.spread || 0) + (P.open || 0)] : [P.k, P.da, 0], i * 4);
      }
      gl.viewport(0, 0, w, h);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform4f(uM, t.a, t.d, t.e, t.f);
      gl.uniform2f(uU, w, h);
      gl.uniform4fv(uA, pa);
      gl.uniform4fv(uB, pb);
      gl.uniform4fv(uC, pc);
      gl.uniform1f(uD, dpos);
      gl.drawArrays(gl.POINTS, 0, count2);
    }
  };
}
function createAtlas({
  canvas,
  region,
  onTap,
  onDown,
  onCamera,
  onHold,
  onDetent,
  onGroup,
  onLayer,
  lite = false,
  leafOrder: leafOrder2,
  title = "Atlas",
  caps = true,
  pose: pose2 = pose,
  tuftOf: tuftOf2 = tuftOf,
  decay = () => 5,
  ringed = () => false,
  big = () => false,
  activity = null,
  layoutOpts = {}
}) {
  const cap = (s) => caps ? String(s).toUpperCase() : String(s);
  const screen = canvas.getContext("2d"), layer = document.createElement("canvas"), lctx = layer.getContext("2d");
  let ctx3 = screen, layerKey = "", gen = 0;
  const fly = lite ? document.createElement("canvas") : null, fctx = fly?.getContext("2d");
  if (fly) {
    fly.className = "atlas-fly";
    fly.setAttribute("aria-hidden", "true");
    canvas.after(fly);
  }
  const glc = fly ? document.createElement("canvas") : null;
  const gl = glc && glc.getContext("webgl", { antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
  const gp = gl && glDance(gl);
  if (gp) {
    glc.className = "atlas-fly";
    glc.setAttribute("aria-hidden", "true");
    canvas.after(glc);
  }
  let flyOn = false, step = false;
  let dots = null, g = layout([], null, leafOrder2, title, layoutOpts), dpr = 1, W = 0, H = 0, theme = "dark";
  const cam = { x: 0, y: 0, s: 0.3 };
  let lens3 = null, links = null, linkK = 1;
  const wedge = { id: null, g: null, a0: 0, a1: 0 };
  let tween = null, vel = null, lit = null, focusId = "root", featured = [], playing = null, bloom0 = performance.now(), raf = 0, last = performance.now();
  const pal = () => theme === "dark" ? { bg: "#0d1112", ink: "#ece8df", mute: "#8f8a80", dim: "#39403f", line: "#2a3033", panel: "rgba(16,21,22,.86)" } : { bg: "#f4f2ed", ink: "#1b1a17", mute: "#8a857a", dim: "#cfcbc1", line: "#dedad1", panel: "rgba(250,249,246,.9)" };
  const tints = /* @__PURE__ */ new Map();
  let dk = 0, poses = null, tufts = /* @__PURE__ */ new Map(), dpos = 0, motion = true, lblK = 1, danceK = 0;
  let form = null, fe = 0;
  const colN = (n) => {
    if (n.cT === theme) return n.cC;
    n.cT = theme;
    return n.cC = colRaw(n);
  };
  const colRaw = (n) => {
    if (!n.tint) return col(n.top);
    const k = theme + n.top + n.tint;
    let c = tints.get(k);
    if (!c) tints.set(k, c = shade(col(n.top), n.tint));
    return c;
  };
  const col = (top) => {
    const F = top && g.colors?.[top];
    return F ? theme === "dark" ? F.night : F.color : pal().mute;
  };
  function resize() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 3);
    W = r.width;
    H = r.height;
    canvas.width = layer.width = Math.round(W * dpr);
    canvas.height = layer.height = Math.round(H * dpr);
    if (fly) {
      fly.width = canvas.width;
      fly.height = canvas.height;
      flyOn = false;
      layerKey = "";
    }
    if (gp) {
      glc.width = canvas.width;
      glc.height = canvas.height;
    }
    gen++;
    kick();
  }
  new ResizeObserver(resize).observe(canvas);
  let org = null;
  function setTracks(items, o = org) {
    org = o;
    tints.clear();
    const old = g.byId, first = old.size <= 1;
    g = layout(items, org, leafOrder2, title, layoutOpts);
    for (const n of g.byId.values()) {
      const o2 = old.get(n.id);
      if (first) {
        n.dx = n.x;
        n.dy = n.y;
        n.al = 0;
        continue;
      }
      const from = o2 ?? (n.parent && old.get(n.parent.id)) ?? n.parent ?? n;
      n.dx = from.dx ?? from.x ?? 0;
      n.dy = from.dy ?? from.y ?? 0;
      n.al = o2 ? o2.al : 0;
    }
    if (form && !assignForm()) form = null;
    gen++;
    applyLit();
    kick();
  }
  function applyLit() {
    const on = lit ? /* @__PURE__ */ new Set() : null;
    if (lit) for (const id of lit) {
      for (let n = g.byId.get(id); n; n = n.parent) on.add(n.id);
    }
    for (const n of g.byId.values()) n.target = !on || on.has(n.id) ? 1 : n.level === 4 ? 0.1 : 0.22;
  }
  function setLit(ids) {
    lit = ids ? new Set(ids) : null;
    applyLit();
    kick();
  }
  let backdrop = false;
  function setBackdrop(v) {
    backdrop = !!v;
    layerKey = "";
    kick();
  }
  function setFeatured(ids) {
    featured = ids.slice(0, 8);
    kick();
  }
  let landT = -1e9;
  function setPlaying(p) {
    if (playing?.loading && p && !p.loading && !p.paused && p.id === playing.id) landT = performance.now();
    playing = p;
    kick();
  }
  let layersOf = null, rings = null;
  const LAYER_S = 5.2, LAYER_FULL = 8, RING0 = 30, RING_W = 13;
  function setLayers(fn) {
    layersOf = fn;
    kick();
  }
  const layerK = () => clamp3((cam.s - LAYER_S) / (LAYER_FULL - LAYER_S), 0, 1);
  function zoomOn(id, s = 9, ms) {
    const n = g.byId.get(id);
    if (!n) return;
    focusId = id;
    flyTo({ x: n.x, y: n.y, s }, ms);
  }
  function ringAt(x, y) {
    if (!rings) return null;
    const d = Math.hypot(x - rings.x, y - rings.y), i = Math.floor((d - RING0 + RING_W / 2) / RING_W);
    return i >= 0 && i < rings.lanes.length ? rings.lanes[i].k : null;
  }
  function setTheme(t) {
    theme = t;
    if (form) form.eyes = null;
    gen++;
    kick();
  }
  function assignForm() {
    for (const n of g.leaves) n.fm = null;
    form.eyes = null;
    const { cells, N } = form, K = cells.length, L = g.leaves.length;
    if (L < K) return false;
    const ang = (c) => Math.atan2(c[1] - N / 2 + 0.5, c[0] - N / 2 + 0.5);
    const cs = cells.slice().sort((a, b) => ang(a) - ang(b)), ls = g.leaves.slice().sort((a, b) => Math.atan2(Math.sin(a.a), Math.cos(a.a)) - Math.atan2(Math.sin(b.a), Math.cos(b.a)));
    cs.forEach((c, i) => {
      ls[Math.floor(i * L / K)].fm = c;
    });
    return true;
  }
  function setFormation(cells, N) {
    if (!cells) {
      if (form) form.on = false;
      kick();
      return true;
    }
    const fz = (v) => v < 7 || v >= N - 7;
    cells = cells.map(([x, y]) => [x, y, (x < 7 || y < 7) && fz(x) && fz(y) ? 1 + (x >= 7 ? 1 : 0) + (y >= 7 ? 2 : 0) : 0]);
    form = { cells, N, on: true, k: form?.k ?? 0 };
    if (!assignForm()) {
      form = null;
      return false;
    }
    gen++;
    kick();
    return true;
  }
  function formGeom() {
    const r = R(), { cx, cy } = centre(), S = Math.min(r.w, r.h) * 0.62, m = S / form.N, s = cam.s;
    return {
      m,
      S,
      sx0: cx - S / 2,
      sy0: cy - S / 2,
      wx: (sx) => cam.x + (sx - cx) / s,
      wy: (sy) => cam.y + (sy - cy) / s,
      r: m * 0.42 / s,
      c: form.N / 2 - 0.5,
      t: reduced ? 0 : performance.now() / 2600 * TAU3
    };
  }
  function eyeHue(x, y) {
    const hit2 = (form.eyes ??= {})[x + "," + y];
    if (hit2) return hit2;
    let best = null, bd = 1e9;
    for (const n of g.leaves) {
      const c = n.fm;
      if (!c || c[2]) continue;
      const d = (c[0] - x) ** 2 + (c[1] - y) ** 2;
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return form.eyes[x + "," + y] = best ? colN(best) : pal().ink;
  }
  function drawFinders(F) {
    const a = clamp3(fe * 1.6 - 0.6, 0, 1);
    if (!a) return;
    const m = F.m, z = 0.75 + 0.25 * easeOutBack(a), { cx: ox, cy: oy } = centre();
    ctx3.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx3.globalAlpha = a;
    [[0, 0], [form.N - 7, 0], [0, form.N - 7]].forEach(([x, y], i) => {
      const cx = F.sx0 + (x + 3.5) * m, cy = F.sy0 + (y + 3.5) * m, h = 3 * m * z;
      ctx3.strokeStyle = ctx3.fillStyle = eyeHue(x + 3, y + 3);
      ctx3.lineWidth = m * z;
      ctx3.beginPath();
      ctx3.roundRect(cx - h, cy - h, 2 * h, 2 * h, m * 1.6 * z);
      ctx3.stroke();
      ctx3.beginPath();
      ctx3.arc(cx, cy, 1.5 * m * z, 0, TAU3);
      ctx3.fill();
    });
    ctx3.setTransform(dpr * cam.s, 0, 0, dpr * cam.s, dpr * (ox - cam.x * cam.s), dpr * (oy - cam.y * cam.s));
  }
  function setLens(fn) {
    lens3 = fn;
    gen++;
    kick();
  }
  function setLinks(from, list) {
    links = from && list?.length ? { from, list, t0: performance.now() } : null;
    gen++;
    kick();
  }
  const R = () => region?.() ?? { x: 0, y: 0, w: W, h: H };
  function boxOf(ids, pad = 0.86, max = 5) {
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const id of ids) {
      const n = g.byId.get(id);
      if (!n) continue;
      const r2 = n.level === 4 ? 16 : 40;
      x0 = Math.min(x0, n.x - r2);
      y0 = Math.min(y0, n.y - r2);
      x1 = Math.max(x1, n.x + r2);
      y1 = Math.max(y1, n.y + r2);
    }
    if (!isFinite(x0)) {
      const o = g.outer + 30;
      x0 = y0 = -o;
      x1 = y1 = o;
    }
    const r = R(), s = clamp3(Math.min(r.w * pad / (x1 - x0), r.h * pad / (y1 - y0)), 0.05, max);
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, s };
  }
  const subtree = (n, out = []) => {
    out.push(n.id);
    n.children.forEach((c) => subtree(c, out));
    return out;
  };
  const centre = () => {
    const r = R();
    return { cx: r.x + r.w / 2, cy: r.y + r.h / 2 };
  };
  function flyTo(to, ms = 820) {
    vel = null;
    if (reduced) ms = 1;
    const from = { ...cam }, dist = Math.hypot(to.x - from.x, to.y - from.y) * Math.min(from.s, to.s);
    tween = { t0: performance.now(), ms, from, to, dip: clamp3(dist / 900, 0, 1) * 0.28 };
    kick();
  }
  function focus(id, ms) {
    const n = g.byId.get(id) ?? g.root;
    focusId = n.id;
    if (n.level === 4) {
      const s = Math.max(cam.s, 2.6);
      return flyTo({ x: n.x, y: n.y, s }, ms);
    }
    flyTo(boxOf(n.level === 0 ? [] : subtree(n), 0.9, n.level === 3 ? 4 : 2.4), ms);
  }
  const flyToIds = (ids, ms) => {
    focusId = "root";
    flyTo(boxOf(ids, 0.84, 3.2), ms);
  };
  const fitAll = (ms = 1) => {
    focusId = "root";
    flyTo(boxOf([], 0.95), ms);
  };
  const pts = /* @__PURE__ */ new Map();
  let pan = null, pinch = null, moved = false, lastTap = 0, samples = [];
  let hold = null;
  const HOLD_MS = 420, FORCE = 0.22;
  const dropHold = () => {
    if (!hold) return;
    clearTimeout(hold.t);
    clearTimeout(hold.a);
    if (hold.armed && !hold.on) onHold?.("cancel");
    hold = null;
  };
  const fireHold = () => {
    if (!hold || hold.on) return;
    hold.on = true;
    pan = null;
    vel = null;
    const n0 = hit(hold.lx, hold.ly);
    loupe = n0?.level === 4 ? openLoupe({ x: hold.lx, y: hold.ly }) : null;
    if (loupe) loupe.n = n0;
    kick();
    onHold?.("fire", n0, hold.cx, hold.cy);
  };
  const LENS_R = 54, LENS_UP = 100;
  let loupe = null;
  const leafNear = (w, rad) => {
    let best = null, bd = rad;
    for (const n of g.byId.values()) if (n.level === 4 && (n.al ?? 1) > 0.5) {
      const d = Math.hypot(n.x - w.x, n.y - w.y);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    return best;
  };
  const openLoupe = (p) => {
    const w = toWorld(p.x, p.y), near = [];
    for (const n of g.byId.values()) if (n.level === 4 && Math.abs(n.x - w.x) < 40 / cam.s && Math.abs(n.y - w.y) < 40 / cam.s) near.push(n);
    let nn = Infinity;
    for (const a of near) for (const b of near) if (a !== b) nn = Math.min(nn, Math.hypot(a.x - b.x, a.y - b.y));
    const m = clamp3(12 / ((Number.isFinite(nn) ? nn : 99) * cam.s), 1, 10);
    if (m < 1.5) return null;
    return { m, p0: p, w0: w, w, p };
  };
  const loupeAt = () => {
    const r = R();
    return { x: clamp3(loupe.p.x, r.x + LENS_R + 4, r.x + r.w - LENS_R - 4), y: Math.max(r.y + LENS_R + 4, loupe.p.y - LENS_UP) };
  };
  function drawLoupe() {
    if (!loupe) return;
    const L = loupeAt(), k = cam.s * loupe.m, c = ctx3, P = pal();
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.globalAlpha = 1;
    c.beginPath();
    c.arc(L.x, L.y, LENS_R, 0, TAU3);
    c.fillStyle = P.bg;
    c.shadowColor = "rgba(0,0,0,.45)";
    c.shadowBlur = 18;
    c.fill();
    c.shadowBlur = 0;
    c.save();
    c.clip();
    const reach = (LENS_R + 6) / k, cur = loupe.n;
    for (const n of g.byId.values()) {
      if (n.level !== 4 || Math.abs(n.x - loupe.w.x) > reach || Math.abs(n.y - loupe.w.y) > reach) continue;
      const x = L.x + (n.x - loupe.w.x) * k, y = L.y + (n.y - loupe.w.y) * k;
      c.globalAlpha = (n.al ?? 1) > 0.5 ? 1 : 0.25;
      c.fillStyle = col(n.top);
      c.beginPath();
      c.arc(x, y, n === cur ? 6 : 4, 0, TAU3);
      c.fill();
      if (n === cur) {
        c.globalAlpha = 1;
        c.strokeStyle = P.ink;
        c.lineWidth = 1.6;
        c.beginPath();
        c.arc(x, y, 9.5, 0, TAU3);
        c.stroke();
      }
    }
    c.restore();
    c.globalAlpha = 0.5;
    c.strokeStyle = P.ink;
    c.lineWidth = 1;
    c.beginPath();
    c.moveTo(L.x - 5, L.y);
    c.lineTo(L.x + 5, L.y);
    c.moveTo(L.x, L.y - 5);
    c.lineTo(L.x, L.y + 5);
    c.stroke();
    c.globalAlpha = 0.9;
    c.lineWidth = 1.5;
    c.strokeStyle = cur ? col(cur.top) : P.mute;
    c.beginPath();
    c.arc(L.x, L.y, LENS_R, 0, TAU3);
    c.stroke();
    c.restore();
  }
  const DET = [0.42, 0.95, 2.6, 5];
  let det = -1;
  let feelHere = null;
  const feelEdge = () => {
    if (!onGroup) return;
    let best = null, bd = 24 / cam.s;
    for (const n of g.byId.values()) if (n.level === 4 && (n.al ?? 1) > 0.5) {
      const d = Math.abs(n.x - cam.x) + Math.abs(n.y - cam.y);
      if (d < bd) {
        bd = d;
        best = n;
      }
    }
    if (best && best.top !== feelHere) {
      if (feelHere) onGroup(best.top);
      feelHere = best.top;
    }
  };
  const detent = () => {
    const d = DET.filter((x) => cam.s >= x).length;
    if (det >= 0 && d !== det) onDetent?.(d);
    det = d;
  };
  const toWorld = (sx, sy) => {
    const { cx, cy } = centre();
    return { x: (sx - cx) / cam.s + cam.x, y: (sy - cy) / cam.s + cam.y };
  };
  const local = (e) => {
    const r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };
  canvas.addEventListener("pointerdown", (e) => {
    canvas.setPointerCapture(e.pointerId);
    pts.set(e.pointerId, local(e));
    tween = null;
    vel = null;
    if (pts.size === 1) {
      const p = local(e);
      pan = { p, cam: { ...cam } };
      moved = false;
      samples = [{ t: performance.now(), ...p }];
      if (onDown && pts.size === 1) onDown(hit(p.x, p.y));
      if (onHold) {
        hold = { lx: p.x, ly: p.y, cx: e.clientX, cy: e.clientY, p0: e.pressure, on: false, armed: false };
        hold.a = setTimeout(() => {
          if (hold && !hold.on) {
            hold.armed = true;
            onHold("arm", hit(hold.lx, hold.ly), hold.cx, hold.cy);
          }
        }, 110);
        hold.t = setTimeout(fireHold, HOLD_MS);
      }
    }
    if (pts.size === 2) {
      dropHold();
      det = DET.filter((x) => cam.s >= x).length;
      const [a, b] = [...pts.values()];
      const m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), s: cam.s, w: toWorld(m.x, m.y) };
      pan = null;
      moved = true;
    }
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!pts.has(e.pointerId)) return;
    pts.set(e.pointerId, local(e));
    if (hold?.on) {
      const p2 = local(e);
      if (loupe) {
        loupe.p = p2;
        loupe.w = { x: loupe.w0.x + (p2.x - loupe.p0.x) / (cam.s * loupe.m), y: loupe.w0.y + (p2.y - loupe.p0.y) / (cam.s * loupe.m) };
        const n = leafNear(loupe.w, LENS_R * 0.8 / (cam.s * loupe.m));
        loupe.n = n;
        kick();
        onHold("move", n, e.clientX, e.clientY);
        return;
      }
      onHold("move", hit(p2.x, p2.y), e.clientX, e.clientY);
      return;
    }
    if (hold) {
      const p2 = local(e);
      if (Math.hypot(p2.x - hold.lx, p2.y - hold.ly) > 6) dropHold();
      else if (e.pointerType !== "mouse" && hold.p0 > 0 && e.pressure - hold.p0 > FORCE) {
        clearTimeout(hold.t);
        fireHold();
        return;
      }
    }
    if (pinch && pts.size >= 2) {
      const [a, b] = [...pts.values()], m = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }, { cx, cy } = centre();
      cam.s = clamp3(pinch.s * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, 0.05, 12);
      cam.x = pinch.w.x - (m.x - cx) / cam.s;
      cam.y = pinch.w.y - (m.y - cy) / cam.s;
      detent();
      feelEdge();
      kick();
      onCamera?.();
      return;
    }
    if (!pan) return;
    const p = local(e), dx = p.x - pan.p.x, dy = p.y - pan.p.y;
    if (!moved && Math.hypot(dx, dy) > 6) moved = true;
    if (moved) {
      cam.x = pan.cam.x - dx / cam.s;
      cam.y = pan.cam.y - dy / cam.s;
      if (moved) feelEdge();
      samples.push({ t: performance.now(), ...p });
      if (samples.length > 6) samples.shift();
      kick();
      onCamera?.();
    }
  });
  const end = (e) => {
    if (!pts.has(e.pointerId)) return;
    const p = local(e);
    pts.delete(e.pointerId);
    if (hold?.on) {
      const h = hold, lp = loupe;
      hold = null;
      loupe = null;
      kick();
      clearTimeout(h.t);
      onHold("end", e.type === "pointercancel" ? null : lp ? lp.n : hit(p.x, p.y), e.clientX, e.clientY);
      pan = null;
      return;
    }
    dropHold();
    if (pinch) {
      if (pts.size < 2) {
        pinch = null;
        pan = null;
      }
      return;
    }
    if (pan && moved && samples.length > 1) {
      const a = samples[0], b = samples[samples.length - 1], dt = Math.max(16, b.t - a.t);
      if (performance.now() - b.t < 80) vel = { x: -(b.x - a.x) / dt / cam.s, y: -(b.y - a.y) / dt / cam.s };
      kick();
    } else if (pan && !moved && e.type === "pointerup") {
      const now = performance.now();
      if (now - lastTap < 280) {
        const w = toWorld(p.x, p.y);
        lastTap = 0;
        const s = clamp3(cam.s * 2.2, 0.05, 12), { cx, cy } = centre();
        flyTo({ x: w.x - (p.x - cx) / s, y: w.y - (p.y - cy) / s, s }, 420);
      } else {
        lastTap = now;
        const k = onLayer && ringAt(p.x, p.y);
        if (k) onLayer(k);
        else onTap?.(hit(p.x, p.y));
      }
    }
    pan = null;
  };
  canvas.addEventListener("pointerup", end);
  canvas.addEventListener("pointercancel", end);
  canvas.addEventListener("wheel", (e) => {
    e.preventDefault();
    tween = null;
    vel = null;
    const p = local(e), w = toWorld(p.x, p.y), { cx, cy } = centre();
    cam.s = clamp3(cam.s * Math.exp(-e.deltaY * 16e-4), 0.05, 12);
    cam.x = w.x - (p.x - cx) / cam.s;
    cam.y = w.y - (p.y - cy) / cam.s;
    detent();
    kick();
    onCamera?.();
  }, { passive: false });
  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  function hit(sx, sy) {
    for (const g2 of tags) if (sx >= g2.l && sx <= g2.r && sy >= g2.t && sy <= g2.b) return g2.n;
    const w = toWorld(sx, sy);
    let best = null, bd = Infinity;
    for (const n of g.byId.values()) {
      if (n.level === 0 || (n.al ?? 1) < 0.2) continue;
      const rad = n.level === 4 ? Math.max(DOT + 4, 14 / cam.s) : (n.level === 1 ? 30 : n.level === 2 ? 18 : 14) / Math.min(cam.s, 1.4);
      const d = Math.hypot(n.x - w.x, n.y - w.y);
      if (d < rad && d / rad < bd) {
        bd = d / rad;
        best = n;
      }
    }
    return best;
  }
  let lastFit = 0;
  const tags = [];
  function kick() {
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function frame(now) {
    raf = 0;
    const dt = clamp3(now - last, 0, 64);
    last = now;
    let busy = false;
    if (tween) {
      const k = clamp3((now - tween.t0) / tween.ms, 0, 1), e = easeIO(k), { from, to, dip } = tween;
      cam.s = Math.exp(Math.log(from.s) + (Math.log(to.s) - Math.log(from.s)) * e) * (1 - dip * Math.sin(Math.PI * e));
      cam.x = from.x + (to.x - from.x) * e;
      cam.y = from.y + (to.y - from.y) * e;
      if (k >= 1) tween = null;
      busy = true;
      onCamera?.();
    } else if (vel) {
      cam.x += vel.x * dt;
      cam.y += vel.y * dt;
      const decay2 = Math.exp(-dt / 260);
      vel.x *= decay2;
      vel.y *= decay2;
      if (Math.hypot(vel.x, vel.y) * cam.s < 0.01) vel = null;
      busy = true;
      onCamera?.();
      feelEdge();
    }
    {
      const r = R(), fit = Math.min(r.w, r.h);
      if (lastFit && Math.abs(fit - lastFit) > 0.5 && !tween && !pinch) {
        cam.s = clamp3(cam.s * fit / lastFit, 0.015, 12);
        busy = true;
        onCamera?.();
      }
      lastFit = fit;
    }
    const kA = 1 - Math.exp(-dt / 110), kP = 1 - Math.exp(-dt / 150);
    for (const n of g.byId.values()) {
      const t = n.target ?? 1;
      if (Math.abs((n.al ?? 0) - t) > 4e-3) {
        n.al = (n.al ?? 0) + (t - (n.al ?? 0)) * kA;
        busy = true;
      } else n.al = t;
      if (Math.abs(n.dx - n.x) + Math.abs(n.dy - n.y) > 0.05) {
        n.dx += (n.x - n.dx) * kP;
        n.dy += (n.y - n.dy) * kP;
        busy = true;
      } else {
        n.dx = n.x;
        n.dy = n.y;
      }
    }
    const bt = reduced ? 1 : (now - bloom0) / 1e3;
    if (bt < 1.4) busy = true;
    const lk = links ? clamp3((now - links.t0) / (reduced ? 1 : 650), 0, 1) : 1;
    if (lk < 1) busy = true;
    linkK = easeIO(lk);
    if (form) {
      const t = form.on ? 1 : 0;
      form.k += (t - form.k) * (reduced ? 1 : 1 - Math.exp(-dt / 420));
      if (Math.abs(t - form.k) < 2e-3) form.k = t;
      else busy = true;
      if (!form.on && form.k === 0) {
        for (const n of g.leaves) n.fm = null;
        form = null;
        gen++;
        busy = true;
      }
    }
    fe = form ? easeIO(form.k) : 0;
    const live = !!(motion && playing && !playing.paused && !reduced);
    dk += ((live ? 1 : 0) - dk) * (1 - Math.exp(-dt / 260));
    if (!live && dk < 3e-3) dk = 0;
    const dm = (1 - fe) * dk * zoomDamp(cam.s, Math.min(W, H) * 0.95 / (2 * (g.outer + 30)));
    lblK = lite ? 1 - fe : (1 - clamp3(dm * 4, 0, 1)) * (1 - fe);
    const settled = !busy;
    danceK = clamp3(dm * 4, 0, 1);
    if (dm < 3e-3) {
      poses = null;
      tufts.clear();
    } else {
      poses = dancePoses(dm, dt / 1e3);
      busy = true;
    }
    if (fly && !gp && poses && settled && flyOn && (step = !step)) {
      kick();
      return;
    }
    place(bt);
    draw(now, bt, busy, settled);
    if (busy || glow || restLive() || playing && (!playing.paused || playing.loading) || performance.now() - landT < 460) kick();
  }
  function dancePoses(dm, dts) {
    const b = playing?.beat?.();
    if (!b) return null;
    const pn = g.byId.get(playing.id), lensId = org?.id ?? "path";
    const tune = { bpm: 60 / b.len, key: playing.key ?? null, e: b.e ?? 1, acc: b.acc };
    dpos = b.i + b.ph;
    const out = /* @__PURE__ */ new Map();
    for (const f of g.root.children) {
      const gi = org?.byId?.[f.top]?.i ?? 0, p = pose2(lensId, f.top, gi, dpos, tune), m = dm * (!pn || pn.top === f.top ? 1 : 0.4);
      const k = 1 + (p.k - 1) * m, da = p.da * m, T = tufts.get(f.top) ?? tufts.set(f.top, tuft(null, k, da)).get(f.top), sp = tuftOf2(lensId, f.top, gi, tune.bpm);
      tuft(T, k, da, dts, sp.hz, sp.zeta);
      out.set(f.top, { k, da, spread: p.spread * m, hop: p.hop * m / cam.s, jit: p.jit * m / cam.s, tw: p.tw * m, open: p.open * m, ac: f.a, step: Math.floor(dpos * 4), T });
    }
    return out;
  }
  const wrap = (d) => d - TAU3 * Math.round(d / TAU3);
  const angOf = (gid, a) => {
    const P = poses?.get(gid);
    return P ? a + P.da + wrap(a - P.ac) * P.spread : a;
  };
  const kOf = (gid) => poses?.get(gid)?.k ?? 1;
  const rnd = (s, n) => {
    const x = Math.sin(s * 9301.17 + n * 49.297) * 43758.5453;
    return x - Math.floor(x);
  };
  function place(bt) {
    const gl2 = [0, 1, 2, 3, 4].map((l) => grow(bt, l));
    const lean = gp && dots && gp.src === dots && flyOn && poses;
    for (const n of g.byId.values()) {
      if (lean && n.level === 4 && !ringed(n.t) && n.id !== playing?.id && n.id !== focusId) continue;
      const x = n.dx * gl2[n.level], y = n.dy * gl2[n.level], P = poses && (lite ? n.level === 4 : n.level > 0) ? poses.get(n.top) : null;
      if (!P) {
        n.vx = x;
        n.vy = y;
        n.va = n.a;
        n.vr = 1;
        continue;
      }
      if (n.px !== x || n.py !== y) {
        n.px = x;
        n.py = y;
        n.pr = Math.hypot(x, y);
        n.pa = Math.atan2(y, x);
        if (n.level === 4) {
          n.ap = Math.atan2(n.parent.dy, n.parent.dx);
          n.ro = rowOff(n);
        }
      }
      const T = n.level === 4 ? P.T : null;
      let r = n.pr * P.k, a = n.pa + P.da + wrap(n.pa - P.ac) * P.spread;
      if (T) {
        const st = ((T.spread || 0) + (P.open || 0)) * (0.8 + 0.4 * (n.seed ??= seedOf(n.id)));
        r = (n.pr - n.ro) * T.y + n.ro * (1 + st);
        a = n.ap + wrap(n.pa - n.ap) * (1 + 0.35 * st) + T.a + wrap(n.pa - P.ac) * P.spread;
      }
      n.va = n.a == null ? a : n.a + P.da + wrap(n.a - P.ac) * P.spread;
      n.vr = 1;
      let jx = 0, jy = 0;
      if (n.level === 4) {
        const s = n.seed ??= seedOf(n.id);
        if (P.hop) r += P.hop * (s < 0.5 ? 1 : -0.6);
        if (P.jit) {
          jx = (rnd(s, P.step) - 0.5) * 2 * P.jit;
          jy = (rnd(s + 0.37, P.step) - 0.5) * 2 * P.jit;
        }
        if (P.tw) n.vr = 1 + 0.6 * P.tw * (0.5 + 0.5 * Math.sin(TAU3 * (dpos / 4 + s)));
      }
      n.vx = Math.cos(a) * r + jx;
      n.vy = Math.sin(a) * r + jy;
    }
    if (!fe) return;
    const F = formGeom();
    for (const n of g.leaves) {
      const c = n.fm;
      if (!c) continue;
      const s = n.seed ??= seedOf(n.id), k = easeIO(clamp3(form.k * 1.5 - s * 0.5, 0, 1));
      n.vx += (F.wx(F.sx0 + (c[0] + 0.5) * F.m) - n.vx) * k;
      n.vy += (F.wy(F.sy0 + (c[1] + 0.5) * F.m) - n.vy) * k;
    }
  }
  function draw(now, bt, busy, settled) {
    const key = [cam.x, cam.y, cam.s, W, H, dpr, gen, focusId, hoverId].join("|");
    if (fly && poses && settled) {
      if (key + "|base" !== layerKey) {
        const pz = poses;
        poses = null;
        ctx3 = screen;
        drawStatic(bt, "base");
        poses = pz;
        layerKey = key + "|base";
      }
      ctx3 = fctx;
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.clearRect(0, 0, fly.width, fly.height);
      flyOn = true;
      drawStatic(bt, "dots");
      if (fe < 0.05) drawOverlay(bt);
      drawLoupe();
      ctx3 = screen;
      return;
    }
    if (flyOn) {
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.clearRect(0, 0, fly.width, fly.height);
      flyOn = false;
      gp?.clear();
    }
    if (busy) {
      ctx3 = screen;
      drawStatic(bt);
      layerKey = "";
    } else {
      if (key !== layerKey) {
        ctx3 = lctx;
        drawStatic(bt);
        ctx3 = screen;
        layerKey = key;
      }
      screen.setTransform(1, 0, 0, 1, 0, 0);
      screen.globalAlpha = 1;
      if (backdrop) screen.clearRect(0, 0, canvas.width, canvas.height);
      screen.drawImage(layer, 0, 0);
    }
    if (fe < 0.05) drawOverlay(bt);
    drawLoupe();
  }
  const grow = (bt, lvl) => clamp3(easeOutBack(clamp3((bt - lvl * 0.11) / 0.75, 0, 1)), 0, 1.2);
  function drawStatic(bt, part = "all") {
    const P = pal(), { cx, cy } = centre(), s = cam.s;
    ctx3.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx3.globalAlpha = 1;
    if (part !== "dots") {
      if (backdrop) {
        ctx3.clearRect(0, 0, W, H);
        ctx3.globalAlpha = 0.62;
      }
      ctx3.fillStyle = P.bg;
      ctx3.fillRect(0, 0, W, H);
      ctx3.globalAlpha = 1;
      const gx = cx - cam.x * s, gy = cy - cam.y * s, gr = Math.max(60, g.outer * s * 1.05);
      const grad = ctx3.createRadialGradient(gx, gy, 0, gx, gy, gr);
      grad.addColorStop(0, theme === "dark" ? "rgba(95,211,220,.06)" : "rgba(47,111,214,.05)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx3.fillStyle = grad;
      ctx3.fillRect(0, 0, W, H);
    }
    const F = fe ? formGeom() : null, fo = 1 - fe;
    ctx3.setTransform(dpr * s, 0, 0, dpr * s, dpr * (cx - cam.x * s), dpr * (cy - cam.y * s));
    const gr4 = (lvl) => grow(bt, lvl);
    const se = s * g.R4 / LOOK_R, ws = se / s;
    const X = (n) => n.vx, Y = (n) => n.vy;
    const vx0 = cam.x - cx / s - 40, vx1 = cam.x + (W - cx) / s + 40, vy0 = cam.y - cy / s - 40, vy1 = cam.y + (H - cy) / s + 40;
    if (part !== "dots") {
      const inner = g.R4 + 6, outer = g.outer + 2;
      for (const st of g.styles) {
        const a = (st.al ?? 1) * gr4(3) * fo;
        if (a < 0.02) continue;
        ctx3.globalAlpha = a * (st.id === focusId || st.id === hoverId ? 0.22 : 0.09);
        ctx3.fillStyle = colN(st);
        const sp = st.step ?? g.step, b0 = angOf(st.top, st.a0 - sp * 0.6), b1 = angOf(st.top, st.a1 + sp * 0.6), bk = kOf(st.top) * gr4(4);
        ctx3.beginPath();
        ctx3.arc(0, 0, outer * bk, b0, b1);
        ctx3.arc(0, 0, inner * bk, b1, b0, true);
        ctx3.closePath();
        ctx3.fill();
      }
      ctx3.lineCap = "round";
      for (const n of g.byId.values()) {
        if (n.level === 0 || n.level === 4) continue;
        const p = n.parent, a = Math.min(n.al ?? 1, p.al ?? 1) * fo;
        if (a < 0.02) continue;
        ctx3.globalAlpha = a * (p.level === 0 ? 0.28 : 0.6);
        ctx3.strokeStyle = colN(n);
        ctx3.lineWidth = (a > 0.5 && lit ? 2 : 1.2) / Math.max(se, 0.35) * ws;
        ctx3.beginPath();
        if (p.level === 0) {
          ctx3.moveTo(0, 0);
          ctx3.lineTo(X(n), Y(n));
        } else {
          const rm = (Math.hypot(X(p), Y(p)) + Math.hypot(X(n), Y(n))) / 2;
          ctx3.moveTo(X(p), Y(p));
          ctx3.bezierCurveTo(Math.cos(p.va) * rm, Math.sin(p.va) * rm, Math.cos(n.va) * rm, Math.sin(n.va) * rm, X(n), Y(n));
        }
        ctx3.stroke();
      }
      const ln = links && g.byId.get(links.from);
      if (ln) {
        const x0 = X(ln), y0 = Y(ln);
        for (const { id, w } of links.list) {
          const m = g.byId.get(id);
          if (!m) continue;
          const x1 = poses && m.px != null ? m.px : X(m), y1 = poses && m.py != null ? m.py : Y(m), bx = (x0 + x1) * 0.22, by = (y0 + y1) * 0.22;
          const k = linkK, ax = x0 + (bx - x0) * k, ay = y0 + (by - y0) * k, cx2 = bx + (x1 - bx) * k, cy2 = by + (y1 - by) * k;
          ctx3.globalAlpha = (0.25 + 0.6 * w) * fo * (1 - 0.6 * danceK);
          ctx3.strokeStyle = lens3 && lens3(m.t) || colN(m);
          ctx3.lineWidth = (1 + 1.6 * w) / Math.max(s, 0.35);
          ctx3.beginPath();
          ctx3.moveTo(x0, y0);
          ctx3.quadraticCurveTo(ax, ay, ax + (cx2 - ax) * k, ay + (cy2 - ay) * k);
          ctx3.stroke();
        }
      }
    }
    if (part !== "base") {
      const g4 = gr4(4);
      let buckets = /* @__PURE__ */ new Map(), rings2 = [];
      const keep = part === "dots" ? dots && dots.key === layerKey && dots : null, rec = part === "dots" && !keep ? dots = { key: layerKey, b: /* @__PURE__ */ new Map(), rings: [] } : null;
      const onGpu = gp && ctx3 === fctx;
      if (keep && onGpu) for (const n of keep.rings) rings2.push(n.vx, n.vy, n.br * n.vr);
      else if (keep) {
        for (const [k, ns] of keep.b) {
          const b = [];
          for (const n of ns) b.push(n.vx, n.vy, n.br * n.vr);
          buckets.set(k, b);
        }
        for (const n of keep.rings) rings2.push(n.vx, n.vy, n.br * n.vr);
      } else for (const n of g.leaves) {
        const x = n.vx, y = n.vy;
        if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue;
        const a0 = n.al ?? 1, fm = F && n.fm, a = !F ? a0 : fm ? a0 + (1 - a0) * fe : a0 * fo;
        if (a < 0.02) continue;
        const on = a > 0.5;
        let r = (on && big(n.t) ? DOT * 1.25 : DOT) * (0.6 + 0.4 * a) * n.vr;
        if (fm) {
          if (fm[2]) r *= 1 - fe;
          else r += (F.r * (0.8 + 0.2 * Math.sin(F.t - Math.hypot(fm[0] - F.c, fm[1] - F.c) * 0.55)) - r) * fe;
        }
        const k = (on || fm ? lens3 ? lens3(n.t) ?? P.mute : colN(n) : P.dim) + "|" + (fm ? fm[2] ? Math.round((1 - fe) * 8) / 8 : 1 : on ? Math.round(a * 8) / 8 : 0.55);
        let b = buckets.get(k);
        if (!b) buckets.set(k, b = []);
        b.push(x, y, r);
        if (on && !fm && ringed(n.t)) rings2.push(x, y, r);
        if (rec) {
          n.br = r / n.vr;
          let ns = rec.b.get(k);
          if (!ns) rec.b.set(k, ns = []);
          ns.push(n);
          if (on && !fm && ringed(n.t)) rec.rings.push(n);
        }
      }
      const tiny = 2.5 / (s * dpr);
      if (onGpu) {
        if (gp.src !== dots) gp.load(dots, seedOf);
        gp.dance(ctx3.getTransform(), glc.width, glc.height, poses, dpos);
      } else for (const [k, b] of buckets) {
        const [c, a] = k.split("|");
        if (+a < 0.02) continue;
        ctx3.beginPath();
        for (let i = 0; i < b.length; i += 3) {
          const r = b[i + 2];
          if (r < tiny) {
            const h = r * 0.886;
            ctx3.rect(b[i] - h, b[i + 1] - h, h * 2, h * 2);
          } else {
            ctx3.moveTo(b[i] + r, b[i + 1]);
            ctx3.arc(b[i], b[i + 1], r, 0, TAU3);
          }
        }
        ctx3.globalAlpha = +a;
        ctx3.fillStyle = c;
        ctx3.fill();
      }
      if (F) drawFinders(F);
      if (rings2.length) {
        ctx3.globalAlpha = 0.9;
        ctx3.strokeStyle = P.ink;
        ctx3.lineWidth = 1 / Math.max(s, 0.5);
        ctx3.beginPath();
        for (let i = 0; i < rings2.length; i += 3) {
          ctx3.moveTo(rings2[i] + rings2[i + 2], rings2[i + 1]);
          ctx3.arc(rings2[i], rings2[i + 1], rings2[i + 2], 0, TAU3);
        }
        ctx3.stroke();
      }
    }
    if (part !== "dots") {
      for (const n of g.byId.values()) {
        if (n.level === 4) continue;
        const a = (n.al ?? 1) * clamp3(gr4(n.level), 0, 1) * fo;
        if (a < 0.02) continue;
        const x = X(n), y = Y(n), c = colN(n), k = Math.max(se, 0.45), sel = n.id === focusId || n.id === hoverId;
        ctx3.globalAlpha = a;
        if (n.level === 0) {
          ctx3.fillStyle = P.ink;
          ctx3.beginPath();
          ctx3.arc(0, 0, 7 / Math.max(se, 0.6) * ws, 0, TAU3);
          ctx3.fill();
          continue;
        }
        const r = (n.level === 1 ? 26 : n.level === 2 ? 11 : 7.5) / Math.min(k, 1.6) * Math.min(1, 0.55 + se) * ws;
        ctx3.fillStyle = P.bg;
        ctx3.strokeStyle = c;
        ctx3.lineWidth = (sel ? 3 : 1.8) / Math.min(k, 1.6) * ws;
        ctx3.beginPath();
        if (n.level === 2) ctx3.roundRect(x - r, y - r, r * 2, r * 2, r * 0.55);
        else ctx3.arc(x, y, r, 0, TAU3);
        ctx3.fill();
        ctx3.stroke();
        if (n.level === 1) {
          ctx3.globalAlpha = a * 0.22;
          ctx3.fillStyle = c;
          ctx3.beginPath();
          ctx3.arc(x, y, r * 0.62, 0, TAU3);
          ctx3.fill();
        }
      }
      tags.length = 0;
      const away = [];
      ctx3.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx3.globalAlpha = 1;
      const sx = (n) => cx + (X(n) - cam.x) * s, sy = (n) => cy + (Y(n) - cam.y) * s;
      ctx3.lineJoin = "round";
      ctx3.textBaseline = "middle";
      const placed = [], lineageIds = /* @__PURE__ */ new Set();
      for (let f = g.byId.get(focusId); f; f = f.parent) lineageIds.add(f.id);
      const order = [...g.byId.values()].filter((n) => n.level > 0 && n.level < 4).sort((a, b) => a.level - b.level || (lineageIds.has(b.id) ? 1 : 0) - (lineageIds.has(a.id) ? 1 : 0));
      const room = (str, x, y, ux, h) => {
        const w = ctx3.measureText(str).width, al = Math.abs(ux) < 0.3 ? "center" : ux > 0 ? "left" : "right", l = al === "center" ? x - w / 2 : al === "left" ? x : x - w;
        const box = { l: l - 3, r: l + w + 3, t: y - h / 2 - 1, b: y + h / 2 + 1 };
        if (placed.some((p) => box.l < p.r && box.r > p.l && box.t < p.b && box.b > p.t)) return false;
        placed.push(box);
        return true;
      };
      const settle = (str, x, y, ux, uy) => {
        const dir = uy < 0 ? -1 : 1;
        for (let i = 0; i < 4; i++) {
          const yy = y + dir * i * 16;
          if (room(str, x, yy, ux, 15)) return yy;
        }
        room(str, x, y, ux, 15);
        return y;
      };
      const inView = (str, x, ux) => {
        const w = ctx3.measureText(str).width, al = Math.abs(ux) < 0.3 ? "center" : ux > 0 ? "left" : "right", l = al === "center" ? x - w / 2 : al === "left" ? x : x - w, m = 8;
        return l < m ? x + (m - l) : l + w > W - m ? x - (l + w - (W - m)) : x;
      };
      for (const n of order) {
        const a = (n.al ?? 1) * clamp3(gr4(n.level) * 1.2 - 0.2, 0, 1) * fo;
        const minS = [0, 0, 0.42, 0.95][n.level], fade = clamp3((se - minS) / (minS * 0.35 + 0.05), 0, 1);
        const k = n.level === 1 ? Math.max(lblK, 0.9) : lblK;
        if (a * fade * k < 0.05) continue;
        let x = sx(n), y = sy(n);
        if (x < -120 || x > W + 120 || y < -40 || y > H + 40) {
          if (n.level === 1 && s >= 1.2) away.push(n);
          continue;
        }
        ctx3.globalAlpha = a * fade * k;
        const ux = Math.cos(n.va), uy = Math.sin(n.va);
        if (n.level === 1) {
          ctx3.font = "13px 'Archivo Black', sans-serif";
          let lx = x + ux * 38 * Math.min(1, 0.55 + se), ly = y + uy * 30 * Math.min(1, 0.55 + se);
          lx = inView(cap(n.name), lx, ux);
          ly = settle(cap(n.name), lx, ly, ux, uy);
          text(cap(n.name), lx, ly, ux, col(n.top), P.bg, n);
        } else if (n.level === 2) {
          ctx3.font = "600 12px 'Instrument Sans', sans-serif";
          if (room(n.name, x + ux * 18, y + uy * 18, ux, 14)) text(n.name, x + ux * 18, y + uy * 18, ux, P.ink, P.bg);
        } else {
          ctx3.font = "11px 'IBM Plex Mono', monospace";
          if (room(n.name, x + ux * 14, y + uy * 14, ux, 13)) text(n.name, x + ux * 14, y + uy * 14, ux, P.mute, P.bg);
        }
      }
      if (away.length) {
        const r = R(), mx = r.x + r.w / 2, my = r.y + r.h / 2, near = /* @__PURE__ */ new Map();
        for (const L of g.leaves) {
          const d = (X(L) - cam.x) ** 2 + (Y(L) - cam.y) ** 2, b = near.get(L.top);
          if (!b || d < b.d) near.set(L.top, { L, d });
        }
        ctx3.font = "10px 'Archivo Black', sans-serif";
        const put = [];
        for (const n of away.map((n2) => ({ n: n2, b: near.get(n2.top) })).filter((o) => o.b).sort((a, b) => a.b.d - b.b.d)) {
          const qx = sx(n.b.L), qy = sy(n.b.L);
          if (qx > r.x && qx < r.x + r.w && qy > r.y && qy < r.y + r.h) continue;
          const dx = qx - mx, dy = qy - my, k = Math.min((r.w / 2 - 44) / Math.abs(dx || 1e-6), (r.h / 2 - 14) / Math.abs(dy || 1e-6));
          const px = mx + dx * k, py = my + dy * k, lab = (dx < 0 ? "\u2039 " : "") + cap(n.n.name) + (dx >= 0 ? " \u203A" : ""), w2 = ctx3.measureText(lab).width / 2 + 6;
          if (put.some((o) => Math.abs(o.x - px) < o.w + w2 && Math.abs(o.y - py) < 18)) continue;
          put.push({ x: px, y: py, w: w2 });
          ctx3.globalAlpha = 0.8;
          text(lab, px, py, 0, col(n.n.top), P.bg, n.n);
        }
      }
    }
  }
  let glow = null;
  function setGlow(gid) {
    const now = performance.now();
    if (gid) {
      const f = g.byId.get("f:" + gid);
      glow = { gid, f, t0: now, out: 0, k: 0, k0: 0 };
    } else if (glow) glow.out = glow.out || now;
    kick();
  }
  function drawGlow(P) {
    const now = performance.now(), G = glow, f = G.f, sm = (x) => x * x * (3 - 2 * x);
    G.k = G.out ? Math.max(0, G.k0 * (1 - (now - G.out) / 480)) : Math.min(1, (now - G.t0) / 320);
    if (G.out && G.k <= 0) {
      glow = null;
      return;
    }
    if (!G.out) G.k0 = G.k;
    const k = sm(G.k), reach = g.outer + 30, run = reduced ? 1 : clamp3((now - G.t0) / 1100, 0, 1), R2 = reach * (1 - Math.pow(1 - run, 4)) + 1;
    const s = cam.s, px = 1 / s, c = f ? colN(f) : P.ink, FE = 90;
    ctx3.save();
    ctx3.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx3.globalAlpha = 0.32 * k;
    ctx3.fillStyle = P.bg;
    ctx3.fillRect(0, 0, W, H);
    ctx3.restore();
    ctx3.save();
    ctx3.globalCompositeOperation = "lighter";
    const hr = 34 * px, hub = ctx3.createRadialGradient(0, 0, 0, 0, 0, hr);
    hub.addColorStop(0, c);
    hub.addColorStop(1, "rgba(0,0,0,0)");
    ctx3.globalAlpha = k * 0.45;
    ctx3.fillStyle = hub;
    ctx3.beginPath();
    ctx3.arc(0, 0, hr, 0, TAU3);
    ctx3.fill();
    if (f) {
      const nodes = subtree(f).map((id) => g.byId.get(id)), arms = nodes.filter((n) => n.level < 4), leaves = nodes.filter((n) => n.level === 4 && (n.al ?? 1) > 0.5);
      const fr = ctx3.createRadialGradient(0, 0, Math.max(0, R2 - FE), 0, 0, R2 + 1);
      fr.addColorStop(0, c);
      fr.addColorStop(1, "rgba(0,0,0,0)");
      ctx3.lineCap = "round";
      ctx3.strokeStyle = R2 > FE ? fr : c;
      for (const [w, a] of [[4.5, 0.1], [1.5, 0.6]]) {
        ctx3.globalAlpha = a * k;
        ctx3.lineWidth = w * px;
        ctx3.beginPath();
        for (const n of arms) {
          const p = n.parent, x = n.vx, y = n.vy;
          if (p.level === 0) {
            ctx3.moveTo(0, 0);
            ctx3.lineTo(x, y);
            continue;
          }
          const rm = (Math.hypot(p.vx, p.vy) + Math.hypot(x, y)) / 2;
          ctx3.moveTo(p.vx, p.vy);
          ctx3.bezierCurveTo(Math.cos(p.va) * rm, Math.sin(p.va) * rm, Math.cos(n.va) * rm, Math.sin(n.va) * rm, x, y);
        }
        ctx3.stroke();
      }
      const steps2 = [[], [], [], []];
      for (const n of leaves) {
        const d = (R2 - Math.hypot(n.vx, n.vy)) / FE;
        if (d > 0) steps2[Math.min(3, Math.floor(sm(Math.min(1, d)) * 4))].push(n);
      }
      ctx3.fillStyle = c;
      steps2.forEach((list, i) => {
        if (!list.length) return;
        const a = k * (i + 1) / 4;
        ctx3.globalAlpha = 0.12 * a;
        ctx3.beginPath();
        for (const n of list) {
          const r = DOT * 2 * n.vr;
          ctx3.moveTo(n.vx + r, n.vy);
          ctx3.arc(n.vx, n.vy, r, 0, TAU3);
        }
        ctx3.fill();
        ctx3.globalAlpha = 0.7 * a;
        ctx3.beginPath();
        for (const n of list) {
          const r = DOT * 1.05 * n.vr;
          ctx3.moveTo(n.vx + r, n.vy);
          ctx3.arc(n.vx, n.vy, r, 0, TAU3);
        }
        ctx3.fill();
      });
    }
    ctx3.restore();
  }
  const restLive = () => !!activity && motion && !reduced && !(playing && !playing.paused) && fe < 0.05;
  function drawRest(P, s) {
    const now = performance.now(), px = 1 / s;
    ctx3.lineWidth = 1.4 * px;
    for (const n of g.leaves) {
      if ((n.al ?? 1) < 0.5) continue;
      const a = n.act ??= +activity(n.t) || 0;
      if (a < 0.05) continue;
      const ph = (now / 2800 + (n.seed ??= seedOf(n.id))) % 1, k = 1 - ph;
      ctx3.globalAlpha = 0.55 * a * k * k;
      ctx3.strokeStyle = colN(n);
      ctx3.beginPath();
      ctx3.arc(n.vx, n.vy, Math.max(DOT, 2 * px) + ph * (5 + 7 * a) * px, 0, TAU3);
      ctx3.stroke();
    }
    ctx3.globalAlpha = 1;
  }
  function drawOverlay(bt) {
    const P = pal(), { cx, cy } = centre(), s = cam.s, g4 = grow(bt, 4);
    const X = (n) => n.vx, Y = (n) => n.vy;
    const sx = (n) => cx + (X(n) - cam.x) * s, sy = (n) => cy + (Y(n) - cam.y) * s;
    ctx3.setTransform(dpr * s, 0, 0, dpr * s, dpr * (cx - cam.x * s), dpr * (cy - cam.y * s));
    if (glow) {
      drawGlow(P);
      ctx3.setTransform(dpr * s, 0, 0, dpr * s, dpr * (cx - cam.x * s), dpr * (cy - cam.y * s));
    }
    if (restLive()) drawRest(P, s);
    const pn = playing && g.byId.get(playing.id);
    if (pn) {
      const x = pn.vx, y = pn.vy, c = colN(pn), px = 1 / s;
      const b = playing.paused || reduced ? null : playing.beat?.(), env = b ? Math.exp(-b.ph * (decay(pn.top) ?? 5)) * (0.35 + 0.65 * (b.e ?? 1)) : 0;
      if (b) {
        ctx3.globalAlpha = env * (0.25 + 0.45 * b.acc);
        ctx3.strokeStyle = c;
        ctx3.lineWidth = 2 * px;
        ctx3.beginPath();
        ctx3.arc(x, y, DOT + 3 + (1 - Math.exp(-b.ph * 3)) * (10 + 10 * b.acc) * Math.max(px * 2, 0.6), 0, TAU3);
        ctx3.stroke();
        if (b.acc >= 0.7) {
          ctx3.lineCap = "round";
          for (let n = pn.parent; n && n.level > 0; n = n.parent) {
            const p = n.parent, nx = n.vx, ny = n.vy, qx = p.vx || 0, qy = p.vy || 0;
            ctx3.globalAlpha = env * (0.35 + 0.4 * b.acc);
            ctx3.strokeStyle = colN(n);
            ctx3.lineWidth = (1.4 + 1.8 * b.acc) * px;
            ctx3.beginPath();
            ctx3.moveTo(qx, qy);
            if (p.level === 0) ctx3.lineTo(nx, ny);
            else {
              const rm = (Math.hypot(qx, qy) + Math.hypot(nx, ny)) / 2;
              ctx3.bezierCurveTo(Math.cos(p.va) * rm, Math.sin(p.va) * rm, Math.cos(n.va) * rm, Math.sin(n.va) * rm, nx, ny);
            }
            ctx3.stroke();
          }
        }
        if (b.acc === 1) {
          if (wedge.id !== pn.top || wedge.g !== g) {
            let a0 = Infinity, a1 = -Infinity;
            for (const st of g.styles) if (st.top === pn.top) {
              a0 = Math.min(a0, st.a0);
              a1 = Math.max(a1, st.a1);
            }
            Object.assign(wedge, { id: pn.top, g, a0, a1, sp: g.styles.find((st) => st.top === pn.top)?.step ?? g.step });
          }
          ctx3.globalAlpha = env * 0.6;
          ctx3.strokeStyle = col(pn.top);
          ctx3.lineWidth = 3 * px;
          ctx3.beginPath();
          ctx3.arc(0, 0, (g.outer + 8) * g4 * kOf(pn.top), angOf(pn.top, wedge.a0 - wedge.sp * 0.6), angOf(pn.top, wedge.a1 + wedge.sp * 0.6));
          ctx3.stroke();
          ctx3.globalAlpha = env * 0.18;
          ctx3.lineWidth = 1.5 * px;
          ctx3.beginPath();
          ctx3.arc(0, 0, g.R4 * (0.98 + 0.04 * (1 - env)) * g4, 0, TAU3);
          ctx3.stroke();
        }
      }
      const rr = DOT + 4.5, ago = performance.now() - landT;
      if (playing.loading && !reduced) {
        const k = performance.now() % 700 / 700;
        ctx3.globalAlpha = 0.25 + 0.6 * k;
        ctx3.strokeStyle = c;
        ctx3.lineWidth = 2 * px;
        ctx3.beginPath();
        ctx3.arc(x, y, rr + (1 - k) * (1 - k) * 22 * px, 0, TAU3);
        ctx3.stroke();
      }
      if (ago < 460 && !reduced) {
        const k = ago / 460;
        ctx3.globalAlpha = 0.85 * (1 - k);
        ctx3.strokeStyle = c;
        ctx3.lineWidth = (2.6 - 1.6 * k) * px;
        ctx3.beginPath();
        ctx3.arc(x, y, rr + (1 - (1 - k) ** 3) * 30 * px, 0, TAU3);
        ctx3.stroke();
      }
      ctx3.globalAlpha = 1;
      ctx3.lineWidth = 2.6 * px;
      ctx3.strokeStyle = P.line;
      ctx3.beginPath();
      ctx3.arc(x, y, rr, 0, TAU3);
      ctx3.stroke();
      ctx3.strokeStyle = c;
      ctx3.beginPath();
      ctx3.arc(x, y, rr, -Math.PI / 2, -Math.PI / 2 + TAU3 * clamp3(playing.progress?.() ?? 0, 0, 1));
      ctx3.stroke();
      ctx3.fillStyle = P.ink;
      ctx3.beginPath();
      ctx3.arc(x, y, DOT * 0.55, 0, TAU3);
      ctx3.fill();
    }
    ctx3.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx3.globalAlpha = 1;
    ctx3.textBaseline = "middle";
    drawRings(P, sx, sy);
    const pills = lblK < 0.05 ? [] : [.../* @__PURE__ */ new Set([rings ? null : playing?.id, rings ? null : focusId, ...links && linkK > 0.9 ? links.list.slice(0, 5).map((l) => l.id) : [], ...s > 0.7 ? featured : []])].map((id) => g.byId.get(id)).filter((n) => n?.level === 4);
    ctx3.font = "italic 14px 'Instrument Serif', serif";
    const placed = [];
    for (const n of pills) {
      const x = sx(n), y = sy(n), rg = R();
      if (x < -20 || x > W + 20 || y < rg.y || y > rg.y + rg.h) continue;
      const label3 = n.name.length > 30 ? n.name.slice(0, 29) + "\u2026" : n.name, w = ctx3.measureText(label3).width + 16, h = 22;
      let bx = x + 10, by = y - h - 6;
      if (bx + w > W - 6) bx = x - w - 10;
      if (by < rg.y + 4) by = y + 8;
      if (placed.some((p) => bx < p.x + p.w && bx + w > p.x && by < p.y + p.h && by + h > p.y)) continue;
      placed.push({ x: bx, y: by, w, h });
      ctx3.globalAlpha = Math.max(0.35, n.al ?? 1) * lblK;
      ctx3.fillStyle = P.panel;
      ctx3.strokeStyle = colN(n);
      ctx3.lineWidth = 1;
      ctx3.beginPath();
      ctx3.roundRect(bx, by, w, h, 11);
      ctx3.fill();
      ctx3.stroke();
      ctx3.fillStyle = P.ink;
      ctx3.textAlign = "left";
      ctx3.fillText(label3, bx + 8, by + h / 2 + 0.5);
    }
  }
  const ranges = /* @__PURE__ */ new Map();
  const envRange = (env) => {
    let r = ranges.get(env);
    if (!r) {
      const xs = [...env].map(Number), lo = Math.min(...xs);
      ranges.set(env, r = [lo, Math.max(lo + 1, ...xs)]);
    }
    return r;
  };
  function drawRings(P, sx, sy) {
    rings = null;
    const k = layerK(), pn = playing && g.byId.get(playing.id), L = k > 0 && pn && layersOf?.(pn.id);
    if (!L?.lanes?.length) return;
    const x = sx(pn), y = sy(pn), prog = clamp3(playing.progress?.() ?? 0, 0, 1), now = -Math.PI / 2 + TAU3 * prog;
    rings = { x, y, lanes: L.lanes };
    ctx3.lineCap = "butt";
    L.lanes.forEach((ln, i) => {
      const r = RING0 + i * RING_W, env = ln.env, [lo, hi] = envRange(env), N = Math.min(env.length, Math.max(48, Math.round(r * 2.2))), step2 = env.length / N;
      ctx3.globalAlpha = k * 0.12;
      ctx3.strokeStyle = ln.color;
      ctx3.lineWidth = 1;
      ctx3.beginPath();
      ctx3.arc(x, y, r, 0, TAU3);
      ctx3.stroke();
      ctx3.lineWidth = Math.max(1.2, TAU3 * r / N * 0.62);
      for (const played of [true, false]) {
        ctx3.globalAlpha = k * (ln.on ? played ? 1 : 0.3 : 0.08);
        ctx3.beginPath();
        for (let j = 0; j < N; j++) {
          const f = j / N;
          if (f < prog !== played) continue;
          let v = 0;
          for (let q = Math.floor(j * step2); q < Math.min(env.length, Math.floor((j + 1) * step2) || 1); q++) v = Math.max(v, +env[q]);
          if (v <= lo && lo === 0) continue;
          const a = -Math.PI / 2 + TAU3 * (f + 0.5 / N), h = (RING_W - 3) * (0.12 + 0.88 * (v - lo) / (hi - lo)) / 2, c = Math.cos(a), s2 = Math.sin(a);
          ctx3.moveTo(x + c * (r - h), y + s2 * (r - h));
          ctx3.lineTo(x + c * (r + h), y + s2 * (r + h));
        }
        ctx3.stroke();
      }
    });
    const rOut = RING0 + L.lanes.length * RING_W;
    ctx3.globalAlpha = k;
    ctx3.strokeStyle = P.ink;
    ctx3.lineWidth = 1.5;
    ctx3.lineCap = "round";
    ctx3.beginPath();
    ctx3.moveTo(x + Math.cos(now) * (RING0 - 6), y + Math.sin(now) * (RING0 - 6));
    ctx3.lineTo(x + Math.cos(now) * (rOut - 2), y + Math.sin(now) * (rOut - 2));
    ctx3.stroke();
    ctx3.font = "10px 'IBM Plex Mono', monospace";
    ctx3.textBaseline = "middle";
    const lx = x - rOut - 10, n = L.lanes.length;
    L.lanes.forEach((ln, i) => {
      const ly = y + ((n - 1) / 2 - i) * 14;
      ctx3.globalAlpha = k * (ln.on ? 1 : 0.35);
      text(ln.name.split(" ")[0].toLowerCase(), lx - 10, ly, -1, ln.color, P.bg);
      ctx3.fillStyle = ln.color;
      ctx3.beginPath();
      ctx3.arc(lx - 3, ly, 3, 0, TAU3);
      ctx3.fill();
    });
  }
  function text(str, x, y, ux, fill, halo, node) {
    ctx3.textAlign = Math.abs(ux) < 0.3 ? "center" : ux > 0 ? "left" : "right";
    if (node) {
      const w = ctx3.measureText(str).width, l = ctx3.textAlign === "center" ? x - w / 2 : ctx3.textAlign === "left" ? x : x - w;
      tags.push({ n: node, l: l - 8, r: l + w + 8, t: y - 16, b: y + 16 });
    }
    ctx3.strokeStyle = halo;
    ctx3.lineWidth = 6;
    ctx3.lineJoin = "round";
    ctx3.strokeText(str, x, y);
    ctx3.fillStyle = fill;
    ctx3.fillText(str, x, y);
  }
  let hoverId = null;
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || pan) return;
    const p = local(e), h = hit(p.x, p.y);
    const id = h?.id ?? null;
    canvas.style.cursor = h ? "pointer" : "grab";
    if (id !== hoverId) {
      hoverId = id;
      kick();
    }
  });
  resize();
  return {
    get graph() {
      return g;
    },
    get cam() {
      return cam;
    },
    setMotion(v) {
      motion = !!v;
      kick();
    },
    get motion() {
      return motion;
    },
    get labels() {
      return lblK;
    },
    get tags() {
      return tags.map((g2) => ({ id: g2.n.id, top: g2.n.top, x: (g2.l + g2.r) / 2, y: (g2.t + g2.b) / 2 }));
    },
    setFormation,
    get formation() {
      return !!form?.on;
    },
    setTracks,
    setGlow,
    get glow() {
      return glow && { gid: glow.gid, k: glow.k };
    },
    setLit,
    setFeatured,
    setPlaying,
    setTheme,
    setLens,
    setLinks,
    setLayers,
    zoomOn,
    focus,
    flyToIds,
    fitAll,
    kick,
    resize,
    setItems: setTracks,
    get org() {
      return org;
    },
    flyCam(c, ms) {
      flyTo({ ...c }, ms);
    },
    get layerK() {
      return layerK();
    },
    get region() {
      return R();
    },
    setBackdrop,
    get loupe() {
      return loupe && { ...loupeAt(), m: loupe.m, id: loupe.n?.id ?? null, cross: loupe.w };
    },
    // Is this node's dot at least m px inside the free region, on screen right now?
    hitAt(sx, sy) {
      return hit(sx, sy);
    },
    // what a tap at canvas point (sx, sy) would land on (tests aim with it)
    screenOf(id) {
      const n = g.byId.get(id);
      if (!n) return null;
      const { cx, cy } = centre();
      return { x: cx + (n.vx - cam.x) * cam.s, y: cy + (n.vy - cam.y) * cam.s };
    },
    inView(id, m = 0) {
      const p = this.screenOf(id), r = R();
      return !!p && p.x >= r.x + m && p.x <= r.x + r.w - m && p.y >= r.y + m && p.y <= r.y + r.h - m;
    },
    get focusId() {
      return focusId;
    },
    set focusId(v) {
      focusId = v;
      kick();
    }
  };
}

// src/ui/Map.jsx
var import_jsx_runtime3 = __toESM(require_jsx_runtime(), 1);
var PAD = 8;
var TAG = /^‹ | ›$/;
function guardText(el, rule, stats2) {
  const ctx3 = el.getContext("2d");
  if (!ctx3 || ctx3.__matlas) return;
  ctx3.__matlas = true;
  const fit = (str, x) => {
    const m = ctx3.getTransform();
    if (m.b || m.c || m.e || m.f || !m.a) return [str, x];
    const W = el.width / m.a, room = W - 2 * PAD;
    let s = String(str), w = ctx3.measureText(s).width;
    if (w > room) {
      const c = [...s];
      while (c.length > 1 && ctx3.measureText(c.join("") + "\u2026").width > room) c.pop();
      s = c.join("").trimEnd() + "\u2026";
      w = ctx3.measureText(s).width;
      stats2.cut++;
    }
    const al = ctx3.textAlign, l = al === "center" ? x - w / 2 : al === "right" || al === "end" ? x - w : x;
    const nx = l < PAD ? x + (PAD - l) : l + w > W - PAD ? x - (l + w - (W - PAD)) : x;
    stats2.drawn++;
    if (nx !== x) stats2.moved++;
    if (l + (nx - x) < 0 || l + (nx - x) + w > W) stats2.outside++;
    return [s, nx];
  };
  for (const name of ["fillText", "strokeText"]) {
    const draw = ctx3[name].bind(ctx3);
    ctx3[name] = (str, x, y, ...rest2) => {
      const keep = rule();
      if (keep != null && TAG.test(String(str)) && String(str).replace(TAG, "") !== keep) {
        stats2.dropped++;
        return;
      }
      const [s, nx] = fit(str, x);
      draw(s, nx, y, ...rest2);
    };
  }
}
function AtlasMap({ built, org, mode: mode2, layout: layout2, pulse, lit, keep = null, apiRef, onTap, onHold, sheet }) {
  const wrap = (0, import_react4.useRef)(null), canvas = (0, import_react4.useRef)(null), atlas = (0, import_react4.useRef)(null);
  const live = (0, import_react4.useRef)({});
  live.current = { built, pulse, onTap, onHold, sheet, keep: keep == null ? null : String(keep).toUpperCase() };
  const shown = (0, import_react4.useRef)(null);
  (0, import_react4.useEffect)(() => {
    const el = canvas.current;
    const made = [], create = document.createElement;
    document.createElement = function(tag, ...rest2) {
      const node = create.call(this, tag, ...rest2);
      if (String(tag).toLowerCase() === "canvas") made.push(node);
      return node;
    };
    let A;
    const stats2 = el.__labels = { drawn: 0, moved: 0, cut: 0, dropped: 0, outside: 0 };
    const rule = () => live.current.keep;
    try {
      A = createAtlas({
        canvas: el,
        title: "Memory Atlas",
        caps: true,
        layoutOpts: layout2,
        leafOrder: (a, b) => live.current.built?.leafOrder?.(a, b) ?? 0,
        activity: (t) => live.current.pulse ? live.current.built?.adapter.activity?.(t) ?? 0 : 0,
        // the free map: on a narrow page the card is a sheet over the bottom of the canvas
        region: () => {
          const r = el.getBoundingClientRect(), s = live.current.sheet?.current?.getBoundingClientRect();
          const h = s && s.top > r.top && s.top < r.bottom && s.width >= r.width - 2 ? s.top - r.top : r.height;
          return { x: 0, y: 0, w: r.width, h: Math.max(120, h) };
        },
        onTap: (n) => live.current.onTap?.(n ?? null),
        onHold: (...a) => live.current.onHold?.(...a),
        onGroup: () => {
        }
      });
    } finally {
      document.createElement = create;
    }
    for (const c of [el, ...made]) guardText(c, rule, stats2);
    atlas.current = A;
    if (apiRef) apiRef.current = A;
    shown.current = null;
    let first = true, good = null;
    const ro = new ResizeObserver(() => {
      const r = wrap.current?.getBoundingClientRect();
      if (!r || r.width < 2 || r.height < 2) return;
      good = el.getBoundingClientRect();
      A.resize();
      if (first) {
        first = false;
        A.fitAll(1);
      } else A.kick();
    });
    ro.observe(wrap.current);
    loadFonts().then(() => A.kick());
    return () => {
      if (good) el.getBoundingClientRect = () => good;
      ro.disconnect();
      A.setMotion(false);
      A.setGlow(null);
      A.setLit(null);
      if (apiRef) apiRef.current = null;
      atlas.current = null;
    };
  }, [layout2]);
  (0, import_react4.useEffect)(() => {
    atlas.current?.setTheme(mode2);
  }, [mode2, layout2]);
  (0, import_react4.useEffect)(() => {
    const A = atlas.current;
    if (!A || !built || !org) return;
    const was = shown.current;
    shown.current = built.adapter.id;
    A.setLens(org.color ?? null);
    A.setTracks(built.items, org);
    const G = A.glow;
    if (G) {
      A.setGlow(G.gid);
      A.setGlow(null);
    }
    if (was !== built.adapter.id) A.fitAll(was ? 700 : 1);
  }, [built, org, layout2]);
  (0, import_react4.useEffect)(() => {
    atlas.current?.setLit(lit);
  }, [lit, built, org, layout2]);
  (0, import_react4.useEffect)(() => {
    atlas.current?.kick();
  }, [keep]);
  (0, import_react4.useEffect)(() => {
    const A = atlas.current;
    if (!A) return;
    A.setMotion(!!pulse);
    for (const n of A.graph.byId.values()) n.act = void 0;
    A.kick();
  }, [pulse, built, layout2]);
  return /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("div", { className: "matlas-map", ref: wrap, "data-testid": "map", children: /* @__PURE__ */ (0, import_jsx_runtime3.jsx)("canvas", { ref: canvas, tabIndex: 0, "aria-label": built ? `${built.adapter.title} map` : "Map" }, `${layout2.rows}:${layout2.spacing}`) });
}

// src/ui/Card.jsx
var import_react5 = __toESM(require_react(), 1);
var import_jsx_runtime4 = __toESM(require_jsx_runtime(), 1);
var TONE = { error: "var(--ui-red)", refused: "var(--ui-yellow)", ok: "var(--ui-green)" };
function Card({ card, item, datasetId, names, onClose, onPick, onOpenSession, onTrace, onSame, sheet, route: route2 = null, anchor = null, onAnchor = null }) {
  const text = useData(card.text?.path ?? null);
  const trace = useData(datasetId === "sessions" && !card.chips?.length ? `/traces?session=${encodeURIComponent(item.id)}&per=400` : null);
  const chips = card.chips?.length ? card.chips : topTools(trace.data?.sessions?.[0]?.events);
  const links = (card.links ?? []).filter((id) => names.has(id)).slice(0, 14);
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("aside", { className: "matlas-side", "data-testid": "card", ref: sheet, "aria-label": "Details", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("header", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-kicker", children: card.kicker }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-title", "data-testid": "card-title", children: card.title })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Button, { variant: "ghost", size: "sm", "data-testid": "card-close", "aria-label": "Close", onClick: onClose, children: "Close" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "matlas-pad", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "matlas-meta", children: (card.meta ?? []).map((m, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: m }, i)) }),
      card.note ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "matlas-note", children: card.note }) : null,
      card.body ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("pre", { className: "matlas-pre", "data-testid": "card-body", children: card.body }) : card.bodyOff ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "matlas-note", "data-testid": "card-notext", children: "Text previews are off. Turn them on in Customize to read it here." }) : null,
      card.text ? text.data ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("pre", { className: "matlas-pre", "data-testid": "card-text", children: [
        text.data.content,
        text.data.truncated ? "\n\u2026" : ""
      ] }) : text.error ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "matlas-note", children: "The text could not be read." }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Skeleton, { lines: 6 }) : null,
      !chips.length && trace.loading ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-h", children: card.chipsLabel ?? "Top tools" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Skeleton, { lines: 4, chips: true })
      ] }) : null,
      chips.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-h", children: card.chipsLabel ?? "Top tools" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-tags", "data-testid": "card-chips", children: chips.map((c) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "matlas-tag", children: c }, c)) })
      ] }) : null,
      card.sections?.map((sec) => /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { "data-testid": `sec-${sec.id}`, children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "matlas-h", children: [
          sec.title,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "matlas-tag", "data-testid": "tier", children: sec.tag })
        ] }),
        sec.note ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "matlas-note", children: sec.note }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "matlas-list", children: sec.rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: r.pick ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "matlas-item", onClick: () => onPick(r.pick), children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: r.text }),
          r.sub ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: r.sub }) : null
        ] }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "matlas-item", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: r.text }),
          r.sub ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: r.sub }) : null
        ] }) }, i)) })
      ] }, sec.id)),
      onAnchor && card.sections?.length !== void 0 && datasetId === "sessions" ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-acts", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Button, { size: "sm", variant: "outline", "data-testid": "act-anchor", onClick: () => onAnchor(anchor === item.id ? null : item.id), children: anchor === item.id ? "Stop comparing" : anchor ? "Compare from here instead" : "Compare from here" }) }) : null,
      route2 ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { "data-testid": "route", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "matlas-h", children: [
          "From ",
          route2.from,
          " ",
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "matlas-tag", children: route2.found ? route2.projection : "Not recorded" })
        ] }),
        route2.found ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "matlas-list", children: route2.lines.map((s, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "matlas-item", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("b", { children: s.text }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
            s.evidence,
            " \xB7 ",
            s.tier
          ] })
        ] }) }, i)) }) : /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "matlas-note", "data-testid": "route-none", children: route2.note })
      ] }) : null,
      card.rows?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-h", children: card.rowsLabel }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "matlas-list", "data-testid": "card-rows", children: card.rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "matlas-item", onClick: () => onTrace(r.trace), title: "Show this session's trace", children: [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("b", { children: [
            r.tone ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { style: { background: TONE[r.tone] ?? "var(--ui-text-quaternary)" } }) : null,
            r.title
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: r.sub })
        ] }) }, i)) })
      ] }) : null,
      links.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-h", children: "Linked" }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-tags", "data-testid": "card-links", children: links.map((id) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("button", { className: "matlas-tag", onClick: () => onPick(id), children: names.get(id) }, id)) })
      ] }) : null,
      card.actions?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-acts", children: card.actions.map((a) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(
        Button,
        {
          size: "sm",
          variant: a.id === "open" ? "default" : "outline",
          "data-testid": `act-${a.id}`,
          onClick: () => a.same ? onSame?.(a.same) : a.trace ? onTrace(a.trace) : onOpenSession(a.session),
          children: a.label
        },
        a.id
      )) }) : null
    ] })
  ] });
}
var FAIL = { error: "failed", refused: "refused" };
function Timeline({ session, items, current, upTo, onPick, onClose, onOpenSession, sheet, colorOf, card }) {
  const [open, setOpen] = (0, import_react5.useState)(() => /* @__PURE__ */ new Set());
  const rows = (0, import_react5.useMemo)(() => timelineRows(items), [items]);
  const list = (0, import_react5.useRef)(null);
  const toggle = (gid) => setOpen((s) => {
    const n = new Set(s);
    n.has(gid) ? n.delete(gid) : n.add(gid);
    return n;
  });
  (0, import_react5.useEffect)(() => {
    if (upTo == null || upTo < 0) return;
    list.current?.querySelector(`[data-at~="${Math.min(upTo, items.length - 1)}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [upTo, items.length, open]);
  const row = (t, i, inGroup) => {
    const e = t.row, bad = failed(e);
    return /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { "data-at": i, style: { opacity: upTo != null && i > upTo ? 0.35 : 1 }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("button", { className: "matlas-item", "aria-current": current === t.id, "data-kind": e.kind, "data-out": bad && e.kind === "result" ? e.out : void 0, onClick: () => onPick(t.id), style: { paddingLeft: inGroup ? 38 : e.kind === "user" ? 4 : e.kind === "assistant" ? 14 : 24 }, children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("b", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { style: { background: colorOf(t) } }),
        t.name,
        bad ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("em", { className: "matlas-out", "data-out": e.out, children: FAIL[e.out] }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { children: e.preview ?? e.args?.text ?? (e.args?.keys?.length ? `args: ${e.args.keys.join(", ")}` : e.chars != null ? `${e.chars} characters` : "") })
    ] }) }, t.id);
  };
  return /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("aside", { className: "matlas-side", "data-testid": "timeline", ref: sheet, "aria-label": "Trace timeline", children: [
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("header", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "matlas-kicker", children: [
          "Trace \xB7 ",
          session.source,
          session.model ? ` \xB7 ${session.model}` : ""
        ] }),
        /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-title", children: session.title || "Untitled session" })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Button, { variant: "ghost", size: "sm", "data-testid": "timeline-close", "aria-label": "Close", onClick: onClose, children: "Close" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "matlas-pad", children: [
      /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("ul", { className: "matlas-meta", children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { children: [
          "started ",
          fmtTime(session.started),
          " \xB7 ",
          items.length,
          " events",
          session.more ? " (first part)" : ""
        ] }),
        session.parent ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { children: "spawned by another session" }) : null,
        session.children?.length ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("li", { children: [
          "spawned ",
          session.children.length,
          " ",
          session.children.length === 1 ? "session" : "sessions"
        ] }) : null
      ] }),
      card ? /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(import_jsx_runtime4.Fragment, { children: [
        /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("div", { className: "matlas-h", "data-testid": "event-title", children: [
          card.title === `Turn ${items.find((t) => t.id === current)?.row.turn}` ? card.kicker.split(" \xB7 ")[0] : card.kicker,
          " \xB7 ",
          card.title
        ] }),
        card.body ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("pre", { className: "matlas-pre", "data-testid": "card-body", children: card.body }) : card.bodyOff ? /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("p", { className: "matlas-note", "data-testid": "card-notext", children: "Text previews are off. Turn them on in Customize to read it here." }) : null
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("ul", { className: "matlas-list", "data-testid": "timeline-rows", ref: list, children: rows.map((r) => {
        if (!r.group) return row(r.t, r.i, false);
        const g = r.group, isOpen = open.has(g.id), done = upTo == null ? g.n : g.results.filter((i) => i <= upTo).length, has = g.members.some((m) => m.t.id === current);
        const names = g.names.slice(0, 3).join(", ") + (g.names.length > 3 ? ` +${g.names.length - 3}` : ""), head = g.members.find((m) => m.t.row.kind === "result").t.row;
        return [
          /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("li", { "data-at": isOpen ? void 0 : g.members.map((m) => m.i).join(" "), style: { opacity: upTo != null && g.first > upTo ? 0.35 : 1 }, children: /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)(
            "button",
            {
              className: "matlas-item matlas-group",
              "data-testid": "timeline-group",
              "data-out": g.out,
              "data-n": g.n,
              "aria-expanded": isOpen,
              "aria-current": !isOpen && has,
              title: isOpen ? "Fold these back into one row" : "Show each of these results",
              onClick: () => toggle(g.id),
              style: { paddingLeft: 24 },
              children: [
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("b", { children: [
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("u", { "aria-hidden": "true", children: isOpen ? "\u25BE" : "\u25B8" }),
                  names,
                  /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("em", { className: "matlas-out", "data-out": g.out, children: [
                    FAIL[g.out],
                    " \xD7",
                    done === g.n ? g.n : `${done} of ${g.n}`
                  ] })
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsxs)("span", { children: [
                  head.preview ?? `the same result ${g.n} times in a row`,
                  " \xB7 ",
                  isOpen ? "fold" : "show each"
                ] }),
                /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("span", { className: "matlas-wall", "aria-hidden": "true", children: g.results.map((i, k) => /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("i", { "data-on": k < done }, i)) })
              ]
            }
          ) }, `g:${g.id}`),
          ...isOpen ? g.members.map((m) => row(m.t, m.i, true)) : []
        ];
      }) }),
      /* @__PURE__ */ (0, import_jsx_runtime4.jsx)("div", { className: "matlas-acts", children: /* @__PURE__ */ (0, import_jsx_runtime4.jsx)(Button, { size: "sm", "data-testid": "act-open", onClick: () => onOpenSession(session.id), children: "Open session" }) })
    ] })
  ] });
}

// src/ui/Setup.jsx
var import_react6 = __toESM(require_react(), 1);
var import_jsx_runtime5 = __toESM(require_jsx_runtime(), 1);
var seg = (list) => list.map(([id, label3]) => ({ id, label: label3 }));
function Opt({ title, hint, children, col, id }) {
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "matlas-opt" + (col ? " col" : ""), "data-testid": id, children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("b", { children: title }),
      hint ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { children: hint }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "matlas-scroll", children })
  ] });
}
var Toggle = ({ id, title, hint, value, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Opt, { id, title, hint, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Switch, { checked: !!value, onCheckedChange: onChange, "aria-label": title }) });
var Pick = ({ id, title, hint, value, options, onChange }) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Opt, { id, title, hint, col: true, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(SegmentedControl, { options: seg(options), value, onChange, sizing: "content" }) });
var SECTIONS = [
  {
    id: "data",
    title: "What to map",
    blurb: "Each data set is its own map; you switch between them at the top of the page.",
    body: (s, set) => DATASETS.map((d) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Toggle, { id: `set-${d.id}`, title: d.name, hint: d.blurb, value: s.datasets[d.id], onChange: (v) => set({ datasets: { ...s.datasets, [d.id]: v } }) }, d.id))
  },
  {
    id: "arrange",
    title: "How each map is arranged",
    blurb: "The rings file every dot from the centre out. Colour says one more thing about it.",
    body: (s, set) => DATASETS.filter((d) => s.datasets[d.id]).map((d) => {
      const a = s.arrange[d.id], upd = (p) => set({ arrange: { ...s.arrange, [d.id]: { ...a, ...p } } });
      return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { children: d.name }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pick, { id: `rings-${d.id}`, title: "Rings", hint: "centre \u2192 edge", value: a.rings, options: ARRANGE[d.id].rings, onChange: (v) => upd({ rings: v, lens: a.lens === v ? "path" : a.lens }) }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pick, { id: `lens-${d.id}`, title: "Opens sorted and coloured by", hint: "you can change it any time with the Sort pill", value: a.lens === a.rings ? "path" : a.lens, options: lensOptions(d.id, a.rings), onChange: (v) => upd({ lens: v }) })
      ] }, d.id);
    })
  },
  {
    id: "scope",
    title: "How far back, and which sessions",
    blurb: "Applies to sessions, tool calls and traces. Skills and memories always show in full.",
    body: (s, set) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pick, { id: "window", title: "Time window", value: s.window, options: WINDOWS, onChange: (v) => set({ window: v }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Toggle, { id: "inc-subagent", title: "Subagent sessions", hint: "sessions another session spawned", value: s.include.subagent, onChange: (v) => set({ include: { ...s.include, subagent: v } }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Toggle, { id: "inc-cron", title: "Scheduled sessions", hint: "cron and other unattended runs", value: s.include.cron, onChange: (v) => set({ include: { ...s.include, cron: v } }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Toggle, { id: "inc-hidden", title: "Hidden and archived sessions", value: s.include.hidden, onChange: (v) => set({ include: { ...s.include, hidden: v } }) })
    ] })
  },
  {
    id: "privacy",
    title: "Message text",
    blurb: "Off by default. The maps work from counts, names and times alone.",
    body: (s, set) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(
      Toggle,
      {
        id: "previews",
        title: "Show short text previews",
        hint: "the first 240 characters of a message, tool arguments or result, on cards and trace timelines. Read from your local session store, shown only here, never sent anywhere.",
        value: s.previews === true,
        onChange: (v) => set({ previews: v })
      }
    )
  },
  {
    id: "look",
    title: "Motion and look",
    blurb: "",
    body: (s, set) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)(import_jsx_runtime5.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Toggle, { id: "pulse", title: "Live pulse", hint: "a wedge glows when something in it was just used; recent dots send out slow rings", value: s.pulse, onChange: (v) => set({ pulse: v }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pick, { id: "refresh", title: "Refresh", hint: "how often the map reloads while open", value: s.refresh, options: REFRESH, onChange: (v) => set({ refresh: v }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pick, { id: "theme", title: "Map colours", value: s.theme, options: [["app", "Follow app"], ["dark", "Dark"], ["light", "Light"]], onChange: (v) => set({ theme: v }) }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Pick, { id: "density", title: "Density", hint: "compact packs more rows on a smaller ring", value: s.density, options: [["comfortable", "Comfortable"], ["compact", "Compact"]], onChange: (v) => set({ density: v }) })
    ] })
  }
];
function Setup({ settings, first, onDone, onCancel, onReset }) {
  const [draft, setDraft] = (0, import_react6.useState)(settings), [step, setStep] = (0, import_react6.useState)(0);
  const set = (p) => setDraft((d) => normalize({ ...d, ...p }));
  const S = SECTIONS[step], last = step === SECTIONS.length - 1;
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "matlas-setup", "data-testid": "setup", "data-step": S.id, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h1", { children: first ? "Set up Memory Atlas" : "Customize Memory Atlas" }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: first ? "Five short choices about what to map and how. Skip to take the defaults; Customize brings this back." : "Change what is mapped and how it is drawn." }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "matlas-steps", "aria-hidden": "true", children: SECTIONS.map((x, i) => /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("i", { "data-on": i <= step }, x.id)) }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("h2", { children: [
      step + 1,
      ". ",
      S.title
    ] }),
    S.blurb ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: S.blurb }) : null,
    S.body(draft, set),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "matlas-nav", children: [
      first ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { variant: "ghost", size: "sm", "data-testid": "setup-skip", onClick: () => onDone({ ...settings, onboarded: true }), children: "Skip" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { variant: "ghost", size: "sm", "data-testid": "setup-cancel", onClick: onCancel, children: "Cancel" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { variant: "ghost", size: "sm", "data-testid": "setup-reset", onClick: () => {
        setDraft(normalize(null));
        setStep(0);
        onReset?.();
      }, children: "Reset to defaults" }),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "grow" }),
      step > 0 ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { variant: "outline", size: "sm", "data-testid": "setup-back", onClick: () => setStep(step - 1), children: "Back" }) : null,
      last ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { size: "sm", "data-testid": "setup-done", onClick: () => onDone({ ...draft, onboarded: true }), children: "Show the map" }) : /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { size: "sm", "data-testid": "setup-next", onClick: () => setStep(step + 1), children: "Next" })
    ] })
  ] }) });
}
function SettingsForm({ settings, onChange, onReset, onOpen }) {
  const set = (p) => onChange(normalize({ ...settings, ...p }));
  return /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "matlas", style: { height: "auto", overflow: "visible" }, "data-testid": "settings-form", children: [
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("style", { children: CSS2 }),
    /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("div", { className: "matlas-setup", style: { padding: 0, overflow: "visible" }, children: /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
      SECTIONS.map((S) => /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("h2", { children: S.title }),
        S.blurb ? /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("p", { children: S.blurb }) : null,
        S.body(settings, set)
      ] }, S.id)),
      /* @__PURE__ */ (0, import_jsx_runtime5.jsxs)("div", { className: "matlas-nav", children: [
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { variant: "outline", size: "sm", "data-testid": "settings-reset", onClick: onReset, children: "Reset and run setup again" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)("span", { className: "grow" }),
        /* @__PURE__ */ (0, import_jsx_runtime5.jsx)(Button, { size: "sm", "data-testid": "settings-open", onClick: onOpen, children: "Open Memory Atlas" })
      ] })
    ] }) })
  ] });
}

// src/ui/Page.jsx
var import_jsx_runtime6 = __toESM(require_jsx_runtime(), 1);
var REPLAY = { skills: "Watch it learn", sessions: "Replay", tools: "Replay", traces: "Replay" };
var plural = (n, one, many) => `${fmtN(n)} ${n === 1 ? one : many}`;
var BROUGHT = {
  status: (d) => d?.hasStore ? plural(d.sessions ?? 0, "session", "sessions") + " stored" : "no session store",
  skills: (d) => plural(d?.nodes?.length ?? 0, "skill or memory", "skills and memories"),
  sessions: (d) => plural(d?.sessions?.length ?? 0, "session", "sessions"),
  tools: (d) => plural(d?.tools?.length ?? 0, "tool", "tools"),
  traces: (d) => plural(d?.events ?? 0, "event", "events"),
  links: (d) => plural(d?.edges?.length ?? 0, "recorded connection", "recorded connections")
};
function Page() {
  const { settings, setup } = useStore();
  const theme = useTheme?.() ?? {};
  const mode2 = modeOf(settings, theme.resolvedMode);
  const shown = shownDatasets(settings);
  const [want, setWant] = (0, import_react7.useState)(() => recall("dataset", "skills"));
  const id = shown.some((d) => d.id === want) ? want : shown[0].id;
  const [traceOf, setTraceOf] = (0, import_react7.useState)(null);
  const [lensWant, setLensWant] = (0, import_react7.useState)({});
  const [groups, setGroups] = (0, import_react7.useState)(() => /* @__PURE__ */ new Set());
  const [pins, setPins] = (0, import_react7.useState)(() => /* @__PURE__ */ new Set());
  const [sinceOn, setSinceOn] = (0, import_react7.useState)(false);
  const [picked, setPicked] = (0, import_react7.useState)(null);
  const [peek, setPeek] = (0, import_react7.useState)(null);
  const [replay, setReplay] = (0, import_react7.useState)(null);
  const [live, setLive] = (0, import_react7.useState)(null);
  const [same, setSame] = (0, import_react7.useState)(null);
  const [anchor, setAnchor] = (0, import_react7.useState)(null);
  const api = (0, import_react7.useRef)(null), root = (0, import_react7.useRef)(null), sheet = (0, import_react7.useRef)(null), seen = (0, import_react7.useRef)({}), sig = (0, import_react7.useRef)({});
  const path = pathFor(id, settings, id === "traces" && traceOf ? { session: traceOf } : {});
  const on = !setup && settings.onboarded;
  const { data, error, got, total: bytes } = useData(on ? path : null, refreshMs(settings));
  const [again, setAgain] = (0, import_react7.useState)(0);
  const stages = (0, import_react7.useMemo)(() => [
    { id: "status", label: "Connect", path: "/status", count: BROUGHT.status },
    ...shown.map((d) => ({ id: d.id, label: d.name, path: pathFor(d.id, settings), count: BROUGHT[d.id] })),
    ...shown.some((d) => d.id === "sessions" || d.id === "skills") ? [{ id: "links", label: "Connections", path: pathFor("links", settings), count: BROUGHT.links }] : []
  ], [settings]);
  const boot = useStages(stages, on, id, again);
  const [held, setHeld] = (0, import_react7.useState)(false);
  (0, import_react7.useEffect)(() => {
    if (boot.busy) {
      setHeld(true);
      return;
    }
    const t = setTimeout(() => setHeld(false), 1400);
    return () => clearTimeout(t);
  }, [boot.busy]);
  const loading = on && (boot.busy || held);
  const retry = () => {
    load(path, { force: true }).catch(() => {
    });
    setAgain((n) => n + 1);
  };
  const rings = settings.arrange[id].rings;
  const linksReady = boot.rows.some((r) => r.id === "links" && r.state === "done");
  const linksPath = on && linksReady && (id === "sessions" || id === "skills") ? pathFor("links", settings) : null;
  const linksData = useData(linksPath).data;
  const built = (0, import_react7.useMemo)(() => data ? buildView(id, data, settings, { links: id === "sessions" || id === "skills" ? linksData : null }) : null, [data, id, rings, linksData]);
  const lensId = built ? lensIdFor(built, settings, id, lensWant[id]) : "path";
  const org = (0, import_react7.useMemo)(() => built ? orgFor(built, lensId) : null, [built, lensId]);
  const layout2 = (0, import_react7.useMemo)(() => layoutOf(settings), [settings.density]);
  const reset = (0, import_react7.useCallback)(() => {
    setGroups(/* @__PURE__ */ new Set());
    setPins(/* @__PURE__ */ new Set());
    setSinceOn(false);
    setPicked(null);
    setReplay(null);
    setPeek(null);
    setSame(null);
    setAnchor(null);
  }, []);
  const pickDataset = (next, session = null) => {
    setWant(next);
    remember("dataset", next);
    setTraceOf(session);
    reset();
  };
  const pickSort = (l) => {
    setLensWant((w) => ({ ...w, [id]: l }));
    setGroups(/* @__PURE__ */ new Set());
  };
  const since = (0, import_react7.useMemo)(() => {
    if (!built) return [];
    if (!(id in seen.current)) {
      seen.current[id] = recall(`seen:${id}`, 0);
      remember(`seen:${id}`, Math.floor(Date.now() / 1e3));
    }
    return sinceOf(built, seen.current[id]);
  }, [built, id]);
  (0, import_react7.useEffect)(() => {
    if (!built) return;
    const key = path + "|" + rings, was = sig.current[key];
    sig.current[key] = signature(built);
    const moved = settings.pulse ? changed(was, built) : [];
    if (!moved.length) return;
    setLive({ name: moved[0].name, n: moved.length });
    api.current?.setGlow(org?.of(moved[0]) ?? null);
    const t = setTimeout(() => {
      api.current?.setGlow(null);
      setLive(null);
    }, 6e3);
    return () => clearTimeout(t);
  }, [built]);
  const line = (0, import_react7.useMemo)(() => !built ? [] : id === "traces" && picked && built.byId.get(picked) ? built.bySession.get(built.byId.get(picked).sid) ?? [] : replayOrder(built), [built, id, replay ? null : picked]);
  (0, import_react7.useEffect)(() => {
    if (!replay?.playing) return;
    const stepBy = Math.max(1, Math.ceil(line.length / 140)), ms = line.length < 80 ? 320 : 70;
    const t = setInterval(() => setReplay((r) => !r ? r : r.pos >= line.length ? { ...r, playing: false } : { ...r, pos: Math.min(line.length, r.pos + stepBy) }), ms);
    return () => clearInterval(t);
  }, [replay?.playing, line]);
  const item = built && picked ? built.byId.get(picked) ?? null : null;
  const route2 = (0, import_react7.useMemo)(() => built?.explain && anchor && item && anchor !== item.id && built.byId.has(anchor) ? { from: built.byId.get(anchor).name, ...built.explain(anchor, item.id) } : null, [built, anchor, item]);
  const reading = id === "traces" && item ? item.sid : null;
  const lit = (0, import_react7.useMemo)(() => built && org ? litFor(built, org, {
    groups,
    pins,
    since: sinceOn ? since : null,
    replay: replay ? line.slice(0, replay.pos).map((t) => t.id) : null,
    only: reading ? (built.bySession.get(reading) ?? []).map((t) => t.id) : id === "sessions" ? same : null
  }) : null, [built, org, groups, pins, sinceOn, since, replay, line, reading, same, id]);
  const chips = (0, import_react7.useMemo)(() => built && org ? legend(built, org) : [], [built, org]);
  const names = (0, import_react7.useMemo)(() => new Map((built?.items ?? []).map((t) => [t.id, t.name])), [built]);
  const kindOrg = (0, import_react7.useMemo)(() => built && id === "traces" ? orgFor(built, rings === "kind" ? "path" : "kind") : null, [built, id, rings]);
  (0, import_react7.useEffect)(() => {
    const A = api.current;
    if (!A || !built) return;
    A.setLinks(item ? item.id : null, item ? built.related(item.id).filter((x) => built.byId.has(x)).map((x) => ({ id: x, w: 1 })) : []);
    if (item && !A.inView(item.id, 40)) A.focus(item.id, 500);
  }, [item, built]);
  (0, import_react7.useEffect)(() => {
    if (root.current) {
      root.current.__atlas = api;
      root.current.__traces = (ids, sort) => {
        if (sort) setLensWant((w) => ({ ...w, traces: sort }));
        pickDataset("traces", [].concat(ids).join(","));
      };
    }
  });
  const onTap = (0, import_react7.useCallback)((n) => {
    if (n?.level === 4) setPicked(n.id);
    else if (n?.level === 1 && n.top != null) setGroups((g) => {
      const s = new Set(g);
      s.has(n.top) ? s.delete(n.top) : s.add(n.top);
      return s;
    });
    else if (!n) setPicked(null);
  }, []);
  const onHold = (0, import_react7.useCallback)((phase, n, x, y) => {
    if ((phase === "fire" || phase === "move") && n?.level === 4) setPeek({ id: n.id, x, y });
    else if (phase === "end") {
      setPeek(null);
      if (n?.level === 4) setPicked(n.id);
    } else if (phase === "cancel" || !n) setPeek(null);
  }, []);
  const toggle = (set, v) => set((g) => {
    const s = new Set(g);
    s.has(v) ? s.delete(v) : s.add(v);
    return s;
  });
  const openSession = (sid) => {
    try {
      const p = host?.openSession?.(String(sid));
      p?.catch?.(() => {
      });
    } catch {
    }
  };
  const showTrace = (sid) => pickDataset("traces", String(sid));
  const peekItem = peek && built ? built.byId.get(peek.id) : null;
  const total = built?.items.length ?? 0, litN = lit ? lit.length : total;
  const at = replay && line.length ? line[Math.max(0, Math.min(line.length, replay.pos) - 1)] : null;
  let body;
  if (setup || !settings.onboarded) {
    body = /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
      Setup,
      {
        settings,
        first: !settings.onboarded,
        onCancel: closeSetup,
        onReset: resetSettings,
        onDone: (s) => {
          saveSettings(s);
          closeSetup();
          reset();
          setLensWant({});
        }
      }
    );
  } else {
    const session = id === "traces" && item ? built.sessions.find((s) => s.id === item.sid) : null;
    body = /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(import_jsx_runtime6.Fragment, { children: [
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "matlas-bar", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "matlas-scroll", "data-testid": "datasets", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(SegmentedControl, { sizing: "content", value: id, onChange: (v) => pickDataset(v), options: shown.map((d) => ({ id: d.id, label: d.name })) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "matlas-count", "data-testid": "count", children: built ? litN === total ? built.adapter.count?.(built.items) ?? `${total} ${built.adapter.noun[total === 1 ? 0 : 1]}` : `${litN} of ${total}` : "" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "grow" }),
        built && total ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Button, { variant: replay ? "secondary" : "outline", size: "sm", "data-testid": "replay", onClick: () => setReplay(replay ? null : { pos: 0, playing: true }), children: replay ? "Stop" : REPLAY[id] }) : null,
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Button, { variant: "outline", size: "sm", "data-testid": "customize", onClick: openSetup, children: "Customize" })
      ] }),
      built ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "matlas-row", "data-testid": "sortrow", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "matlas-lab", children: "Sort" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { "data-testid": "sort", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(SegmentedControl, { sizing: "content", value: lensId, onChange: pickSort, options: sorts(built).map((s) => ({ id: s.id, label: s.name })) }) }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "matlas-lab", "data-testid": "sort-legend", children: org?.lens?.legend ?? "" }),
        id === "traces" && traceOf ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "matlas-chip", "data-testid": "trace-all", onClick: () => pickDataset("traces"), children: "\u2190 Newest sessions" }) : null
      ] }) : null,
      built ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "matlas-row", "data-testid": "legend", children: [
        chips.map((G) => /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { className: "matlas-chip", "aria-pressed": groups.has(G.id), "data-group": G.id, title: G.ask, onClick: () => toggle(setGroups, G.id), children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("i", { style: { background: mode2 === "dark" ? G.night : G.color } }),
          G.name,
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("small", { children: G.n })
        ] }, G.id)),
        (built.pins ?? []).length || since.length ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "matlas-sep" }) : null,
        (built.pins ?? []).map((p) => /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "matlas-chip", "aria-pressed": pins.has(p.id), "data-pin": p.id, onClick: () => toggle(setPins, p.id), children: p.label }, p.id)),
        since.length ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { className: "matlas-chip", "aria-pressed": sinceOn, "data-testid": "since", onClick: () => setSinceOn(!sinceOn), children: [
          since.length,
          " new since you last looked"
        ] }) : null,
        same && id === "sessions" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("button", { className: "matlas-chip", "aria-pressed": "true", "data-testid": "same", title: "Sessions with the same title", onClick: () => setSame(null), children: [
          same.length,
          " runs of one task"
        ] }) : null,
        groups.size || pins.size || sinceOn || same && id === "sessions" ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("button", { className: "matlas-chip", "data-testid": "clear", onClick: () => {
          setGroups(/* @__PURE__ */ new Set());
          setPins(/* @__PURE__ */ new Set());
          setSinceOn(false);
          setSame(null);
        }, children: "Clear" }) : null
      ] }) : null,
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "matlas-body", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(AtlasMap, { built, org, mode: mode2, layout: layout2, pulse: settings.pulse, lit, keep: reading && org ? org.byId[org.of(item)]?.name ?? null : null, apiRef: api, onTap, onHold, sheet }),
        !built ? error ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "matlas-over", "data-testid": "error", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { textAlign: "center", maxWidth: 420, padding: 16 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "matlas-title", children: "The map's data could not be read" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("p", { className: "matlas-note", children: [
            "Memory Atlas reads through its own local backend. Enable it with ",
            /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("code", { children: "hermes plugins enable memory-atlas" }),
            ", then restart Hermes."
          ] }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "matlas-note", "data-testid": "error-text", children: error }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "matlas-acts", style: { justifyContent: "center" }, children: /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Button, { size: "sm", variant: "outline", "data-testid": "retry", onClick: retry, children: "Try again" }) })
        ] }) }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "matlas-over", "data-testid": "loading", children: loading ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(LoadPanel, { boot, onRetry: retry }) : /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Reading, { got, total: bytes }) }) : !total ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "matlas-over", "data-testid": "empty", children: /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { style: { textAlign: "center", maxWidth: 420, padding: 16 }, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("div", { className: "matlas-title", children: "Nothing here yet" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("p", { className: "matlas-note", children: id === "skills" ? "This profile has no skills or memories yet." : "No sessions in this time window. Widen it in Customize." })
        ] }) }) : null,
        built && loading ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(LoadStrip, { boot }) : null,
        replay ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "matlas-play", "data-testid": "player", style: item || session ? { right: "auto", width: "min(60%, 520px)" } : null, children: [
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Button, { variant: "ghost", size: "sm", "data-testid": "play", onClick: () => setReplay((r) => ({ pos: r.pos >= line.length ? 0 : r.pos, playing: !r.playing })), children: replay.playing ? "Pause" : "Play" }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("input", { type: "range", min: 0, max: line.length, value: replay.pos, "aria-label": "Replay position", onChange: (e) => setReplay({ pos: Number(e.target.value), playing: false }) }),
          /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { "data-testid": "play-at", children: [
            replay.pos,
            "/",
            line.length,
            at ? ` \xB7 ${id === "traces" ? at.name : fmtDate(at.born)}` : ""
          ] })
        ] }) : null,
        session ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(
          Timeline,
          {
            session,
            items: built.bySession.get(session.id) ?? [],
            current: item.id,
            upTo: replay ? replay.pos - 1 : null,
            onPick: setPicked,
            onClose: () => setPicked(null),
            onOpenSession: openSession,
            sheet,
            colorOf: (t) => {
              const G = kindOrg?.byId[kindOrg.of(t)];
              return G ? mode2 === "dark" ? G.night : G.color : "var(--ui-text-quaternary)";
            },
            card: built.card(item)
          }
        ) : item ? /* @__PURE__ */ (0, import_jsx_runtime6.jsx)(Card, { card: built.card(item), item, datasetId: id, names, sheet, onClose: () => setPicked(null), onPick: setPicked, onOpenSession: openSession, onTrace: showTrace, onSame: setSame, route: route2, anchor, onAnchor: setAnchor }) : null
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "matlas-foot", "data-testid": "foot", children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { className: "grow", children: live ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { className: "matlas-live", "data-testid": "live", children: [
          "\u25CF ",
          live.name,
          live.n > 1 ? ` and ${live.n - 1} more` : "",
          " just changed"
        ] }) : built ? [
          id === "skills" ? null : DATASETS.find((d) => d.id === id) && (settings.window === "all" ? "all time" : `last ${settings.window} days`),
          id === "tools" && built.scanned ? `${built.scanned} sessions read` : null,
          built.truncated ? "newest part shown" : null,
          id !== "skills" && id !== "sessions" ? settings.previews === true ? "text previews on" : settings.previews === "results" && id === "traces" ? "tool result previews only" : settings.previews === "failures" && id === "traces" ? "failed tool results shown, other text off" : "text previews off" : null,
          "hold a dot to read it"
        ].filter(Boolean).join(" \xB7 ") : "" }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("span", { children: built && data ? `read ${fmtTime(Date.now() / 1e3)}` : "" })
      ] }),
      peekItem ? /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("div", { className: "matlas-peek", "data-testid": "peek", style: { left: peek.x, top: peek.y }, children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("b", { children: peekItem.name }),
        /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)("span", { children: [
          built.card(peekItem).kicker,
          " \xB7 ",
          peekItem.sub
        ] })
      ] }) : null
    ] });
  }
  return /* @__PURE__ */ (0, import_jsx_runtime6.jsxs)(
    "div",
    {
      className: "matlas",
      ref: root,
      "data-testid": "memory-atlas",
      "data-dataset": id,
      "data-lens": lensId,
      "data-rings": rings,
      "data-mode": mode2,
      "data-density": settings.density,
      "data-count": total,
      "data-lit": litN,
      "data-groups": chips.length,
      "data-path": path,
      "data-pulse": settings.pulse ? "on" : "off",
      "data-ready": built ? "1" : "0",
      "data-loaded": `${boot.done}/${boot.total}`,
      children: [
        /* @__PURE__ */ (0, import_jsx_runtime6.jsx)("style", { children: CSS2 }),
        body
      ]
    }
  );
}

// src/plugin.jsx
var import_jsx_runtime7 = __toESM(require_jsx_runtime(), 1);
var ROUTE = "/memory-atlas";
var go = () => host?.navigate?.(ROUTE);
function SettingsPage() {
  const { settings } = useStore();
  return /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SettingsForm, { settings, onChange: saveSettings, onReset: () => {
    resetSettings();
    openSetup();
    go();
  }, onOpen: go });
}
var plugin_default = {
  id: "memory-atlas",
  name: "Memory Atlas",
  version: "0.2.0",
  register(ctx3) {
    init(ctx3);
    loadFonts();
    ctx3.onDispose?.(unloadFonts);
    for (const c of [
      { id: "page", area: ROUTES_AREA, data: { path: ROUTE }, render: () => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(Page, {}) },
      { id: "nav", area: SIDEBAR_NAV_AREA, data: { path: ROUTE, label: "Memory Atlas", codicon: "compass" } },
      { id: "open", area: PALETTE_AREA, data: { id: "memory-atlas.open", label: "Open Memory Atlas", keywords: ["memory", "atlas", "skills", "sessions", "tools", "traces", "map"], run: go } },
      { id: "customize", area: PALETTE_AREA, data: { id: "memory-atlas.customize", label: "Memory Atlas: Customize", keywords: ["memory", "atlas", "setup", "onboarding", "settings"], run: () => {
        openSetup();
        go();
      } } }
    ]) ctx3.register(c);
    const page = { id: "settings", title: "Memory Atlas", icon: "compass", render: () => /* @__PURE__ */ (0, import_jsx_runtime7.jsx)(SettingsPage, {}) };
    if (ctx3.registerSettingsPage) ctx3.registerSettingsPage(page);
    else if (typeof SETTINGS_PLUGINS_AREA === "string") ctx3.register({ area: SETTINGS_PLUGINS_AREA, id: page.id, title: page.title, render: page.render, data: { icon: page.icon } });
  }
};

// preview/static-shim.js
var index = null;
var base = new URL("data/", document.baseURI).href;
var norm = (v) => String(v ?? "").split(",").map((x) => x.trim()).filter(Boolean).sort().join(",");
var prev = (v) => {
  const p = String(v ?? "0").trim().toLowerCase();
  return p === "1" || p === "true" || p === "all" ? "1" : p === "results" || p === "failures" ? p : "0";
};
function keyFor(path, previews = null) {
  const u = new URL(path, "http://x"), q = u.searchParams, r = u.pathname.replace(/^\/+/, "");
  const days = q.get("days") ?? "30", inc = norm(q.get("include")), p = previews ?? prev(q.get("previews"));
  if (r === "status" || r === "graph") return r;
  if (r === "node") return `node?id=${q.get("id") ?? ""}`;
  if (r === "sessions") return `sessions?days=${days}&include=${inc}&limit=${q.get("limit") ?? "1000"}`;
  if (r === "links") return `links?days=${days}&include=${inc}`;
  if (r === "tools") return `tools?days=${days}&include=${inc}&previews=${p === "1" ? "1" : "0"}`;
  if (r === "traces") {
    if (q.get("session")) return `traces?session=${q.get("session")}&previews=${p === "1" ? "1" : "0"}&per=${q.get("per") ?? "400"}`;
    return `traces?days=${days}&include=${inc}&previews=${p === "1" ? "1" : "0"}`;
  }
  return r;
}
async function readJson(r, onProgress, size = 0) {
  if (!r.ok) throw new Error(`${r.status} ${r.statusText}`);
  if (!onProgress || !r.body?.getReader) return r.json();
  const total = size || Number(r.headers.get("x-body-bytes")) || (r.headers.get("content-encoding") ? 0 : Number(r.headers.get("content-length")) || 0);
  const reader = r.body.getReader(), dec = new TextDecoder();
  let got = 0, text = "";
  onProgress(0, total);
  for (; ; ) {
    const { done, value } = await reader.read();
    if (done) break;
    got += value.byteLength;
    text += dec.decode(value, { stream: true });
    onProgress(got, total);
  }
  return JSON.parse(text + dec.decode());
}
var indexing = null;
async function staticRest(path, onProgress) {
  if (!index) index = await (indexing ??= fetch(base + "index.json").then((r) => {
    if (!r.ok) throw new Error(`${r.status} index`);
    return r.json();
  }).finally(() => {
    indexing = null;
  }));
  const file = index[keyFor(path)] ?? index[keyFor(path, "0")];
  if (!file) throw new Error("404 Not Found");
  return readJson(await fetch(base + file), onProgress, index["#bytes"]?.[file] ?? 0);
}

// preview/main.jsx
var import_jsx_runtime8 = __toESM(require_jsx_runtime(), 1);
var SLOW = Math.min(5e3, Math.max(0, Number(new URLSearchParams(location.search).get("slow")) || 0));
var STATIC = true;
var DEMO_SETTINGS = { version: 1, onboarded: true, window: "all", refresh: "0" };
var reg = { routes: [], nav: [], palette: [], settings: [] };
var KEY = "memory-atlas:";
var ctx2 = {
  storage: {
    get: (k, d) => {
      try {
        const v = localStorage.getItem(KEY + k);
        return v == null ? STATIC && k === "settings" ? DEMO_SETTINGS : d : JSON.parse(v);
      } catch {
        return d;
      }
    },
    set: (k, v) => localStorage.setItem(KEY + k, JSON.stringify(v)),
    remove: (k) => localStorage.removeItem(KEY + k)
  },
  rest: (path) => ctx2.restStream(path, null),
  // the same request, read in pieces: onProgress(bytes so far, total or 0). ?slow=<ms> delays each request, to see the loading bar.
  restStream: async (path, onProgress) => {
    if (SLOW) await new Promise((f) => setTimeout(f, SLOW));
    return STATIC ? staticRest(path, onProgress) : readJson(await fetch("/api/plugins/memory-atlas" + path), onProgress);
  },
  register: (c) => {
    (c.area === "routes" ? reg.routes : c.area === "sidebar.nav" ? reg.nav : c.area === "palette" ? reg.palette : reg.settings).push(c);
  },
  registerMany: (list) => list.forEach(ctx2.register),
  registerSettingsPage: (p) => reg.settings.push(p),
  onDispose: () => {
  }
};
plugin_default.register(ctx2);
function App() {
  const [hash, setHash] = (0, import_react8.useState)(location.hash);
  (0, import_react8.useEffect)(() => {
    const f = () => setHash(location.hash);
    addEventListener("hashchange", f);
    return () => removeEventListener("hashchange", f);
  }, []);
  const settings = hash.startsWith("#/settings");
  return /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("div", { className: "app", children: [
    /* @__PURE__ */ (0, import_jsx_runtime8.jsxs)("nav", { className: "app-nav", children: [
      reg.nav.map((n) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { "data-testid": "nav", onClick: () => host.navigate(n.data.path), children: n.data.label }, n.id)),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { "data-testid": "nav-settings", onClick: () => host.navigate("/settings"), children: "Settings" }),
      reg.palette.map((c) => /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { "data-testid": `cmd-${c.id}`, onClick: c.data.run, children: c.data.label }, c.id)),
      /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("button", { "data-testid": "theme", onClick: () => setMode(document.documentElement.dataset.theme === "dark" ? "light" : "dark"), children: "Theme" })
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("main", { className: "app-main", children: settings ? /* @__PURE__ */ (0, import_jsx_runtime8.jsx)("div", { className: "app-settings", children: reg.settings[0]?.render() }) : reg.routes[0]?.render() })
  ] });
}
if (!location.hash) location.hash = "#/memory-atlas";
(0, import_client.createRoot)(document.getElementById("root")).render(/* @__PURE__ */ (0, import_jsx_runtime8.jsx)(App, {}));
