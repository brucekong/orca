#import <AppKit/AppKit.h>
#include <node_api.h>
#include <stdbool.h>
#include <stdlib.h>

typedef struct {
  const char *phase;
  const char *momentumPhase;
  double deltaX;
  double deltaY;
  bool precise;
} TrackpadPhasePayload;

static napi_threadsafe_function phaseCallback = NULL;
static id monitor = nil;
static bool cleanupHookRegistered = false;
static NSEventPhase lastEmittedPhase = NSEventPhaseNone;
static NSEventPhase lastEmittedMomentumPhase = NSEventPhaseNone;

static const char *phaseToString(NSEventPhase phase) {
  switch (phase) {
    case NSEventPhaseBegan:
      return "began";
    case NSEventPhaseStationary:
      return "stationary";
    case NSEventPhaseChanged:
      return "changed";
    case NSEventPhaseEnded:
      return "ended";
    case NSEventPhaseCancelled:
      return "cancelled";
    case NSEventPhaseMayBegin:
      return "mayBegin";
    case NSEventPhaseNone:
    default:
      return "none";
  }
}

static bool isTransitionPhase(NSEventPhase phase) {
  return phase == NSEventPhaseMayBegin || phase == NSEventPhaseBegan ||
         phase == NSEventPhaseEnded || phase == NSEventPhaseCancelled;
}

static void callJs(napi_env env, napi_value jsCallback, void *context, void *data) {
  (void)context;
  if (data == NULL) {
    return;
  }
  TrackpadPhasePayload *payload = (TrackpadPhasePayload *)data;
  if (env != NULL && jsCallback != NULL) {
    napi_value undefined;
    napi_value obj;
    napi_value phaseVal;
    napi_value momentumVal;
    napi_value deltaXVal;
    napi_value deltaYVal;
    napi_value preciseVal;

    napi_get_undefined(env, &undefined);
    if (napi_create_object(env, &obj) == napi_ok) {
      napi_create_string_utf8(env, payload->phase, NAPI_AUTO_LENGTH, &phaseVal);
      napi_create_string_utf8(env, payload->momentumPhase, NAPI_AUTO_LENGTH, &momentumVal);
      napi_create_double(env, payload->deltaX, &deltaXVal);
      napi_create_double(env, payload->deltaY, &deltaYVal);
      napi_get_boolean(env, payload->precise, &preciseVal);

      napi_set_named_property(env, obj, "phase", phaseVal);
      napi_set_named_property(env, obj, "momentumPhase", momentumVal);
      napi_set_named_property(env, obj, "deltaX", deltaXVal);
      napi_set_named_property(env, obj, "deltaY", deltaYVal);
      napi_set_named_property(env, obj, "precise", preciseVal);

      napi_call_function(env, undefined, jsCallback, 1, &obj, NULL);
    }
  }
  free(payload);
}

static void cleanup(void *arg) {
  (void)arg;
  if (monitor != nil) {
    [NSEvent removeMonitor:monitor];
    monitor = nil;
  }
  if (phaseCallback != NULL) {
    napi_release_threadsafe_function(phaseCallback, napi_tsfn_abort);
    phaseCallback = NULL;
  }
  lastEmittedPhase = NSEventPhaseNone;
  lastEmittedMomentumPhase = NSEventPhaseNone;
  cleanupHookRegistered = false;
}

static napi_value stop(napi_env env, napi_callback_info info) {
  (void)info;
  if (cleanupHookRegistered) {
    napi_remove_env_cleanup_hook(env, cleanup, NULL);
  }
  cleanup(NULL);
  napi_value result;
  napi_get_boolean(env, true, &result);
  return result;
}

static napi_value start(napi_env env, napi_callback_info info) {
  size_t argc = 1;
  napi_value argv[1];
  napi_value result;
  napi_get_cb_info(env, info, &argc, argv, NULL, NULL);
  napi_valuetype argType = napi_undefined;
  if (monitor == nil && argc == 1 && NSThread.isMainThread &&
      napi_typeof(env, argv[0], &argType) == napi_ok && argType == napi_function) {
    napi_value name;
    napi_create_string_utf8(env, "trackpadScrollPhase", NAPI_AUTO_LENGTH, &name);
    if (napi_create_threadsafe_function(env, argv[0], NULL, name, 0, 1, NULL, NULL, NULL, callJs,
                                        &phaseCallback) == napi_ok) {
      napi_unref_threadsafe_function(env, phaseCallback);
      lastEmittedPhase = NSEventPhaseNone;
      lastEmittedMomentumPhase = NSEventPhaseNone;
      monitor = [NSEvent
          addLocalMonitorForEventsMatchingMask:NSEventMaskScrollWheel
                                       handler:^NSEvent *(NSEvent *event) {
                                         if (phaseCallback != NULL) {
                                           NSEventPhase phase = event.phase;
                                           NSEventPhase momentum = event.momentumPhase;
                                           bool phaseChanged =
                                               phase != lastEmittedPhase && isTransitionPhase(phase);
                                           bool momentumChanged =
                                               momentum != lastEmittedMomentumPhase &&
                                               (momentum == NSEventPhaseBegan ||
                                                momentum == NSEventPhaseEnded ||
                                                momentum == NSEventPhaseCancelled);
                                           if (phaseChanged || momentumChanged) {
                                             lastEmittedPhase = phase;
                                             lastEmittedMomentumPhase = momentum;
                                             TrackpadPhasePayload *payload =
                                                 (TrackpadPhasePayload *)malloc(
                                                     sizeof(TrackpadPhasePayload));
                                             if (payload != NULL) {
                                               payload->phase = phaseToString(phase);
                                               payload->momentumPhase = phaseToString(momentum);
                                               payload->deltaX = event.scrollingDeltaX;
                                               payload->deltaY = event.scrollingDeltaY;
                                               payload->precise = event.hasPreciseScrollingDeltas;
                                               if (napi_call_threadsafe_function(
                                                       phaseCallback, payload,
                                                       napi_tsfn_nonblocking) != napi_ok) {
                                                 free(payload);
                                               }
                                             }
                                           }
                                         }
                                         return event;
                                       }];
      if (monitor != nil) {
        if (!cleanupHookRegistered) {
          napi_add_env_cleanup_hook(env, cleanup, NULL);
          cleanupHookRegistered = true;
        }
      } else {
        napi_release_threadsafe_function(phaseCallback, napi_tsfn_abort);
        phaseCallback = NULL;
      }
    }
  }
  napi_get_boolean(env, monitor != nil, &result);
  return result;
}

static napi_value initialize(napi_env env, napi_value exports) {
  napi_value startFn;
  napi_value stopFn;
  napi_create_function(env, "start", NAPI_AUTO_LENGTH, start, NULL, &startFn);
  napi_create_function(env, "stop", NAPI_AUTO_LENGTH, stop, NULL, &stopFn);
  napi_set_named_property(env, exports, "start", startFn);
  napi_set_named_property(env, exports, "stop", stopFn);
  return exports;
}

NAPI_MODULE(NODE_GYP_MODULE_NAME, initialize)
