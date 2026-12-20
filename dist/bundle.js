(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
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

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    bgmStarted = false;
    constructor() {
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_study.mp3"],
        loop: true,
        volume: 0.24,
        preload: true
      });
      const sfxMap = {
        place_o: { path: "assets/audio/sfx_place_o.wav", volume: 0.55 },
        place_x: { path: "assets/audio/sfx_place_x.wav", volume: 0.52 },
        advice: { path: "assets/audio/sfx_advice.wav", volume: 0.45 },
        undo: { path: "assets/audio/sfx_undo.wav", volume: 0.48 },
        redo: { path: "assets/audio/sfx_redo.wav", volume: 0.48 },
        draw: { path: "assets/audio/sfx_draw.wav", volume: 0.58 },
        lose: { path: "assets/audio/sfx_lose.wav", volume: 0.52 },
        win: { path: "assets/audio/sfx_win.wav", volume: 0.58 },
        click: { path: "assets/audio/sfx_click.wav", volume: 0.4 }
      };
      Object.keys(sfxMap).forEach((key) => {
        const cfg = sfxMap[key];
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.path],
          volume: cfg.volume,
          preload: true
        });
      });
    }
    unlockAndStartBgm() {
      if (!this.unlocked) {
        this.unlocked = true;
        try {
          if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
            void import_howler.Howler.ctx.resume();
          }
        } catch {
        }
      }
      if (!this.bgmStarted && this.bgm && !this.muted) {
        this.bgmStarted = true;
        try {
          this.bgm.play();
        } catch {
          this.bgmStarted = false;
        }
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && !this.bgmStarted && this.bgm) {
        this.bgmStarted = true;
        try {
          this.bgm.play();
        } catch {
          this.bgmStarted = false;
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    play(name) {
      if (this.muted || !this.unlocked) return;
      const sound = this.sfx[name];
      if (sound) {
        try {
          sound.play();
        } catch {
        }
      }
    }
  };

  // src/minimax.ts
  var WIN_LINES = [
    [0, 1, 2],
    [3, 4, 5],
    [6, 7, 8],
    [0, 3, 6],
    [1, 4, 7],
    [2, 5, 8],
    [0, 4, 8],
    [2, 4, 6]
  ];
  var CORNERS = [0, 2, 6, 8];
  var EDGES = [1, 3, 5, 7];
  var CENTER = 4;
  var CELL_LABELS = ["A1", "B1", "C1", "A2", "B2", "C2", "A3", "B3", "C3"];
  function createEmptyBoard() {
    return [null, null, null, null, null, null, null, null, null];
  }
  function cloneBoard(board) {
    return [...board];
  }
  function opponentOf(mark) {
    return mark === "O" ? "X" : "O";
  }
  function markSymbol(mark) {
    return mark === "O" ? "\u25CF" : "\xD7";
  }
  function getWinningLine(board) {
    for (const line of WIN_LINES) {
      const [a, b, c] = line;
      const v = board[a];
      if (v !== null && v === board[b] && v === board[c]) {
        return { winner: v, line };
      }
    }
    return null;
  }
  function getGameStatus(board) {
    const win = getWinningLine(board);
    if (win) {
      return win.winner === "O" ? "win_O" : "win_X";
    }
    if (board.every((c) => c !== null)) {
      return "draw";
    }
    return "playing";
  }
  function countMoves(board) {
    let n = 0;
    for (let i = 0; i < 9; i++) {
      if (board[i] !== null) n++;
    }
    return n;
  }
  function getEmptyCells(board) {
    const res = [];
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) res.push(i);
    }
    return res;
  }
  var minimaxCache = /* @__PURE__ */ new Map();
  function boardKey(board, turn) {
    let s = turn;
    for (let i = 0; i < 9; i++) {
      s += board[i] ?? ".";
    }
    return s;
  }
  function minimaxScore(board, turn, depth = 0) {
    const win = getWinningLine(board);
    if (win) {
      return win.winner === turn ? 10 - depth : depth - 10;
    }
    if (board.every((c) => c !== null)) {
      return 0;
    }
    const key = boardKey(board, turn);
    const cached = minimaxCache.get(key);
    if (cached !== void 0) {
      if (cached > 0) return cached - depth;
      if (cached < 0) return cached + depth;
      return 0;
    }
    let best = -Infinity;
    const next = opponentOf(turn);
    for (let i = 0; i < 9; i++) {
      if (board[i] === null) {
        board[i] = turn;
        const val = -minimaxScore(board, next, depth + 1);
        board[i] = null;
        if (val > best) best = val;
      }
    }
    let normalized = 0;
    if (best > 0) normalized = best + depth;
    else if (best < 0) normalized = best - depth;
    minimaxCache.set(key, normalized);
    return best;
  }
  function outcomeSign(score) {
    if (score > 0) return 1;
    if (score < 0) return -1;
    return 0;
  }
  function evaluateAllMoves(board, turn) {
    const copy = cloneBoard(board);
    const next = opponentOf(turn);
    const values = {};
    for (let i = 0; i < 9; i++) {
      if (copy[i] === null) {
        copy[i] = turn;
        const score = -minimaxScore(copy, next, 1);
        copy[i] = null;
        values[i] = score;
      }
    }
    return values;
  }
  function findImmediateWinningMoves(board, mark) {
    const wins = [];
    const copy = cloneBoard(board);
    for (let i = 0; i < 9; i++) {
      if (copy[i] === null) {
        copy[i] = mark;
        if (getWinningLine(copy)?.winner === mark) {
          wins.push(i);
        }
        copy[i] = null;
      }
    }
    return wins;
  }
  function countThreatsAfter(board, move, mark) {
    const copy = cloneBoard(board);
    copy[move] = mark;
    return findImmediateWinningMoves(copy, mark).length;
  }
  function findForkMoves(board, mark) {
    const forks = [];
    for (let i = 0; i < 9; i++) {
      if (board[i] === null && countThreatsAfter(board, i, mark) >= 2) {
        forks.push(i);
      }
    }
    return forks;
  }
  function pickPrimaryMove(bestMoves, board, mark) {
    if (bestMoves.length === 1) return bestMoves[0];
    const opp = opponentOf(mark);
    const movesPlayed = countMoves(board);
    if (movesPlayed === 0) {
      if (bestMoves.includes(CENTER)) return CENTER;
    }
    for (const m of bestMoves) {
      if (countThreatsAfter(board, m, mark) >= 2) return m;
    }
    if (bestMoves.includes(CENTER)) return CENTER;
    const oppForks = findForkMoves(board, opp);
    for (const m of bestMoves) {
      if (oppForks.includes(m)) return m;
    }
    for (const c of CORNERS) {
      if (bestMoves.includes(c)) return c;
    }
    return bestMoves[0];
  }
  function getBestAiMove(board, aiMark) {
    const empty = getEmptyCells(board);
    if (empty.length === 0) return -1;
    const moveValues = evaluateAllMoves(board, aiMark);
    let bestScore = -Infinity;
    for (const idx of empty) {
      if (moveValues[idx] > bestScore) {
        bestScore = moveValues[idx];
      }
    }
    const optimalMoves = empty.filter((idx) => moveValues[idx] === bestScore);
    if (empty.length === 9) {
      return CENTER;
    }
    return pickPrimaryMove(optimalMoves, board, aiMark);
  }
  function getPlayerAdvice(board, playerMark) {
    if (getGameStatus(board) !== "playing") return null;
    const empty = getEmptyCells(board);
    if (empty.length === 0) return null;
    const opp = opponentOf(playerMark);
    const moveValues = evaluateAllMoves(board, playerMark);
    let maxOutcome = -1;
    let maxExactScore = -Infinity;
    for (const idx of empty) {
      const s = outcomeSign(moveValues[idx]);
      if (s > maxOutcome) maxOutcome = s;
      if (moveValues[idx] > maxExactScore) maxExactScore = moveValues[idx];
    }
    const bestMoves = maxOutcome === 1 ? empty.filter((idx) => moveValues[idx] === maxExactScore) : maxOutcome === 0 ? empty.filter((idx) => outcomeSign(moveValues[idx]) === 0) : empty.filter((idx) => moveValues[idx] === maxExactScore);
    const primaryMove = pickPrimaryMove(bestMoves, board, playerMark);
    const outcome = maxOutcome > 0 ? "win" : maxOutcome === 0 ? "draw" : "lose";
    const movesPlayed = countMoves(board);
    const cellName = CELL_LABELS[primaryMove];
    let title = "\u6700\u5584\u306E\u4E00\u624B";
    let explanation = `${cellName}\u306B\u7F6E\u304F\u3068\u3001\u5F15\u304D\u5206\u3051\u4EE5\u4E0A\u3092\u78BA\u5B9F\u306B\u7DAD\u6301\u3067\u304D\u307E\u3059\u3002`;
    const immediateWins = findImmediateWinningMoves(board, playerMark);
    const oppImmediateWins = findImmediateWinningMoves(board, opp);
    if (immediateWins.length > 0 && bestMoves.includes(immediateWins[0])) {
      title = "\u52DD\u5229\u306E\u4E00\u624B\uFF01";
      explanation = `${cellName}\u306B\u7F6E\u304F\u30683\u3064\u4E26\u3073\u3001\u52DD\u5229\u304C\u6C7A\u307E\u308A\u307E\u3059\uFF01`;
    } else if (outcome === "lose") {
      title = "\u30D4\u30F3\u30C1\uFF08\u898B\u76F4\u3057\u63A8\u5968\uFF09";
      explanation = "\u3059\u3067\u306B\u76F8\u624B\u306B\u5FC5\u52DD\u7B4B\u3092\u8A31\u3057\u3066\u3044\u307E\u3059\u3002\u300C\u4E00\u624B\u623B\u308B\u300D\u3067\u524D\u306E\u624B\u3092\u5909\u3048\u3066\u307F\u307E\u3057\u3087\u3046\uFF01";
    } else if (oppImmediateWins.length > 0) {
      title = "\u30EA\u30FC\u30C1\u3092\u963B\u6B62";
      explanation = `\u76F8\u624B\u306E\u30EA\u30FC\u30C1\u3092${cellName}\u3067\u9632\u3050\u5FC5\u9808\u306E\u4E00\u624B\u3067\u3059\u3002\u653E\u7F6E\u3059\u308B\u3068\u6B21\u306E\u624B\u3067\u8CA0\u3051\u3066\u3057\u307E\u3044\u307E\u3059\u3002`;
    } else if (movesPlayed === 0) {
      title = "\u521D\u624B\u306E\u5B9A\u77F3";
      explanation = "\u521D\u624B\u306F\u4E2D\u592E\uFF08B2\uFF09\u304C\u6700\u3082\u5206\u304B\u308A\u3084\u3059\u3044\u5B9A\u77F3\u3067\u3059\u3002\u4E2D\u592E\u3092\u62BC\u3055\u3048\u308B\u3068\u7E26\u30FB\u6A2A\u30FB\u659C\u3081\u306E4\u30E9\u30A4\u30F3\u3059\u3079\u3066\u306B\u7D61\u3081\u307E\u3059\u3002";
    } else if (movesPlayed === 1) {
      if (board[CENTER] === opp) {
        title = "\u5BFE\u4E2D\u592E\u306E\u5FC5\u9808\u5B9A\u77F3";
        explanation = "\u76F8\u624B\u304C\u4E2D\u592E\u3092\u53D6\u3063\u305F\u3089\u30014\u3064\u306E\u89D2\u306E\u3044\u305A\u308C\u304B\u306B\u7F6E\u304F\u306E\u304C\u5FC5\u9808\u3067\u3059\u3002\u8FBA\uFF08\u4E0A\u4E0B\u5DE6\u53F3\uFF09\u306B\u7F6E\u304F\u3068\u5FC5\u6557\u306B\u306A\u308A\u307E\u3059\u3002";
      } else if (CORNERS.some((c) => board[c] === opp)) {
        title = "\u5BFE\u89D2\u306E\u5FC5\u9808\u5B9A\u77F3";
        explanation = "\u76F8\u624B\u304C\u89D2\u3092\u53D6\u3063\u305F\u3089\u3001\u4E2D\u592E\uFF08B2\uFF09\u3092\u62BC\u3055\u3048\u308B\u306E\u304C\u7D76\u5BFE\u5F15\u304D\u5206\u3051\u3078\u306E\u9244\u5247\u3067\u3059\uFF01";
      } else {
        title = "\u4E2D\u592E\u3092\u78BA\u4FDD";
        explanation = "\u76F8\u624B\u304C\u8FBA\u304B\u3089\u59CB\u3081\u305F\u3089\u3001\u4E2D\u592E\uFF08B2\uFF09\u3092\u53D6\u308B\u3053\u3068\u3067\u4E3B\u5C0E\u6A29\u3092\u63E1\u308A\u3064\u3064\u5B89\u5168\u306B\u5B88\u308C\u307E\u3059\u3002";
      }
    } else if (movesPlayed === 3 && board[CENTER] === playerMark) {
      const oppOppositeCorners = board[0] === opp && board[8] === opp || board[2] === opp && board[6] === opp;
      if (oppOppositeCorners && EDGES.includes(primaryMove)) {
        title = "\u5BFE\u89D2\u7DDA\u30C8\u30E9\u30C3\u30D7\u9632\u885B";
        explanation = "\u76F8\u624B\u304C\u5BFE\u89D2\u7DDA\u306E2\u3064\u306E\u89D2\u3092\u62BC\u3055\u3048\u3066\u3044\u307E\u3059\u3002\u3053\u3053\u306F\u8FBA\uFF08B1/A2/C2/B3\uFF09\u306B\u7F6E\u304F\u306E\u304C\u9244\u58C1\u306E\u5B9A\u77F3\uFF01\u89D2\u306B\u7F6E\u304F\u3068\u8CA0\u3051\u307E\u3059\u3002";
      } else {
        title = "\u30D5\u30A9\u30FC\u30AF\u3092\u8B66\u6212";
        explanation = `${cellName}\u306B\u7F6E\u3044\u3066\u76F8\u624B\u306E\u4E8C\u65B9\u5411\u30EA\u30FC\u30C1\uFF08\u30D5\u30A9\u30FC\u30AF\uFF09\u3092\u672A\u7136\u306B\u9632\u304E\u3001\u5F15\u304D\u5206\u3051\u3078\u5C0E\u304D\u307E\u3057\u3087\u3046\u3002`;
      }
    } else if (countThreatsAfter(board, primaryMove, playerMark) >= 2) {
      title = "\u4E8C\u65B9\u5411\u30EA\u30FC\u30C1\uFF08\u30D5\u30A9\u30FC\u30AF\uFF09";
      explanation = `${cellName}\u306B\u7F6E\u304F\u30682\u65B9\u5411\u540C\u6642\u306B\u30EA\u30FC\u30C1\u3092\u4F5C\u308C\u308B\u5F37\u529B\u306A\u4E00\u624B\u3067\u3059\uFF01`;
    } else {
      const oppForks = findForkMoves(board, opp);
      if (oppForks.length > 0) {
        title = "\u30D5\u30A9\u30FC\u30AF\u3092\u963B\u6B62";
        explanation = `\u76F8\u624B\u304C\u6B21\u306B\u4E8C\u91CD\u30EA\u30FC\u30C1\u3092\u72D9\u3063\u3066\u3044\u307E\u3059\u3002${cellName}\u3092\u62BC\u3055\u3048\u3066\u653B\u3081\u7B4B\u3092\u65AD\u3061\u307E\u3057\u3087\u3046\u3002`;
      } else if (empty.length <= 2) {
        title = "\u5F15\u304D\u5206\u3051\u78BA\u5B9A\u3078";
        explanation = `\u6B8B\u308A\u306F\u3042\u3068\u308F\u305A\u304B\u3002${cellName}\u306B\u7F6E\u3051\u3070\u5B8C\u5168\u5F15\u304D\u5206\u3051\u307E\u3067\u3042\u3068\u4E00\u6B69\u3067\u3059\uFF01`;
      } else if (outcome === "win") {
        title = "\u5FC5\u52DD\u306E\u653B\u3081";
        explanation = `${cellName}\u304C\u5FC5\u52DD\u3078\u5C0E\u304F\u6700\u5584\u624B\u3067\u3059\u3002\u76F8\u624B\u306E\u30DF\u30B9\u3092\u9003\u3055\u305A\u653B\u3081\u5207\u308A\u307E\u3057\u3087\u3046\uFF01`;
      } else {
        title = "\u5F15\u304D\u5206\u3051\u306E\u5B9A\u77F3";
        explanation = `${cellName}\u304C\u6700\u5584\u624B\u3067\u3059\u3002\u3053\u3053\u3092\u62BC\u3055\u3048\u3066\u304A\u3051\u3070\u3001\u5B8C\u74A7\u306AAI\u76F8\u624B\u3067\u3082\u7D76\u5BFE\u306B\u8CA0\u3051\u307E\u305B\u3093\u3002`;
      }
    }
    return {
      bestMoves,
      primaryMove,
      outcome,
      title,
      explanation,
      moveValues
    };
  }
  function evaluatePlayerMove(boardBefore, moveIndex, playerMark) {
    const moveValues = evaluateAllMoves(boardBefore, playerMark);
    const empty = getEmptyCells(boardBefore);
    let bestOutcome = -1;
    for (const idx of empty) {
      const s = outcomeSign(moveValues[idx]);
      if (s > bestOutcome) bestOutcome = s;
    }
    const chosenOutcome = outcomeSign(moveValues[moveIndex] ?? -1);
    const opp = opponentOf(playerMark);
    const oppThreats = findImmediateWinningMoves(boardBefore, opp);
    const cellName = CELL_LABELS[moveIndex];
    if (chosenOutcome === bestOutcome) {
      if (oppThreats.includes(moveIndex)) {
        return {
          isOptimal: true,
          wasBlunder: false,
          title: "\u30CA\u30A4\u30B9\u30D6\u30ED\u30C3\u30AF\uFF01",
          message: `${cellName}\u3067\u76F8\u624B\u306E\u30EA\u30FC\u30C1\u3092\u3057\u3063\u304B\u308A\u9632\u304E\u307E\u3057\u305F\u3002`
        };
      }
      if (bestOutcome === 0) {
        return {
          isOptimal: true,
          wasBlunder: false,
          title: "\u6700\u5584\u624B\uFF01",
          message: `${cellName}\u306F\u5B8C\u74A7\u306A\u4E00\u624B\u3067\u3059\u3002\u5F15\u304D\u5206\u3051\u30E9\u30A4\u30F3\u3092\u7DAD\u6301\u3057\u3066\u3044\u307E\u3059\u3002`
        };
      }
      if (bestOutcome === 1) {
        return {
          isOptimal: true,
          wasBlunder: false,
          title: "\u898B\u4E8B\u306A\u653B\u3081\uFF01",
          message: `${cellName}\u306F\u52DD\u5229\u306B\u76F4\u7D50\u3059\u308B\u6700\u5584\u624B\u3067\u3059\u3002`
        };
      }
      return {
        isOptimal: true,
        wasBlunder: false,
        title: "\u7C98\u308A\u306E\u4E00\u624B",
        message: `${cellName}\u3067\u7C98\u308A\u307E\u3057\u305F\u304C\u3001\u524D\u306E\u624B\u3092\u898B\u76F4\u3059\u3068\u5F15\u304D\u5206\u3051\u306B\u3067\u304D\u307E\u3059\u3002`
      };
    }
    if (bestOutcome >= 0 && chosenOutcome < 0) {
      return {
        isOptimal: false,
        wasBlunder: true,
        title: "\u304A\u3063\u3068\uFF01\u9699\u304C\u3067\u304D\u307E\u3057\u305F",
        message: `${cellName}\u306F\u76F8\u624B\u306B\u5FC5\u52DD\u7B4B\u3092\u8A31\u3059\u624B\u3067\u3059\u3002\u300C\u4E00\u624B\u623B\u308B\u300D\u3067\u5225\u306E\u30DE\u30B9\u3092\u8A66\u3057\u3066\u307F\u307E\u3057\u3087\u3046\uFF01`
      };
    }
    return {
      isOptimal: false,
      wasBlunder: false,
      title: "\u30C1\u30E3\u30F3\u30B9\u3092\u9003\u3057\u307E\u3057\u305F",
      message: `${cellName}\u3067\u3082\u5F15\u304D\u5206\u3051\u306B\u306F\u306A\u308A\u307E\u3059\u304C\u3001\u3055\u3089\u306B\u5F37\u3044\u624B\u304C\u3042\u308A\u307E\u3057\u305F\u3002`
    };
  }

  // src/boardRenderer.ts
  var COLORS = {
    paperBg: "#F5F2EB",
    cardBg: "#FFFFFF",
    cardBorder: "#DFD9CC",
    cellBase: "#FAF8F4",
    cellHover: "#F3EFE6",
    cellLastO: "rgba(224, 83, 60, 0.085)",
    cellLastX: "rgba(43, 91, 132, 0.085)",
    gridLine: "#DCD6C9",
    coordText: "#9C9486",
    markO: "#E0533C",
    markX: "#2B5B84",
    advicePrimaryStroke: "#D99100",
    adviceSecondaryStroke: "rgba(217, 145, 0, 0.55)",
    adviceBadgeBg: "#D99100",
    adviceBadgeText: "#FFFFFF",
    winLineO: "rgba(224, 83, 60, 0.90)",
    winLineX: "rgba(43, 91, 132, 0.90)",
    focusRing: "#2B5B84"
  };
  var COL_LABELS = ["A", "B", "C"];
  var ROW_LABELS = ["1", "2", "3"];
  var BoardRenderer = class {
    canvas;
    slotEl;
    ctx;
    viewW = 1280;
    viewH = 720;
    dpr = 1;
    // Board card & inner 3x3 grid geometry in viewport CSS pixels
    cardX = 100;
    cardY = 100;
    cardSize = 360;
    boardX = 124;
    boardY = 124;
    boardSize = 312;
    cellSize = 104;
    // Animation states
    elapsed = 0;
    cellAnim = Array(9).fill(1);
    prevBoard = [null, null, null, null, null, null, null, null, null];
    winLineProgress = 0;
    hadWinLine = false;
    ripples = [];
    sparkles = [];
    constructor(canvas, slotEl) {
      this.canvas = canvas;
      this.slotEl = slotEl;
      const context = canvas.getContext("2d");
      if (!context) {
        throw new Error("Could not initialize 2D canvas context");
      }
      this.ctx = context;
      this.resize();
    }
    resize() {
      this.viewW = Math.max(320, window.innerWidth);
      this.viewH = Math.max(320, window.innerHeight);
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.viewW * this.dpr);
      this.canvas.height = Math.round(this.viewH * this.dpr);
      this.canvas.style.width = `${this.viewW}px`;
      this.canvas.style.height = `${this.viewH}px`;
      this.syncSlotGeometry();
    }
    syncSlotGeometry() {
      const rect = this.slotEl.getBoundingClientRect();
      const size = Math.max(220, Math.floor(Math.min(rect.width, rect.height)));
      this.cardSize = size;
      this.cardX = rect.left + (rect.width - size) * 0.5;
      this.cardY = rect.top + (rect.height - size) * 0.5;
      const padLeft = Math.round(size * 0.085);
      const padTop = Math.round(size * 0.085);
      const padRight = Math.round(size * 0.045);
      const padBottom = Math.round(size * 0.045);
      this.boardSize = Math.min(size - padLeft - padRight, size - padTop - padBottom);
      this.boardX = this.cardX + padLeft;
      this.boardY = this.cardY + padTop;
      this.cellSize = this.boardSize / 3;
    }
    getCellAtClientPoint(clientX, clientY) {
      const x = clientX;
      const y = clientY;
      if (x < this.boardX || y < this.boardY || x >= this.boardX + this.boardSize || y >= this.boardY + this.boardSize) {
        return null;
      }
      const col = Math.floor((x - this.boardX) / this.cellSize);
      const row = Math.floor((y - this.boardY) / this.cellSize);
      if (col < 0 || col > 2 || row < 0 || row > 2) return null;
      return row * 3 + col;
    }
    getCellCenter(index) {
      const col = index % 3;
      const row = Math.floor(index / 3);
      return {
        x: this.boardX + (col + 0.5) * this.cellSize,
        y: this.boardY + (row + 0.5) * this.cellSize
      };
    }
    triggerCellRipple(index, mark) {
      const center = this.getCellCenter(index);
      this.ripples.push({
        x: center.x,
        y: center.y,
        age: 0,
        duration: 0.42,
        color: mark === "O" ? COLORS.markO : COLORS.markX
      });
    }
    triggerCelebration(kind) {
      const palette = kind === "draw" ? ["#E5A00D", "#E0533C", "#2B5B84", "#4B9B76"] : ["#E0533C", "#F2B84B", "#4B9B76", "#2B5B84"];
      const cx = this.boardX + this.boardSize * 0.5;
      const cy = this.boardY + this.boardSize * 0.5;
      for (let i = 0; i < 32; i++) {
        const angle = Math.PI * 2 * i / 32 + (Math.random() - 0.5) * 0.25;
        const speed = 90 + Math.random() * 170;
        this.sparkles.push({
          x: cx + (Math.random() - 0.5) * 48,
          y: cy + (Math.random() - 0.5) * 48,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 45,
          size: 4.5 + Math.random() * 5,
          age: 0,
          life: 0.9 + Math.random() * 0.45,
          color: palette[i % palette.length],
          rotation: Math.random() * Math.PI * 2,
          vRot: (Math.random() - 0.5) * 7
        });
      }
    }
    syncBoardChanges(board) {
      for (let i = 0; i < 9; i++) {
        if (board[i] !== null && this.prevBoard[i] !== board[i]) {
          this.cellAnim[i] = 0;
        } else if (board[i] === null) {
          this.cellAnim[i] = 1;
        }
        this.prevBoard[i] = board[i];
      }
      const win = getWinningLine(board);
      if (win && !this.hadWinLine) {
        this.winLineProgress = 0;
        this.hadWinLine = true;
      } else if (!win) {
        this.hadWinLine = false;
        this.winLineProgress = 0;
      }
    }
    update(dt, state) {
      this.elapsed += dt;
      this.syncSlotGeometry();
      this.syncBoardChanges(state.board);
      for (let i = 0; i < 9; i++) {
        if (this.cellAnim[i] < 1) {
          this.cellAnim[i] = Math.min(1, this.cellAnim[i] + dt / 0.24);
        }
      }
      if (this.hadWinLine && this.winLineProgress < 1) {
        this.winLineProgress = Math.min(1, this.winLineProgress + dt / 0.34);
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        this.ripples[i].age += dt;
        if (this.ripples[i].age >= this.ripples[i].duration) {
          this.ripples.splice(i, 1);
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const s = this.sparkles[i];
        s.age += dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 190 * dt;
        s.vx *= Math.pow(0.96, dt * 60);
        s.rotation += s.vRot * dt;
        if (s.age >= s.life) {
          this.sparkles.splice(i, 1);
        }
      }
    }
    render(state) {
      const ctx = this.ctx;
      ctx.save();
      ctx.scale(this.dpr, this.dpr);
      ctx.fillStyle = COLORS.paperBg;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      const g1 = ctx.createRadialGradient(
        this.viewW * 0.14,
        this.viewH * 0.14,
        10,
        this.viewW * 0.14,
        this.viewH * 0.14,
        Math.max(this.viewW, this.viewH) * 0.42
      );
      g1.addColorStop(0, "rgba(224, 83, 60, 0.065)");
      g1.addColorStop(1, "rgba(224, 83, 60, 0)");
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      const g2 = ctx.createRadialGradient(
        this.viewW * 0.86,
        this.viewH * 0.86,
        10,
        this.viewW * 0.86,
        this.viewH * 0.86,
        Math.max(this.viewW, this.viewH) * 0.45
      );
      g2.addColorStop(0, "rgba(43, 91, 132, 0.075)");
      g2.addColorStop(1, "rgba(43, 91, 132, 0)");
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, this.viewW, this.viewH);
      const cardRadius = Math.round(this.cardSize * 0.055);
      ctx.save();
      ctx.shadowColor = "rgba(31, 37, 44, 0.08)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      this.drawRoundedRect(ctx, this.cardX, this.cardY, this.cardSize, this.cardSize, cardRadius);
      ctx.fillStyle = COLORS.cardBg;
      ctx.fill();
      ctx.restore();
      this.drawRoundedRect(ctx, this.cardX, this.cardY, this.cardSize, this.cardSize, cardRadius);
      ctx.strokeStyle = COLORS.cardBorder;
      ctx.lineWidth = 1;
      ctx.stroke();
      const coordFontSize = Math.max(11, Math.round(this.cardSize * 0.032));
      ctx.font = `700 ${coordFontSize}px "SpaceMono", monospace`;
      ctx.fillStyle = COLORS.coordText;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const topGap = this.boardY - this.cardY;
      const leftGap = this.boardX - this.cardX;
      for (let col = 0; col < 3; col++) {
        const x = this.boardX + (col + 0.5) * this.cellSize;
        ctx.fillText(COL_LABELS[col], x, this.cardY + topGap * 0.52);
      }
      for (let row = 0; row < 3; row++) {
        const y = this.boardY + (row + 0.5) * this.cellSize;
        ctx.fillText(ROW_LABELS[row], this.cardX + leftGap * 0.5, y);
      }
      const radius = Math.round(this.boardSize * 0.045);
      this.drawRoundedRect(ctx, this.boardX, this.boardY, this.boardSize, this.boardSize, radius);
      ctx.fillStyle = COLORS.cellBase;
      ctx.fill();
      ctx.save();
      this.drawRoundedRect(ctx, this.boardX, this.boardY, this.boardSize, this.boardSize, radius);
      ctx.clip();
      const showAdviceHints = !state.isTitleDemo && state.showAdvice && state.isPlayerTurn && !state.isGameOver && state.advice !== null;
      const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.2);
      for (let i = 0; i < 9; i++) {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const cx = this.boardX + col * this.cellSize;
        const cy = this.boardY + row * this.cellSize;
        const val = state.board[i];
        if (i === state.lastMove && val !== null) {
          ctx.fillStyle = val === "O" ? COLORS.cellLastO : COLORS.cellLastX;
          ctx.fillRect(cx, cy, this.cellSize, this.cellSize);
        } else if (!state.isTitleDemo && state.isPlayerTurn && !state.isGameOver && val === null && (i === state.hoveredCell || i === state.focusedCell)) {
          ctx.fillStyle = COLORS.cellHover;
          ctx.fillRect(cx, cy, this.cellSize, this.cellSize);
        }
        if (showAdviceHints && state.advice && state.advice.primaryMove === i && val === null) {
          ctx.fillStyle = `rgba(229, 160, 13, ${0.1 + pulse * 0.09})`;
          ctx.fillRect(cx, cy, this.cellSize, this.cellSize);
        }
      }
      ctx.strokeStyle = COLORS.gridLine;
      ctx.lineWidth = Math.max(2, this.boardSize * 75e-4);
      ctx.lineCap = "round";
      for (let k = 1; k <= 2; k++) {
        const vx = this.boardX + k * this.cellSize;
        ctx.beginPath();
        ctx.moveTo(vx, this.boardY + 10);
        ctx.lineTo(vx, this.boardY + this.boardSize - 10);
        ctx.stroke();
        const hy = this.boardY + k * this.cellSize;
        ctx.beginPath();
        ctx.moveTo(this.boardX + 10, hy);
        ctx.lineTo(this.boardX + this.boardSize - 10, hy);
        ctx.stroke();
      }
      ctx.restore();
      this.drawRoundedRect(ctx, this.boardX, this.boardY, this.boardSize, this.boardSize, radius);
      ctx.strokeStyle = COLORS.gridLine;
      ctx.lineWidth = Math.max(1.5, this.boardSize * 6e-3);
      ctx.stroke();
      if (showAdviceHints && state.advice) {
        const primary = state.advice.primaryMove;
        for (const idx of state.advice.bestMoves) {
          if (state.board[idx] !== null) continue;
          const col = idx % 3;
          const row = Math.floor(idx / 3);
          const cx = this.boardX + col * this.cellSize;
          const cy = this.boardY + row * this.cellSize;
          const centerX = cx + this.cellSize * 0.5;
          const centerY = cy + this.cellSize * 0.5;
          if (idx === primary) {
            const inset = this.cellSize * 0.09;
            ctx.save();
            this.drawRoundedRect(
              ctx,
              cx + inset,
              cy + inset,
              this.cellSize - inset * 2,
              this.cellSize - inset * 2,
              10
            );
            ctx.strokeStyle = COLORS.advicePrimaryStroke;
            ctx.lineWidth = 2.4 + pulse * 0.8;
            ctx.globalAlpha = 0.72 + pulse * 0.28;
            ctx.stroke();
            ctx.beginPath();
            ctx.arc(centerX, centerY - this.cellSize * 0.05, this.cellSize * (0.14 + pulse * 0.03), 0, Math.PI * 2);
            ctx.strokeStyle = COLORS.advicePrimaryStroke;
            ctx.lineWidth = 2;
            ctx.globalAlpha = 0.45 + pulse * 0.35;
            ctx.stroke();
            const badgeW = Math.min(this.cellSize * 0.72, 74);
            const badgeH = Math.max(20, this.cellSize * 0.22);
            const badgeX = centerX - badgeW * 0.5;
            const badgeY = cy + this.cellSize - badgeH - inset - 4;
            ctx.globalAlpha = 1;
            this.drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, badgeH * 0.5);
            ctx.fillStyle = COLORS.adviceBadgeBg;
            ctx.fill();
            ctx.fillStyle = COLORS.adviceBadgeText;
            ctx.font = `700 ${Math.max(10, Math.round(badgeH * 0.58))}px "VarelaRound", "Noto Sans JP", sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("\u2605 \u6700\u5584", centerX, badgeY + badgeH * 0.52);
            ctx.restore();
          } else {
            ctx.save();
            ctx.beginPath();
            ctx.setLineDash([4, 4]);
            ctx.arc(centerX, centerY, this.cellSize * 0.16, 0, Math.PI * 2);
            ctx.strokeStyle = COLORS.adviceSecondaryStroke;
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.setLineDash([]);
            ctx.fillStyle = "#B87B00";
            ctx.font = `700 ${Math.max(10, Math.round(this.cellSize * 0.11))}px "VarelaRound", "Noto Sans JP", sans-serif`;
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText("\u4E92\u89D2", centerX, centerY + this.cellSize * 0.29);
            ctx.restore();
          }
        }
      }
      if (!state.isTitleDemo && state.isPlayerTurn && !state.isGameOver && state.hoveredCell !== null && state.board[state.hoveredCell] === null) {
        const center = this.getCellCenter(state.hoveredCell);
        ctx.save();
        ctx.globalAlpha = 0.22;
        if (state.playerMark === "O") {
          this.drawO(ctx, center.x, center.y, this.cellSize * 0.28, 1);
        } else {
          this.drawX(ctx, center.x, center.y, this.cellSize * 0.25, 1);
        }
        ctx.restore();
      }
      if (!state.isTitleDemo && state.focusedCell !== null && !state.isGameOver && state.isPlayerTurn) {
        const col = state.focusedCell % 3;
        const row = Math.floor(state.focusedCell / 3);
        const inset = 5;
        ctx.save();
        this.drawRoundedRect(
          ctx,
          this.boardX + col * this.cellSize + inset,
          this.boardY + row * this.cellSize + inset,
          this.cellSize - inset * 2,
          this.cellSize - inset * 2,
          8
        );
        ctx.strokeStyle = COLORS.focusRing;
        ctx.lineWidth = 2;
        ctx.setLineDash([5, 3]);
        ctx.stroke();
        ctx.restore();
      }
      for (const r of this.ripples) {
        const t = r.age / r.duration;
        const ease = 1 - Math.pow(1 - t, 3);
        ctx.save();
        ctx.beginPath();
        ctx.arc(r.x, r.y, this.cellSize * (0.14 + ease * 0.34), 0, Math.PI * 2);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.5 * (1 - t);
        ctx.globalAlpha = 0.35 * (1 - t);
        ctx.stroke();
        ctx.restore();
      }
      for (let i = 0; i < 9; i++) {
        const mark = state.board[i];
        if (!mark) continue;
        const center = this.getCellCenter(i);
        const t = this.cellAnim[i];
        if (mark === "O") {
          this.drawO(ctx, center.x, center.y, this.cellSize * 0.28, t);
        } else {
          this.drawX(ctx, center.x, center.y, this.cellSize * 0.25, t);
        }
      }
      const win = getWinningLine(state.board);
      if (win) {
        const p0 = this.getCellCenter(win.line[0]);
        const p2 = this.getCellCenter(win.line[2]);
        const ease = 1 - Math.pow(1 - this.winLineProgress, 3);
        const ex = p0.x + (p2.x - p0.x) * ease;
        const ey = p0.y + (p2.y - p0.y) * ease;
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(p0.x, p0.y);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = win.winner === "O" ? COLORS.winLineO : COLORS.winLineX;
        ctx.lineWidth = Math.max(7, this.cellSize * 0.085);
        ctx.lineCap = "round";
        ctx.shadowColor = "rgba(0,0,0,0.16)";
        ctx.shadowBlur = 8;
        ctx.stroke();
        ctx.restore();
      }
      for (const s of this.sparkles) {
        const alpha = Math.max(0, 1 - s.age / s.life);
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.rotate(s.rotation);
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.fillRect(-s.size * 0.5, -s.size * 0.5, s.size, s.size * 0.72);
        ctx.restore();
      }
      ctx.restore();
    }
    drawO(ctx, cx, cy, radius, progress) {
      const c1 = 1.70158;
      const c3 = c1 + 1;
      const scale = progress >= 1 ? 1 : 1 + c3 * Math.pow(progress - 1, 3) + c1 * Math.pow(progress - 1, 2);
      const r = Math.max(0.1, radius * scale);
      ctx.save();
      ctx.shadowColor = "rgba(224, 83, 60, 0.22)";
      ctx.shadowBlur = 10;
      ctx.shadowOffsetY = 3;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = COLORS.markO;
      ctx.fill();
      ctx.shadowColor = "transparent";
      ctx.beginPath();
      ctx.arc(cx - r * 0.24, cy - r * 0.24, r * 0.22, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255, 255, 255, 0.24)";
      ctx.fill();
      ctx.restore();
    }
    drawX(ctx, cx, cy, half, progress) {
      const strokeW = Math.max(7, this.cellSize * 0.115);
      const p1 = Math.min(1, progress * 2);
      const p2 = Math.max(0, Math.min(1, (progress - 0.42) / 0.58));
      const ease1 = 1 - Math.pow(1 - p1, 3);
      const ease2 = 1 - Math.pow(1 - p2, 3);
      ctx.save();
      ctx.strokeStyle = COLORS.markX;
      ctx.lineWidth = strokeW;
      ctx.lineCap = "round";
      ctx.shadowColor = "rgba(43, 91, 132, 0.18)";
      ctx.shadowBlur = 8;
      ctx.shadowOffsetY = 2;
      if (ease1 > 0) {
        ctx.beginPath();
        ctx.moveTo(cx - half, cy - half);
        ctx.lineTo(cx - half + 2 * half * ease1, cy - half + 2 * half * ease1);
        ctx.stroke();
      }
      if (ease2 > 0) {
        ctx.beginPath();
        ctx.moveTo(cx + half, cy - half);
        ctx.lineTo(cx + half - 2 * half * ease2, cy - half + 2 * half * ease2);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawRoundedRect(ctx, x, y, w, h, r) {
      ctx.beginPath();
      ctx.moveTo(x + r, y);
      ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r);
      ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r);
      ctx.closePath();
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "marubatsu_lab_stats_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_STATS = {
    drawsMastered: 0,
    gamesPlayed: 0,
    muted: false,
    adviceEnabled: true,
    preferredSide: "O"
  };
  function parseStats(raw) {
    if (!raw) return { ...DEFAULT_STATS };
    try {
      const obj = typeof raw === "string" ? JSON.parse(raw) : raw;
      if (obj && typeof obj === "object") {
        const rec = obj;
        return {
          drawsMastered: typeof rec.drawsMastered === "number" && Number.isFinite(rec.drawsMastered) ? rec.drawsMastered : 0,
          gamesPlayed: typeof rec.gamesPlayed === "number" && Number.isFinite(rec.gamesPlayed) ? rec.gamesPlayed : 0,
          muted: typeof rec.muted === "boolean" ? rec.muted : false,
          adviceEnabled: typeof rec.adviceEnabled === "boolean" ? rec.adviceEnabled : true,
          preferredSide: rec.preferredSide === "X" ? "X" : "O"
        };
      }
    } catch {
    }
    return { ...DEFAULT_STATS };
  }
  async function loadStats() {
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.get) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(void 0), 600));
        const result = await Promise.race([pfStorage.get(STORAGE_KEY), timeout]);
        if (result !== void 0 && result !== null) {
          return parseStats(result);
        }
      } catch {
      }
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) return parseStats(raw);
    } catch {
    }
    const mem = memoryStore.get(STORAGE_KEY);
    return parseStats(mem);
  }
  function saveStats(stats) {
    const serialized = JSON.stringify(stats);
    memoryStore.set(STORAGE_KEY, serialized);
    const pfStorage = window.pillowfort?.storage;
    if (pfStorage?.set) {
      try {
        void pfStorage.set(STORAGE_KEY, stats);
        return;
      } catch {
      }
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch {
    }
  }
  function vibrateLight(ms = 12) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }

  // src/main.ts
  var DEMO_MOVES = [
    { cell: 4, mark: "O" },
    { cell: 0, mark: "X" },
    { cell: 2, mark: "O" },
    { cell: 6, mark: "X" },
    { cell: 3, mark: "O" },
    { cell: 5, mark: "X" },
    { cell: 7, mark: "O" },
    { cell: 1, mark: "X" },
    { cell: 8, mark: "O" }
  ];
  var MarubatsuLabGame = class {
    audio;
    renderer;
    canvas;
    // Core game state
    screen = "title";
    playerMark = "O";
    // O = ● (先攻), X = × (後攻)
    history = [];
    historyIndex = 0;
    adviceEnabled = true;
    currentAdvice = null;
    stats = {
      drawsMastered: 0,
      gamesPlayed: 0,
      muted: false,
      adviceEnabled: true,
      preferredSide: "O"
    };
    // Timing & animation state
    paused = false;
    aiThinkRemaining = 0;
    hoveredCell = null;
    focusedCell = null;
    lastRafTime = 0;
    rafId = 0;
    // Title background demo state
    demoBoard = createEmptyBoard();
    demoStep = 0;
    demoTimer = 0.6;
    demoLastMove = null;
    // Hardware gamepad polling state
    gamepadCooldown = 0;
    prevGamepadButtons = [];
    // DOM references
    elTitleOverlay;
    elBtnStart;
    elTitleSideO;
    elTitleSideX;
    elBtnSideO;
    elBtnSideX;
    elBtnUndo;
    elBtnRedo;
    elBtnReset;
    elBtnAdvice;
    elBtnMute;
    elTurnBadge;
    elTurnText;
    elMoveCounter;
    elDrawsCount;
    elCoachTag;
    elCoachBody;
    elCoachPanel;
    elResultBanner;
    elResultTitle;
    elResultSub;
    elBtnPlayAgain;
    elBtnReviewUndo;
    constructor() {
      this.canvas = document.getElementById("board-canvas");
      const slotEl = document.getElementById("board-slot");
      this.audio = new AudioManager();
      this.renderer = new BoardRenderer(this.canvas, slotEl);
      document.body.classList.add("is-title-screen");
      this.bindDom();
      this.initGameHistory("O", false);
      this.bindEvents();
      this.registerWindowHandle();
      this.hydrateStorage();
      this.lastRafTime = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    bindDom() {
      this.elTitleOverlay = document.getElementById("title-overlay");
      this.elBtnStart = document.getElementById("btn-start");
      this.elTitleSideO = document.getElementById("title-side-o");
      this.elTitleSideX = document.getElementById("title-side-x");
      this.elBtnSideO = document.getElementById("btn-side-o");
      this.elBtnSideX = document.getElementById("btn-side-x");
      this.elBtnUndo = document.getElementById("btn-undo");
      this.elBtnRedo = document.getElementById("btn-redo");
      this.elBtnReset = document.getElementById("btn-reset");
      this.elBtnAdvice = document.getElementById("btn-advice");
      this.elBtnMute = document.getElementById("btn-mute");
      this.elTurnBadge = document.getElementById("turn-badge");
      this.elTurnText = document.getElementById("turn-text");
      this.elMoveCounter = document.getElementById("move-counter");
      this.elDrawsCount = document.getElementById("draws-count");
      this.elCoachTag = document.getElementById("coach-tag");
      this.elCoachBody = document.getElementById("coach-body");
      this.elCoachPanel = document.getElementById("coach-panel");
      this.elResultBanner = document.getElementById("result-banner");
      this.elResultTitle = document.getElementById("result-title");
      this.elResultSub = document.getElementById("result-sub");
      this.elBtnPlayAgain = document.getElementById("btn-play-again");
      this.elBtnReviewUndo = document.getElementById("btn-review-undo");
    }
    hydrateStorage() {
      void loadStats().then((loaded) => {
        this.stats = loaded;
        this.adviceEnabled = loaded.adviceEnabled;
        this.audio.setMuted(loaded.muted);
        if (this.screen === "title") {
          this.playerMark = loaded.preferredSide;
          this.syncTitleSideButtons();
        }
        this.refreshUI();
      });
    }
    persistStats() {
      this.stats.muted = this.audio.isMuted();
      this.stats.adviceEnabled = this.adviceEnabled;
      this.stats.preferredSide = this.playerMark;
      saveStats(this.stats);
    }
    currentEntry() {
      return this.history[this.historyIndex];
    }
    currentStatus() {
      return getGameStatus(this.currentEntry().board);
    }
    isPlayerTurn() {
      const entry = this.currentEntry();
      return this.currentStatus() === "playing" && entry.turn === this.playerMark;
    }
    initGameHistory(side, startPlaying) {
      this.playerMark = side;
      this.aiThinkRemaining = 0;
      this.hoveredCell = null;
      this.focusedCell = null;
      this.history = [
        {
          board: createEmptyBoard(),
          lastMove: null,
          lastActor: null,
          turn: "O"
        }
      ];
      this.historyIndex = 0;
      if (startPlaying) {
        this.screen = "playing";
        document.body.classList.remove("is-title-screen");
        this.elTitleOverlay.classList.add("is-hidden");
        this.elTitleOverlay.setAttribute("aria-hidden", "true");
        if (this.playerMark === "X") {
          this.aiThinkRemaining = 0.34;
        }
      }
      this.recomputeAdvice();
      this.syncTitleSideButtons();
      this.refreshUI();
      this.syncWindowState();
    }
    startGame(side) {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      vibrateLight(10);
      const chosen = side ?? this.playerMark;
      this.initGameHistory(chosen, true);
      this.persistStats();
    }
    recomputeAdvice() {
      const entry = this.currentEntry();
      const status = getGameStatus(entry.board);
      if (status === "playing" && entry.turn === this.playerMark) {
        this.currentAdvice = getPlayerAdvice(entry.board, this.playerMark);
      } else {
        this.currentAdvice = null;
      }
    }
    placePlayerMove(cellIndex) {
      if (this.screen === "title") return false;
      if (cellIndex < 0 || cellIndex > 8) return false;
      if (!this.isPlayerTurn()) return false;
      if (this.aiThinkRemaining > 0) return false;
      const entry = this.currentEntry();
      if (entry.board[cellIndex] !== null) return false;
      this.audio.unlockAndStartBgm();
      const evaluation = evaluatePlayerMove(entry.board, cellIndex, this.playerMark);
      const nextBoard = cloneBoard(entry.board);
      nextBoard[cellIndex] = this.playerMark;
      const nextTurn = opponentOf(this.playerMark);
      if (this.historyIndex < this.history.length - 1) {
        this.history = this.history.slice(0, this.historyIndex + 1);
      }
      this.history.push({
        board: nextBoard,
        lastMove: cellIndex,
        lastActor: "player",
        turn: nextTurn,
        moveTitle: evaluation.title,
        moveNote: evaluation.message,
        wasMistake: evaluation.wasBlunder
      });
      this.historyIndex = this.history.length - 1;
      this.audio.play(this.playerMark === "O" ? "place_o" : "place_x");
      vibrateLight(12);
      this.renderer.triggerCellRipple(cellIndex, this.playerMark);
      const status = getGameStatus(nextBoard);
      if (status !== "playing") {
        this.onGameFinished(status);
      } else {
        this.aiThinkRemaining = 0.36;
      }
      this.recomputeAdvice();
      this.refreshUI();
      this.syncWindowState();
      return true;
    }
    performAiMove() {
      const entry = this.currentEntry();
      const status = getGameStatus(entry.board);
      const aiMark = opponentOf(this.playerMark);
      if (status !== "playing" || entry.turn !== aiMark) return;
      const move = getBestAiMove(entry.board, aiMark);
      if (move < 0) return;
      const nextBoard = cloneBoard(entry.board);
      nextBoard[move] = aiMark;
      if (this.historyIndex < this.history.length - 1) {
        this.history = this.history.slice(0, this.historyIndex + 1);
      }
      this.history.push({
        board: nextBoard,
        lastMove: move,
        lastActor: "ai",
        turn: this.playerMark,
        moveTitle: entry.moveTitle,
        moveNote: entry.moveNote,
        wasMistake: entry.wasMistake
      });
      this.historyIndex = this.history.length - 1;
      this.audio.play(aiMark === "O" ? "place_o" : "place_x");
      this.renderer.triggerCellRipple(move, aiMark);
      const nextStatus = getGameStatus(nextBoard);
      if (nextStatus !== "playing") {
        this.onGameFinished(nextStatus);
      }
      this.recomputeAdvice();
      this.refreshUI();
      this.syncWindowState();
    }
    onGameFinished(status) {
      this.screen = "gameover";
      this.aiThinkRemaining = 0;
      this.stats.gamesPlayed += 1;
      if (status === "draw") {
        this.stats.drawsMastered += 1;
        this.audio.play("draw");
        this.renderer.triggerCelebration("draw");
      } else if (status === "win_O" && this.playerMark === "O" || status === "win_X" && this.playerMark === "X") {
        this.audio.play("win");
        this.renderer.triggerCelebration("win");
      } else {
        this.audio.play("lose");
      }
      this.persistStats();
    }
    getMinUndoIndex() {
      if (this.playerMark === "X" && this.history.length > 1) {
        return 1;
      }
      return 0;
    }
    canUndo() {
      return this.screen !== "title" && this.historyIndex > this.getMinUndoIndex();
    }
    canRedo() {
      return this.screen !== "title" && this.historyIndex < this.history.length - 1;
    }
    undo() {
      if (!this.canUndo()) return false;
      this.audio.unlockAndStartBgm();
      this.aiThinkRemaining = 0;
      const minIdx = this.getMinUndoIndex();
      let target = this.historyIndex - 1;
      while (target > minIdx && this.history[target].turn !== this.playerMark) {
        target--;
      }
      this.historyIndex = Math.max(minIdx, target);
      this.screen = getGameStatus(this.currentEntry().board) === "playing" ? "playing" : "gameover";
      this.audio.play("undo");
      vibrateLight(8);
      this.recomputeAdvice();
      this.refreshUI();
      this.syncWindowState();
      return true;
    }
    redo() {
      if (!this.canRedo()) return false;
      this.audio.unlockAndStartBgm();
      this.aiThinkRemaining = 0;
      const maxIdx = this.history.length - 1;
      let target = this.historyIndex + 1;
      while (target < maxIdx && this.history[target].turn !== this.playerMark && getGameStatus(this.history[target].board) === "playing") {
        target++;
      }
      this.historyIndex = Math.min(maxIdx, target);
      this.screen = getGameStatus(this.currentEntry().board) === "playing" ? "playing" : "gameover";
      this.audio.play("redo");
      vibrateLight(8);
      this.recomputeAdvice();
      this.refreshUI();
      this.syncWindowState();
      return true;
    }
    toggleAdvice() {
      this.audio.unlockAndStartBgm();
      this.adviceEnabled = !this.adviceEnabled;
      this.audio.play(this.adviceEnabled ? "advice" : "click");
      vibrateLight(8);
      this.persistStats();
      this.refreshUI();
      this.syncWindowState();
      return this.adviceEnabled;
    }
    syncTitleSideButtons() {
      this.elTitleSideO.classList.toggle("is-active", this.playerMark === "O");
      this.elTitleSideX.classList.toggle("is-active", this.playerMark === "X");
      this.elBtnSideO.classList.toggle("is-active", this.playerMark === "O");
      this.elBtnSideX.classList.toggle("is-active", this.playerMark === "X");
    }
    refreshUI() {
      const entry = this.currentEntry();
      const status = getGameStatus(entry.board);
      const moves = countMoves(entry.board);
      const maxMoves = countMoves(this.history[this.history.length - 1].board);
      this.syncTitleSideButtons();
      this.elMoveCounter.textContent = maxMoves > moves ? `${moves} / ${maxMoves}\u624B\u76EE` : `${moves}\u624B\u76EE`;
      this.elDrawsCount.textContent = `${this.stats.drawsMastered}`;
      this.elTurnBadge.classList.remove("is-o", "is-x", "is-draw");
      if (status === "draw") {
        this.elTurnBadge.classList.add("is-draw");
        this.elTurnText.textContent = "\u5B8C\u5168\u5F15\u304D\u5206\u3051\uFF01";
      } else if (status === "win_O") {
        this.elTurnBadge.classList.add("is-o");
        this.elTurnText.textContent = this.playerMark === "O" ? "\u3042\u306A\u305F\u306E\u52DD\u3061\uFF01" : "AI (\u25CF) \u306E\u52DD\u3061";
      } else if (status === "win_X") {
        this.elTurnBadge.classList.add("is-x");
        this.elTurnText.textContent = this.playerMark === "X" ? "\u3042\u306A\u305F\u306E\u52DD\u3061\uFF01" : "AI (\xD7) \u306E\u52DD\u3061";
      } else if (entry.turn === this.playerMark) {
        this.elTurnBadge.classList.add(this.playerMark === "O" ? "is-o" : "is-x");
        this.elTurnText.textContent = `\u3042\u306A\u305F\u306E\u756A\uFF08${markSymbol(this.playerMark)}\uFF09`;
      } else {
        const aiMark = opponentOf(this.playerMark);
        this.elTurnBadge.classList.add(aiMark === "O" ? "is-o" : "is-x");
        this.elTurnText.textContent = `AI\u601D\u8003\u4E2D\uFF08${markSymbol(aiMark)}\uFF09\u2026`;
      }
      this.elBtnUndo.disabled = !this.canUndo();
      this.elBtnRedo.disabled = !this.canRedo();
      this.elBtnAdvice.classList.toggle("is-on", this.adviceEnabled);
      this.elBtnAdvice.setAttribute("aria-pressed", String(this.adviceEnabled));
      this.elBtnAdvice.textContent = this.adviceEnabled ? "\u30A2\u30C9\u30D0\u30A4\u30B9 ON" : "\u30A2\u30C9\u30D0\u30A4\u30B9 OFF";
      const muted = this.audio.isMuted();
      this.elBtnMute.classList.toggle("is-muted", muted);
      this.elBtnMute.setAttribute("aria-pressed", String(muted));
      this.elBtnMute.textContent = muted ? "\u97F3\u58F0 OFF" : "\u97F3\u58F0 ON";
      this.elCoachPanel.classList.remove("is-warning", "is-success", "is-muted-panel");
      if (status === "draw") {
        this.elCoachPanel.classList.add("is-success");
        this.elCoachTag.textContent = "\u5B8C\u5168\u653B\u7565\u30FB\u5F15\u304D\u5206\u3051";
        this.elCoachBody.textContent = "\u304A\u898B\u4E8B\uFF01\u5B8C\u74A7\u306AAI\u3092\u76F8\u624B\u306B\u4E00\u5207\u9699\u3092\u898B\u305B\u305A\u5F15\u304D\u5206\u3051\u306B\u6301\u3061\u8FBC\u307F\u307E\u3057\u305F\u3002\u5148\u653B\u30FB\u5F8C\u653B\u3092\u5207\u308A\u66FF\u3048\u3066\u5225\u306E\u624B\u9806\u3082\u8A66\u3057\u3066\u307F\u307E\u3057\u3087\u3046\uFF01";
      } else if (status === "win_O" && this.playerMark === "X" || status === "win_X" && this.playerMark === "O") {
        this.elCoachPanel.classList.add("is-warning");
        this.elCoachTag.textContent = "AI\u306B\u653B\u7565\u3055\u308C\u307E\u3057\u305F";
        this.elCoachBody.textContent = "\u9014\u4E2D\u306B\u9699\u304C\u751F\u307E\u308C\u307E\u3057\u305F\u3002\u300C\u4E00\u624B\u623B\u308B\u300D\u3067\u6570\u624B\u524D\u306B\u623B\u308A\u3001\u30A2\u30C9\u30D0\u30A4\u30B9\uFF08\u2605 \u6700\u5584\uFF09\u3092\u898B\u306A\u304C\u3089\u6B63\u3057\u3044\u53D7\u3051\u65B9\u3092\u78BA\u304B\u3081\u3066\u307F\u307E\u3057\u3087\u3046\uFF01";
      } else if (status !== "playing") {
        this.elCoachPanel.classList.add("is-success");
        this.elCoachTag.textContent = "\u52DD\u5229\uFF01";
        this.elCoachBody.textContent = "3\u3064\u63C3\u3048\u307E\u3057\u305F\uFF01\u898B\u4E8B\u306A\u52DD\u5229\u3067\u3059\u3002";
      } else if (entry.turn !== this.playerMark) {
        if (entry.wasMistake && entry.moveNote) {
          this.elCoachPanel.classList.add("is-warning");
          this.elCoachTag.textContent = entry.moveTitle ?? "\u6CE8\u610F";
          this.elCoachBody.textContent = entry.moveNote;
        } else {
          this.elCoachTag.textContent = "AI\u30B3\u30FC\u30C1\u5FDC\u7B54\u4E2D";
          this.elCoachBody.textContent = entry.moveNote ?? "AI\u304C\u6700\u5584\u624B\u3092\u6253\u3063\u3066\u3044\u307E\u3059\u2026";
        }
      } else if (this.adviceEnabled && this.currentAdvice) {
        if (this.currentAdvice.outcome === "lose") {
          this.elCoachPanel.classList.add("is-warning");
        }
        this.elCoachTag.textContent = `\u2605 ${this.currentAdvice.title}`;
        this.elCoachBody.textContent = this.currentAdvice.explanation;
      } else {
        this.elCoachPanel.classList.add("is-muted-panel");
        this.elCoachTag.textContent = "\u5B9F\u6226\u30E2\u30FC\u30C9\uFF08\u30A2\u30C9\u30D0\u30A4\u30B9OFF\uFF09";
        this.elCoachBody.textContent = "\u81EA\u529B\u3067\u6700\u5584\u624B\u3092\u63A2\u3057\u3066\u307F\u307E\u3057\u3087\u3046\uFF01\u8FF7\u3063\u305F\u3068\u304D\u306F\u300C\u30A2\u30C9\u30D0\u30A4\u30B9 ON\u300D\u3092\u62BC\u3059\u3068\u3044\u3064\u3067\u3082\u30D2\u30F3\u30C8\u304C\u898B\u3089\u308C\u307E\u3059\u3002";
      }
      if (status !== "playing" && this.screen !== "title") {
        this.elResultBanner.classList.add("is-visible");
        this.elResultBanner.classList.remove("is-draw", "is-lose", "is-win");
        if (status === "draw") {
          this.elResultBanner.classList.add("is-draw");
          this.elResultTitle.textContent = "\u5B8C\u5168\u5F15\u304D\u5206\u3051\u9054\u6210\uFF01";
          this.elResultSub.textContent = "\u6700\u5584\u624B\u9806\u3092\u30DE\u30B9\u30BF\u30FC\u3057\u307E\u3057\u305F";
        } else if (status === "win_O" && this.playerMark === "O" || status === "win_X" && this.playerMark === "X") {
          this.elResultBanner.classList.add("is-win");
          this.elResultTitle.textContent = "\u3042\u306A\u305F\u306E\u52DD\u3061\uFF01";
          this.elResultSub.textContent = "\u7D20\u6674\u3089\u3057\u3044\u4E00\u5C40\u3067\u3057\u305F";
        } else {
          this.elResultBanner.classList.add("is-lose");
          this.elResultTitle.textContent = "AI\u306E\u52DD\u3061";
          this.elResultSub.textContent = "\u4E00\u624B\u623B\u3063\u3066\u5225\u30EB\u30FC\u30C8\u3092\u7814\u7A76\u3067\u304D\u307E\u3059";
        }
      } else {
        this.elResultBanner.classList.remove("is-visible");
      }
    }
    bindEvents() {
      this.elTitleSideO.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.playerMark = "O";
        this.syncTitleSideButtons();
      });
      this.elTitleSideX.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.playerMark = "X";
        this.syncTitleSideButtons();
      });
      this.elBtnStart.addEventListener("click", () => {
        this.startGame(this.playerMark);
      });
      this.elBtnSideO.addEventListener("click", () => {
        if (this.screen === "title") {
          this.startGame("O");
          return;
        }
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        vibrateLight(8);
        this.initGameHistory("O", true);
        this.persistStats();
      });
      this.elBtnSideX.addEventListener("click", () => {
        if (this.screen === "title") {
          this.startGame("X");
          return;
        }
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        vibrateLight(8);
        this.initGameHistory("X", true);
        this.persistStats();
      });
      this.elBtnUndo.addEventListener("click", () => this.undo());
      this.elBtnRedo.addEventListener("click", () => this.redo());
      this.elBtnReset.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        vibrateLight(10);
        this.initGameHistory(this.playerMark, true);
      });
      this.elBtnAdvice.addEventListener("click", () => this.toggleAdvice());
      this.elBtnMute.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        const nowMuted = this.audio.toggleMute();
        if (!nowMuted) this.audio.play("click");
        this.persistStats();
        this.refreshUI();
      });
      this.elBtnPlayAgain.addEventListener("click", () => {
        this.audio.unlockAndStartBgm();
        this.audio.play("click");
        this.initGameHistory(this.playerMark, true);
      });
      this.elBtnReviewUndo.addEventListener("click", () => {
        this.undo();
      });
      this.canvas.addEventListener("pointermove", (e) => {
        if (e.pointerType === "touch") return;
        const cell = this.renderer.getCellAtClientPoint(e.clientX, e.clientY);
        this.hoveredCell = cell;
        this.canvas.style.cursor = cell !== null && this.screen === "playing" && this.isPlayerTurn() && this.currentEntry().board[cell] === null ? "pointer" : "default";
      });
      this.canvas.addEventListener("pointerleave", () => {
        this.hoveredCell = null;
        this.canvas.style.cursor = "default";
      });
      this.canvas.addEventListener("pointerdown", (e) => {
        this.audio.unlockAndStartBgm();
        const cell = this.renderer.getCellAtClientPoint(e.clientX, e.clientY);
        if (cell !== null) {
          this.focusedCell = null;
          this.placePlayerMove(cell);
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title") {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            this.startGame(this.playerMark);
          }
          return;
        }
        if (e.key === "z" || e.key === "Z" || e.key === "Backspace" && !e.metaKey) {
          e.preventDefault();
          this.undo();
          return;
        }
        if (e.key === "y" || e.key === "Y") {
          e.preventDefault();
          this.redo();
          return;
        }
        if (e.key === "h" || e.key === "H") {
          e.preventDefault();
          this.toggleAdvice();
          return;
        }
        if (e.key === "r" || e.key === "R") {
          e.preventDefault();
          this.initGameHistory(this.playerMark, true);
          return;
        }
        if (e.key >= "1" && e.key <= "9") {
          this.placePlayerMove(Number(e.key) - 1);
          return;
        }
        let dCol = 0;
        let dRow = 0;
        if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") dCol = -1;
        else if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") dCol = 1;
        else if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") dRow = -1;
        else if (e.key === "ArrowDown" || e.key === "s" || e.key === "S") dRow = 1;
        if (dCol !== 0 || dRow !== 0) {
          e.preventDefault();
          const cur = this.focusedCell ?? 4;
          const col = (cur % 3 + dCol + 3) % 3;
          const row = (Math.floor(cur / 3) + dRow + 3) % 3;
          this.focusedCell = row * 3 + col;
          return;
        }
        if ((e.key === "Enter" || e.key === " ") && this.focusedCell !== null) {
          e.preventDefault();
          this.placePlayerMove(this.focusedCell);
        }
      });
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("orientationchange", this.handleResize);
    }
    handleResize = () => {
      this.renderer.resize();
    };
    pollHardwareGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
      if (this.screen === "title") {
        if (justPressed(0) || justPressed(9)) {
          this.startGame(this.playerMark);
        }
      } else {
        if (this.gamepadCooldown <= 0) {
          let dCol = 0;
          let dRow = 0;
          const axX = pad.axes[0] ?? 0;
          const axY = pad.axes[1] ?? 0;
          if (pressed(14) || axX < -0.5) dCol = -1;
          else if (pressed(15) || axX > 0.5) dCol = 1;
          if (pressed(12) || axY < -0.5) dRow = -1;
          else if (pressed(13) || axY > 0.5) dRow = 1;
          if (dCol !== 0 || dRow !== 0) {
            const cur = this.focusedCell ?? 4;
            const col = (cur % 3 + dCol + 3) % 3;
            const row = (Math.floor(cur / 3) + dRow + 3) % 3;
            this.focusedCell = row * 3 + col;
            this.gamepadCooldown = 0.2;
          }
        }
        if (justPressed(0) && this.focusedCell !== null) {
          this.placePlayerMove(this.focusedCell);
        } else if (justPressed(1) || justPressed(4)) {
          this.undo();
        } else if (justPressed(5)) {
          this.redo();
        } else if (justPressed(3)) {
          this.toggleAdvice();
        }
      }
      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
    }
    stepSimulation(dt) {
      if (this.paused) return;
      if (this.screen === "title") {
        this.demoTimer -= dt;
        if (this.demoTimer <= 0) {
          if (this.demoStep >= DEMO_MOVES.length) {
            this.demoBoard = createEmptyBoard();
            this.demoStep = 0;
            this.demoLastMove = null;
            this.demoTimer = 0.8;
          } else {
            const m = DEMO_MOVES[this.demoStep];
            this.demoBoard = cloneBoard(this.demoBoard);
            this.demoBoard[m.cell] = m.mark;
            this.demoLastMove = m.cell;
            this.demoStep++;
            this.demoTimer = this.demoStep >= DEMO_MOVES.length ? 1.8 : 0.78;
          }
        }
      } else if (this.aiThinkRemaining > 0) {
        this.aiThinkRemaining -= dt;
        if (this.aiThinkRemaining <= 0) {
          this.aiThinkRemaining = 0;
          this.performAiMove();
        }
      }
      this.pollHardwareGamepad(dt);
      const activeBoard = this.screen === "title" ? this.demoBoard : this.currentEntry().board;
      const activeLastMove = this.screen === "title" ? this.demoLastMove : this.currentEntry().lastMove;
      this.renderer.update(dt, {
        board: activeBoard,
        lastMove: activeLastMove,
        playerMark: this.playerMark,
        isPlayerTurn: this.isPlayerTurn(),
        isGameOver: this.currentStatus() !== "playing",
        advice: this.currentAdvice,
        showAdvice: this.adviceEnabled,
        hoveredCell: this.hoveredCell,
        focusedCell: this.focusedCell,
        isTitleDemo: this.screen === "title"
      });
    }
    renderFrame() {
      const activeBoard = this.screen === "title" ? this.demoBoard : this.currentEntry().board;
      const activeLastMove = this.screen === "title" ? this.demoLastMove : this.currentEntry().lastMove;
      this.renderer.render({
        board: activeBoard,
        lastMove: activeLastMove,
        playerMark: this.playerMark,
        isPlayerTurn: this.isPlayerTurn(),
        isGameOver: this.currentStatus() !== "playing",
        advice: this.currentAdvice,
        showAdvice: this.adviceEnabled,
        hoveredCell: this.hoveredCell,
        focusedCell: this.focusedCell,
        isTitleDemo: this.screen === "title"
      });
    }
    loop = (now) => {
      const dt = Math.min(0.1, Math.max(1e-3, (now - this.lastRafTime) / 1e3));
      this.lastRafTime = now;
      this.stepSimulation(dt);
      this.renderFrame();
      this.rafId = requestAnimationFrame(this.loop);
    };
    syncWindowState() {
      if (!window.game) return;
      const entry = this.currentEntry();
      window.game.state = {
        screen: this.screen,
        score: this.stats.drawsMastered,
        lives: 1,
        player: {
          mark: this.playerMark,
          turn: entry.turn,
          moveCount: countMoves(entry.board),
          historyIndex: this.historyIndex,
          historyLength: this.history.length,
          adviceEnabled: this.adviceEnabled,
          status: getGameStatus(entry.board)
        },
        board: cloneBoard(entry.board),
        advice: this.currentAdvice
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        state: {
          screen: this.screen,
          score: this.stats.drawsMastered,
          lives: 1,
          player: {
            mark: this.playerMark,
            turn: "O",
            moveCount: 0,
            historyIndex: 0,
            historyLength: 1,
            adviceEnabled: this.adviceEnabled,
            status: "playing"
          },
          board: createEmptyBoard(),
          advice: null
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.016));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
          self.renderFrame();
          self.syncWindowState();
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
          self.lastRafTime = performance.now();
        },
        placeAt(cellIndex) {
          return self.placePlayerMove(cellIndex);
        },
        undo() {
          return self.undo();
        },
        redo() {
          return self.redo();
        },
        selectSide(mark) {
          self.initGameHistory(mark, true);
        },
        toggleAdvice() {
          return self.toggleAdvice();
        }
      };
      this.syncWindowState();
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      } catch {
      }
    }
    new MarubatsuLabGame();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void boot());
  } else {
    void boot();
  }
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ob3dsZXIvZGlzdC9ob3dsZXIuanMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9taW5pbWF4LnRzIiwgIi4uL3NyYy9ib2FyZFJlbmRlcmVyLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvbWFpbi50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCB7IEhvd2wsIEhvd2xlciB9IGZyb20gJ2hvd2xlcic7XG5cbmV4cG9ydCB0eXBlIFNmeE5hbWUgPVxuICB8ICdwbGFjZV9vJ1xuICB8ICdwbGFjZV94J1xuICB8ICdhZHZpY2UnXG4gIHwgJ3VuZG8nXG4gIHwgJ3JlZG8nXG4gIHwgJ2RyYXcnXG4gIHwgJ2xvc2UnXG4gIHwgJ3dpbidcbiAgfCAnY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeE5hbWUsIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICBzcmM6IFsnYXNzZXRzL2F1ZGlvL2JnbV9zdHVkeS5tcDMnXSxcbiAgICAgIGxvb3A6IHRydWUsXG4gICAgICB2b2x1bWU6IDAuMjQsXG4gICAgICBwcmVsb2FkOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgY29uc3Qgc2Z4TWFwOiBSZWNvcmQ8U2Z4TmFtZSwgeyBwYXRoOiBzdHJpbmc7IHZvbHVtZTogbnVtYmVyIH0+ID0ge1xuICAgICAgcGxhY2VfbzogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZV9vLndhdicsIHZvbHVtZTogMC41NSB9LFxuICAgICAgcGxhY2VfeDogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZV94LndhdicsIHZvbHVtZTogMC41MiB9LFxuICAgICAgYWR2aWNlOiB7IHBhdGg6ICdhc3NldHMvYXVkaW8vc2Z4X2FkdmljZS53YXYnLCB2b2x1bWU6IDAuNDUgfSxcbiAgICAgIHVuZG86IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfdW5kby53YXYnLCB2b2x1bWU6IDAuNDggfSxcbiAgICAgIHJlZG86IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfcmVkby53YXYnLCB2b2x1bWU6IDAuNDggfSxcbiAgICAgIGRyYXc6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfZHJhdy53YXYnLCB2b2x1bWU6IDAuNTggfSxcbiAgICAgIGxvc2U6IHsgcGF0aDogJ2Fzc2V0cy9hdWRpby9zZnhfbG9zZS53YXYnLCB2b2x1bWU6IDAuNTIgfSxcbiAgICAgIHdpbjogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3NmeF93aW4ud2F2Jywgdm9sdW1lOiAwLjU4IH0sXG4gICAgICBjbGljazogeyBwYXRoOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLCB2b2x1bWU6IDAuNDAgfSxcbiAgICB9O1xuXG4gICAgKE9iamVjdC5rZXlzKHNmeE1hcCkgYXMgU2Z4TmFtZVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGNvbnN0IGNmZyA9IHNmeE1hcFtrZXldO1xuICAgICAgdGhpcy5zZnhba2V5XSA9IG5ldyBIb3dsKHtcbiAgICAgICAgc3JjOiBbY2ZnLnBhdGhdLFxuICAgICAgICB2b2x1bWU6IGNmZy52b2x1bWUsXG4gICAgICAgIHByZWxvYWQ6IHRydWUsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgICB2b2lkIEhvd2xlci5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgYXVkaW8gY29udGV4dCByZXN1bWUgZXJyb3JzXG4gICAgICB9XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkICYmIHRoaXMuYmdtICYmICF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBIb3dsZXIubXV0ZShtdXRlZCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmICF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLnNldE11dGVkKCF0aGlzLm11dGVkKTtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnhbbmFtZV07XG4gICAgaWYgKHNvdW5kKSB7XG4gICAgICB0cnkge1xuICAgICAgICBzb3VuZC5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIHBsYXliYWNrIGVycm9yc1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQWR2aWNlSW5mbywgQm9hcmQsIEdhbWVTdGF0dXMsIE1hcmssIE1vdmVFdmFsdWF0aW9uLCBPdXRjb21lIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBXSU5fTElORVM6IHJlYWRvbmx5IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXVtdID0gW1xuICBbMCwgMSwgMl0sXG4gIFszLCA0LCA1XSxcbiAgWzYsIDcsIDhdLFxuICBbMCwgMywgNl0sXG4gIFsxLCA0LCA3XSxcbiAgWzIsIDUsIDhdLFxuICBbMCwgNCwgOF0sXG4gIFsyLCA0LCA2XSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT1JORVJTID0gWzAsIDIsIDYsIDhdIGFzIGNvbnN0O1xuZXhwb3J0IGNvbnN0IEVER0VTID0gWzEsIDMsIDUsIDddIGFzIGNvbnN0O1xuZXhwb3J0IGNvbnN0IENFTlRFUiA9IDQ7XG5cbmV4cG9ydCBjb25zdCBDRUxMX0xBQkVMUyA9IFsnQTEnLCAnQjEnLCAnQzEnLCAnQTInLCAnQjInLCAnQzInLCAnQTMnLCAnQjMnLCAnQzMnXSBhcyBjb25zdDtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUVtcHR5Qm9hcmQoKTogQm9hcmQge1xuICByZXR1cm4gW251bGwsIG51bGwsIG51bGwsIG51bGwsIG51bGwsIG51bGwsIG51bGwsIG51bGwsIG51bGxdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY2xvbmVCb2FyZChib2FyZDogQm9hcmQpOiBCb2FyZCB7XG4gIHJldHVybiBbLi4uYm9hcmRdIGFzIEJvYXJkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gb3Bwb25lbnRPZihtYXJrOiBNYXJrKTogTWFyayB7XG4gIHJldHVybiBtYXJrID09PSAnTycgPyAnWCcgOiAnTyc7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBtYXJrU3ltYm9sKG1hcms6IE1hcmspOiBzdHJpbmcge1xuICByZXR1cm4gbWFyayA9PT0gJ08nID8gJ1x1MjVDRicgOiAnXHUwMEQ3Jztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFdpbm5pbmdMaW5lKGJvYXJkOiBCb2FyZCk6IHsgd2lubmVyOiBNYXJrOyBsaW5lOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlcl0gfSB8IG51bGwge1xuICBmb3IgKGNvbnN0IGxpbmUgb2YgV0lOX0xJTkVTKSB7XG4gICAgY29uc3QgW2EsIGIsIGNdID0gbGluZTtcbiAgICBjb25zdCB2ID0gYm9hcmRbYV07XG4gICAgaWYgKHYgIT09IG51bGwgJiYgdiA9PT0gYm9hcmRbYl0gJiYgdiA9PT0gYm9hcmRbY10pIHtcbiAgICAgIHJldHVybiB7IHdpbm5lcjogdiwgbGluZSB9O1xuICAgIH1cbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEdhbWVTdGF0dXMoYm9hcmQ6IEJvYXJkKTogR2FtZVN0YXR1cyB7XG4gIGNvbnN0IHdpbiA9IGdldFdpbm5pbmdMaW5lKGJvYXJkKTtcbiAgaWYgKHdpbikge1xuICAgIHJldHVybiB3aW4ud2lubmVyID09PSAnTycgPyAnd2luX08nIDogJ3dpbl9YJztcbiAgfVxuICBpZiAoYm9hcmQuZXZlcnkoKGMpID0+IGMgIT09IG51bGwpKSB7XG4gICAgcmV0dXJuICdkcmF3JztcbiAgfVxuICByZXR1cm4gJ3BsYXlpbmcnO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY291bnRNb3Zlcyhib2FyZDogQm9hcmQpOiBudW1iZXIge1xuICBsZXQgbiA9IDA7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgOTsgaSsrKSB7XG4gICAgaWYgKGJvYXJkW2ldICE9PSBudWxsKSBuKys7XG4gIH1cbiAgcmV0dXJuIG47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRFbXB0eUNlbGxzKGJvYXJkOiBCb2FyZCk6IG51bWJlcltdIHtcbiAgY29uc3QgcmVzOiBudW1iZXJbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDk7IGkrKykge1xuICAgIGlmIChib2FyZFtpXSA9PT0gbnVsbCkgcmVzLnB1c2goaSk7XG4gIH1cbiAgcmV0dXJuIHJlcztcbn1cblxuLy8gTWVtb2l6ZWQgbWluaW1heDogcmV0dXJucyBzY29yZSBmcm9tIHBlcnNwZWN0aXZlIG9mIGB0dXJuYCBwbGF5ZXIuXG4vLyBTY29yZSA+IDA6IGZvcmNlZCB3aW4gKGhpZ2hlciA9IGZhc3RlciB3aW4sIDEwIC0gZGVwdGgpXG4vLyBTY29yZSA9PSAwOiBmb3JjZWQgZHJhd1xuLy8gU2NvcmUgPCAwOiBmb3JjZWQgbG9zcyAobGVzcyBuZWdhdGl2ZSA9IHNsb3dlciBsb3NzLCBkZXB0aCAtIDEwKVxuY29uc3QgbWluaW1heENhY2hlID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuZnVuY3Rpb24gYm9hcmRLZXkoYm9hcmQ6IEJvYXJkLCB0dXJuOiBNYXJrKTogc3RyaW5nIHtcbiAgbGV0IHMgPSB0dXJuO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDk7IGkrKykge1xuICAgIHMgKz0gYm9hcmRbaV0gPz8gJy4nO1xuICB9XG4gIHJldHVybiBzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbWluaW1heFNjb3JlKGJvYXJkOiBCb2FyZCwgdHVybjogTWFyaywgZGVwdGggPSAwKTogbnVtYmVyIHtcbiAgY29uc3Qgd2luID0gZ2V0V2lubmluZ0xpbmUoYm9hcmQpO1xuICBpZiAod2luKSB7XG4gICAgcmV0dXJuIHdpbi53aW5uZXIgPT09IHR1cm4gPyAxMCAtIGRlcHRoIDogZGVwdGggLSAxMDtcbiAgfVxuICBpZiAoYm9hcmQuZXZlcnkoKGMpID0+IGMgIT09IG51bGwpKSB7XG4gICAgcmV0dXJuIDA7XG4gIH1cblxuICBjb25zdCBrZXkgPSBib2FyZEtleShib2FyZCwgdHVybik7XG4gIGNvbnN0IGNhY2hlZCA9IG1pbmltYXhDYWNoZS5nZXQoa2V5KTtcbiAgaWYgKGNhY2hlZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgLy8gUmUtYWRqdXN0IGNhY2hlZCB2YWx1ZSByZWxhdGl2ZSB0byBjdXJyZW50IGRlcHRoXG4gICAgaWYgKGNhY2hlZCA+IDApIHJldHVybiBjYWNoZWQgLSBkZXB0aDtcbiAgICBpZiAoY2FjaGVkIDwgMCkgcmV0dXJuIGNhY2hlZCArIGRlcHRoO1xuICAgIHJldHVybiAwO1xuICB9XG5cbiAgbGV0IGJlc3QgPSAtSW5maW5pdHk7XG4gIGNvbnN0IG5leHQgPSBvcHBvbmVudE9mKHR1cm4pO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDk7IGkrKykge1xuICAgIGlmIChib2FyZFtpXSA9PT0gbnVsbCkge1xuICAgICAgYm9hcmRbaV0gPSB0dXJuO1xuICAgICAgY29uc3QgdmFsID0gLW1pbmltYXhTY29yZShib2FyZCwgbmV4dCwgZGVwdGggKyAxKTtcbiAgICAgIGJvYXJkW2ldID0gbnVsbDtcbiAgICAgIGlmICh2YWwgPiBiZXN0KSBiZXN0ID0gdmFsO1xuICAgIH1cbiAgfVxuXG4gIC8vIFN0b3JlIG5vcm1hbGl6ZWQgdG8gZGVwdGggMFxuICBsZXQgbm9ybWFsaXplZCA9IDA7XG4gIGlmIChiZXN0ID4gMCkgbm9ybWFsaXplZCA9IGJlc3QgKyBkZXB0aDtcbiAgZWxzZSBpZiAoYmVzdCA8IDApIG5vcm1hbGl6ZWQgPSBiZXN0IC0gZGVwdGg7XG4gIG1pbmltYXhDYWNoZS5zZXQoa2V5LCBub3JtYWxpemVkKTtcbiAgcmV0dXJuIGJlc3Q7XG59XG5cbmZ1bmN0aW9uIG91dGNvbWVTaWduKHNjb3JlOiBudW1iZXIpOiAtMSB8IDAgfCAxIHtcbiAgaWYgKHNjb3JlID4gMCkgcmV0dXJuIDE7XG4gIGlmIChzY29yZSA8IDApIHJldHVybiAtMTtcbiAgcmV0dXJuIDA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUFsbE1vdmVzKGJvYXJkOiBCb2FyZCwgdHVybjogTWFyayk6IFJlY29yZDxudW1iZXIsIG51bWJlcj4ge1xuICBjb25zdCBjb3B5ID0gY2xvbmVCb2FyZChib2FyZCk7XG4gIGNvbnN0IG5leHQgPSBvcHBvbmVudE9mKHR1cm4pO1xuICBjb25zdCB2YWx1ZXM6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7fTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA5OyBpKyspIHtcbiAgICBpZiAoY29weVtpXSA9PT0gbnVsbCkge1xuICAgICAgY29weVtpXSA9IHR1cm47XG4gICAgICBjb25zdCBzY29yZSA9IC1taW5pbWF4U2NvcmUoY29weSwgbmV4dCwgMSk7XG4gICAgICBjb3B5W2ldID0gbnVsbDtcbiAgICAgIHZhbHVlc1tpXSA9IHNjb3JlO1xuICAgIH1cbiAgfVxuICByZXR1cm4gdmFsdWVzO1xufVxuXG5mdW5jdGlvbiBmaW5kSW1tZWRpYXRlV2lubmluZ01vdmVzKGJvYXJkOiBCb2FyZCwgbWFyazogTWFyayk6IG51bWJlcltdIHtcbiAgY29uc3Qgd2luczogbnVtYmVyW10gPSBbXTtcbiAgY29uc3QgY29weSA9IGNsb25lQm9hcmQoYm9hcmQpO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDk7IGkrKykge1xuICAgIGlmIChjb3B5W2ldID09PSBudWxsKSB7XG4gICAgICBjb3B5W2ldID0gbWFyaztcbiAgICAgIGlmIChnZXRXaW5uaW5nTGluZShjb3B5KT8ud2lubmVyID09PSBtYXJrKSB7XG4gICAgICAgIHdpbnMucHVzaChpKTtcbiAgICAgIH1cbiAgICAgIGNvcHlbaV0gPSBudWxsO1xuICAgIH1cbiAgfVxuICByZXR1cm4gd2lucztcbn1cblxuZnVuY3Rpb24gY291bnRUaHJlYXRzQWZ0ZXIoYm9hcmQ6IEJvYXJkLCBtb3ZlOiBudW1iZXIsIG1hcms6IE1hcmspOiBudW1iZXIge1xuICBjb25zdCBjb3B5ID0gY2xvbmVCb2FyZChib2FyZCk7XG4gIGNvcHlbbW92ZV0gPSBtYXJrO1xuICByZXR1cm4gZmluZEltbWVkaWF0ZVdpbm5pbmdNb3Zlcyhjb3B5LCBtYXJrKS5sZW5ndGg7XG59XG5cbmZ1bmN0aW9uIGZpbmRGb3JrTW92ZXMoYm9hcmQ6IEJvYXJkLCBtYXJrOiBNYXJrKTogbnVtYmVyW10ge1xuICBjb25zdCBmb3JrczogbnVtYmVyW10gPSBbXTtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCA5OyBpKyspIHtcbiAgICBpZiAoYm9hcmRbaV0gPT09IG51bGwgJiYgY291bnRUaHJlYXRzQWZ0ZXIoYm9hcmQsIGksIG1hcmspID49IDIpIHtcbiAgICAgIGZvcmtzLnB1c2goaSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBmb3Jrcztcbn1cblxuLy8gU3RyYXRlZ2ljIHByaW9yaXR5IHdoZW4gcGlja2luZyB0aGUgc2luZ2xlIG1vc3QgaW5zdHJ1Y3RpdmUgcHJpbWFyeSBtb3ZlIGFtb25nIGVxdWFsbHkgb3B0aW1hbCBtb3Zlc1xuZnVuY3Rpb24gcGlja1ByaW1hcnlNb3ZlKGJlc3RNb3ZlczogbnVtYmVyW10sIGJvYXJkOiBCb2FyZCwgbWFyazogTWFyayk6IG51bWJlciB7XG4gIGlmIChiZXN0TW92ZXMubGVuZ3RoID09PSAxKSByZXR1cm4gYmVzdE1vdmVzWzBdO1xuICBjb25zdCBvcHAgPSBvcHBvbmVudE9mKG1hcmspO1xuICBjb25zdCBtb3Zlc1BsYXllZCA9IGNvdW50TW92ZXMoYm9hcmQpO1xuXG4gIC8vIE9wZW5pbmc6IHByZWZlciBjZW50ZXIgZmlyc3QgYXMgZWFzaWVzdCB0byBsZWFybiwgdGhlbiB0b3AtbGVmdCBjb3JuZXJcbiAgaWYgKG1vdmVzUGxheWVkID09PSAwKSB7XG4gICAgaWYgKGJlc3RNb3Zlcy5pbmNsdWRlcyhDRU5URVIpKSByZXR1cm4gQ0VOVEVSO1xuICB9XG5cbiAgLy8gUHJlZmVyIGltbWVkaWF0ZSBmb3JrIGNyZWF0aW9uXG4gIGZvciAoY29uc3QgbSBvZiBiZXN0TW92ZXMpIHtcbiAgICBpZiAoY291bnRUaHJlYXRzQWZ0ZXIoYm9hcmQsIG0sIG1hcmspID49IDIpIHJldHVybiBtO1xuICB9XG5cbiAgLy8gUHJlZmVyIGNlbnRlciBpZiBhdmFpbGFibGUgYW5kIG9wdGltYWxcbiAgaWYgKGJlc3RNb3Zlcy5pbmNsdWRlcyhDRU5URVIpKSByZXR1cm4gQ0VOVEVSO1xuXG4gIC8vIFByZWZlciBibG9ja2luZyBvcHBvbmVudCBmb3JrIGRpcmVjdGx5IGlmIG9wdGltYWxcbiAgY29uc3Qgb3BwRm9ya3MgPSBmaW5kRm9ya01vdmVzKGJvYXJkLCBvcHApO1xuICBmb3IgKGNvbnN0IG0gb2YgYmVzdE1vdmVzKSB7XG4gICAgaWYgKG9wcEZvcmtzLmluY2x1ZGVzKG0pKSByZXR1cm4gbTtcbiAgfVxuXG4gIC8vIFByZWZlciBjb3JuZXJzIG92ZXIgZWRnZXMgdW5sZXNzIGVkZ2VzIGFyZSBzcGVjaWZpY2FsbHkgcmVxdWlyZWQgKGUuZy4gb3Bwb3NpdGUtY29ybmVyIGRlZmVuc2UpXG4gIGZvciAoY29uc3QgYyBvZiBDT1JORVJTKSB7XG4gICAgaWYgKGJlc3RNb3Zlcy5pbmNsdWRlcyhjKSkgcmV0dXJuIGM7XG4gIH1cbiAgcmV0dXJuIGJlc3RNb3Zlc1swXTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEJlc3RBaU1vdmUoYm9hcmQ6IEJvYXJkLCBhaU1hcms6IE1hcmspOiBudW1iZXIge1xuICBjb25zdCBlbXB0eSA9IGdldEVtcHR5Q2VsbHMoYm9hcmQpO1xuICBpZiAoZW1wdHkubGVuZ3RoID09PSAwKSByZXR1cm4gLTE7XG5cbiAgY29uc3QgbW92ZVZhbHVlcyA9IGV2YWx1YXRlQWxsTW92ZXMoYm9hcmQsIGFpTWFyayk7XG4gIGxldCBiZXN0U2NvcmUgPSAtSW5maW5pdHk7XG4gIGZvciAoY29uc3QgaWR4IG9mIGVtcHR5KSB7XG4gICAgaWYgKG1vdmVWYWx1ZXNbaWR4XSA+IGJlc3RTY29yZSkge1xuICAgICAgYmVzdFNjb3JlID0gbW92ZVZhbHVlc1tpZHhdO1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IG9wdGltYWxNb3ZlcyA9IGVtcHR5LmZpbHRlcigoaWR4KSA9PiBtb3ZlVmFsdWVzW2lkeF0gPT09IGJlc3RTY29yZSk7XG5cbiAgLy8gSWYgQUkgZ29lcyBmaXJzdCBvbiBlbXB0eSBib2FyZCwgY2VudGVyIG9yIGNvcm5lciBnaXZlcyBjbGFzc2ljIGluc3RydWN0aXZlIHN0dWR5IGxpbmVzXG4gIGlmIChlbXB0eS5sZW5ndGggPT09IDkpIHtcbiAgICAvLyBBbHRlcm5hdGUvcGljayBjb3JuZXIgb3IgY2VudGVyIGNsZWFubHk6IGNlbnRlciBpcyBzdXBlciBjbGFzc2ljLCBjb3JuZXIgdGVzdHMgY2VudGVyIGRlZmVuc2VcbiAgICByZXR1cm4gQ0VOVEVSO1xuICB9XG5cbiAgcmV0dXJuIHBpY2tQcmltYXJ5TW92ZShvcHRpbWFsTW92ZXMsIGJvYXJkLCBhaU1hcmspO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UGxheWVyQWR2aWNlKGJvYXJkOiBCb2FyZCwgcGxheWVyTWFyazogTWFyayk6IEFkdmljZUluZm8gfCBudWxsIHtcbiAgaWYgKGdldEdhbWVTdGF0dXMoYm9hcmQpICE9PSAncGxheWluZycpIHJldHVybiBudWxsO1xuXG4gIGNvbnN0IGVtcHR5ID0gZ2V0RW1wdHlDZWxscyhib2FyZCk7XG4gIGlmIChlbXB0eS5sZW5ndGggPT09IDApIHJldHVybiBudWxsO1xuXG4gIGNvbnN0IG9wcCA9IG9wcG9uZW50T2YocGxheWVyTWFyayk7XG4gIGNvbnN0IG1vdmVWYWx1ZXMgPSBldmFsdWF0ZUFsbE1vdmVzKGJvYXJkLCBwbGF5ZXJNYXJrKTtcblxuICAvLyBHcm91cCBieSBvdXRjb21lIHNpZ24gKCsxIHdpbiwgMCBkcmF3LCAtMSBsb3NlKSBzbyBhbGwgbW92ZXMgYWNoaWV2aW5nIHRoZSBiZXN0IG91dGNvbWUgYXJlIGhpZ2hsaWdodGVkXG4gIGxldCBtYXhPdXRjb21lID0gLTE7XG4gIGxldCBtYXhFeGFjdFNjb3JlID0gLUluZmluaXR5O1xuICBmb3IgKGNvbnN0IGlkeCBvZiBlbXB0eSkge1xuICAgIGNvbnN0IHMgPSBvdXRjb21lU2lnbihtb3ZlVmFsdWVzW2lkeF0pO1xuICAgIGlmIChzID4gbWF4T3V0Y29tZSkgbWF4T3V0Y29tZSA9IHM7XG4gICAgaWYgKG1vdmVWYWx1ZXNbaWR4XSA+IG1heEV4YWN0U2NvcmUpIG1heEV4YWN0U2NvcmUgPSBtb3ZlVmFsdWVzW2lkeF07XG4gIH1cblxuICAvLyBGb3Igd2lucywgaGlnaGxpZ2h0IHRoZSBmYXN0ZXN0IHdpbm5pbmcgbW92ZXM7IGZvciBkcmF3cywgaGlnaGxpZ2h0IGFsbCBkcmF3LXByZXNlcnZpbmcgbW92ZXNcbiAgY29uc3QgYmVzdE1vdmVzID1cbiAgICBtYXhPdXRjb21lID09PSAxXG4gICAgICA/IGVtcHR5LmZpbHRlcigoaWR4KSA9PiBtb3ZlVmFsdWVzW2lkeF0gPT09IG1heEV4YWN0U2NvcmUpXG4gICAgICA6IG1heE91dGNvbWUgPT09IDBcbiAgICAgID8gZW1wdHkuZmlsdGVyKChpZHgpID0+IG91dGNvbWVTaWduKG1vdmVWYWx1ZXNbaWR4XSkgPT09IDApXG4gICAgICA6IGVtcHR5LmZpbHRlcigoaWR4KSA9PiBtb3ZlVmFsdWVzW2lkeF0gPT09IG1heEV4YWN0U2NvcmUpO1xuXG4gIGNvbnN0IHByaW1hcnlNb3ZlID0gcGlja1ByaW1hcnlNb3ZlKGJlc3RNb3ZlcywgYm9hcmQsIHBsYXllck1hcmspO1xuICBjb25zdCBvdXRjb21lOiBPdXRjb21lID0gbWF4T3V0Y29tZSA+IDAgPyAnd2luJyA6IG1heE91dGNvbWUgPT09IDAgPyAnZHJhdycgOiAnbG9zZSc7XG4gIGNvbnN0IG1vdmVzUGxheWVkID0gY291bnRNb3Zlcyhib2FyZCk7XG4gIGNvbnN0IGNlbGxOYW1lID0gQ0VMTF9MQUJFTFNbcHJpbWFyeU1vdmVdO1xuXG4gIC8vIERldGVybWluZSBjbGVhciwgaW5zaWdodGZ1bCBKYXBhbmVzZSBjb2FjaGluZyBleHBsYW5hdGlvblxuICBsZXQgdGl0bGUgPSAnXHU2NzAwXHU1NTg0XHUzMDZFXHU0RTAwXHU2MjRCJztcbiAgbGV0IGV4cGxhbmF0aW9uID0gYCR7Y2VsbE5hbWV9XHUzMDZCXHU3RjZFXHUzMDRGXHUzMDY4XHUzMDAxXHU1RjE1XHUzMDREXHU1MjA2XHUzMDUxXHU0RUU1XHU0RTBBXHUzMDkyXHU3OEJBXHU1QjlGXHUzMDZCXHU3REFEXHU2MzAxXHUzMDY3XHUzMDREXHUzMDdFXHUzMDU5XHUzMDAyYDtcblxuICBjb25zdCBpbW1lZGlhdGVXaW5zID0gZmluZEltbWVkaWF0ZVdpbm5pbmdNb3Zlcyhib2FyZCwgcGxheWVyTWFyayk7XG4gIGNvbnN0IG9wcEltbWVkaWF0ZVdpbnMgPSBmaW5kSW1tZWRpYXRlV2lubmluZ01vdmVzKGJvYXJkLCBvcHApO1xuXG4gIGlmIChpbW1lZGlhdGVXaW5zLmxlbmd0aCA+IDAgJiYgYmVzdE1vdmVzLmluY2x1ZGVzKGltbWVkaWF0ZVdpbnNbMF0pKSB7XG4gICAgdGl0bGUgPSAnXHU1MkREXHU1MjI5XHUzMDZFXHU0RTAwXHU2MjRCXHVGRjAxJztcbiAgICBleHBsYW5hdGlvbiA9IGAke2NlbGxOYW1lfVx1MzA2Qlx1N0Y2RVx1MzA0Rlx1MzA2ODNcdTMwNjRcdTRFMjZcdTMwNzNcdTMwMDFcdTUyRERcdTUyMjlcdTMwNENcdTZDN0FcdTMwN0VcdTMwOEFcdTMwN0VcdTMwNTlcdUZGMDFgO1xuICB9IGVsc2UgaWYgKG91dGNvbWUgPT09ICdsb3NlJykge1xuICAgIHRpdGxlID0gJ1x1MzBENFx1MzBGM1x1MzBDMVx1RkYwOFx1ODk4Qlx1NzZGNFx1MzA1N1x1NjNBOFx1NTk2OFx1RkYwOSc7XG4gICAgZXhwbGFuYXRpb24gPSAnXHUzMDU5XHUzMDY3XHUzMDZCXHU3NkY4XHU2MjRCXHUzMDZCXHU1RkM1XHU1MkREXHU3QjRCXHUzMDkyXHU4QTMxXHUzMDU3XHUzMDY2XHUzMDQ0XHUzMDdFXHUzMDU5XHUzMDAyXHUzMDBDXHU0RTAwXHU2MjRCXHU2MjNCXHUzMDhCXHUzMDBEXHUzMDY3XHU1MjREXHUzMDZFXHU2MjRCXHUzMDkyXHU1OTA5XHUzMDQ4XHUzMDY2XHUzMDdGXHUzMDdFXHUzMDU3XHUzMDg3XHUzMDQ2XHVGRjAxJztcbiAgfSBlbHNlIGlmIChvcHBJbW1lZGlhdGVXaW5zLmxlbmd0aCA+IDApIHtcbiAgICB0aXRsZSA9ICdcdTMwRUFcdTMwRkNcdTMwQzFcdTMwOTJcdTk2M0JcdTZCNjInO1xuICAgIGV4cGxhbmF0aW9uID0gYFx1NzZGOFx1NjI0Qlx1MzA2RVx1MzBFQVx1MzBGQ1x1MzBDMVx1MzA5MiR7Y2VsbE5hbWV9XHUzMDY3XHU5NjMyXHUzMDUwXHU1RkM1XHU5ODA4XHUzMDZFXHU0RTAwXHU2MjRCXHUzMDY3XHUzMDU5XHUzMDAyXHU2NTNFXHU3RjZFXHUzMDU5XHUzMDhCXHUzMDY4XHU2QjIxXHUzMDZFXHU2MjRCXHUzMDY3XHU4Q0EwXHUzMDUxXHUzMDY2XHUzMDU3XHUzMDdFXHUzMDQ0XHUzMDdFXHUzMDU5XHUzMDAyYDtcbiAgfSBlbHNlIGlmIChtb3Zlc1BsYXllZCA9PT0gMCkge1xuICAgIHRpdGxlID0gJ1x1NTIxRFx1NjI0Qlx1MzA2RVx1NUI5QVx1NzdGMyc7XG4gICAgZXhwbGFuYXRpb24gPSAnXHU1MjFEXHU2MjRCXHUzMDZGXHU0RTJEXHU1OTJFXHVGRjA4QjJcdUZGMDlcdTMwNENcdTY3MDBcdTMwODJcdTUyMDZcdTMwNEJcdTMwOEFcdTMwODRcdTMwNTlcdTMwNDRcdTVCOUFcdTc3RjNcdTMwNjdcdTMwNTlcdTMwMDJcdTRFMkRcdTU5MkVcdTMwOTJcdTYyQkNcdTMwNTVcdTMwNDhcdTMwOEJcdTMwNjhcdTdFMjZcdTMwRkJcdTZBMkFcdTMwRkJcdTY1OUNcdTMwODFcdTMwNkU0XHUzMEU5XHUzMEE0XHUzMEYzXHUzMDU5XHUzMDc5XHUzMDY2XHUzMDZCXHU3RDYxXHUzMDgxXHUzMDdFXHUzMDU5XHUzMDAyJztcbiAgfSBlbHNlIGlmIChtb3Zlc1BsYXllZCA9PT0gMSkge1xuICAgIGlmIChib2FyZFtDRU5URVJdID09PSBvcHApIHtcbiAgICAgIHRpdGxlID0gJ1x1NUJGRVx1NEUyRFx1NTkyRVx1MzA2RVx1NUZDNVx1OTgwOFx1NUI5QVx1NzdGMyc7XG4gICAgICBleHBsYW5hdGlvbiA9ICdcdTc2RjhcdTYyNEJcdTMwNENcdTRFMkRcdTU5MkVcdTMwOTJcdTUzRDZcdTMwNjNcdTMwNUZcdTMwODlcdTMwMDE0XHUzMDY0XHUzMDZFXHU4OUQyXHUzMDZFXHUzMDQ0XHUzMDVBXHUzMDhDXHUzMDRCXHUzMDZCXHU3RjZFXHUzMDRGXHUzMDZFXHUzMDRDXHU1RkM1XHU5ODA4XHUzMDY3XHUzMDU5XHUzMDAyXHU4RkJBXHVGRjA4XHU0RTBBXHU0RTBCXHU1REU2XHU1M0YzXHVGRjA5XHUzMDZCXHU3RjZFXHUzMDRGXHUzMDY4XHU1RkM1XHU2NTU3XHUzMDZCXHUzMDZBXHUzMDhBXHUzMDdFXHUzMDU5XHUzMDAyJztcbiAgICB9IGVsc2UgaWYgKENPUk5FUlMuc29tZSgoYykgPT4gYm9hcmRbY10gPT09IG9wcCkpIHtcbiAgICAgIHRpdGxlID0gJ1x1NUJGRVx1ODlEMlx1MzA2RVx1NUZDNVx1OTgwOFx1NUI5QVx1NzdGMyc7XG4gICAgICBleHBsYW5hdGlvbiA9ICdcdTc2RjhcdTYyNEJcdTMwNENcdTg5RDJcdTMwOTJcdTUzRDZcdTMwNjNcdTMwNUZcdTMwODlcdTMwMDFcdTRFMkRcdTU5MkVcdUZGMDhCMlx1RkYwOVx1MzA5Mlx1NjJCQ1x1MzA1NVx1MzA0OFx1MzA4Qlx1MzA2RVx1MzA0Q1x1N0Q3Nlx1NUJGRVx1NUYxNVx1MzA0RFx1NTIwNlx1MzA1MVx1MzA3OFx1MzA2RVx1OTI0NFx1NTI0N1x1MzA2N1x1MzA1OVx1RkYwMSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRpdGxlID0gJ1x1NEUyRFx1NTkyRVx1MzA5Mlx1NzhCQVx1NEZERCc7XG4gICAgICBleHBsYW5hdGlvbiA9ICdcdTc2RjhcdTYyNEJcdTMwNENcdThGQkFcdTMwNEJcdTMwODlcdTU5Q0JcdTMwODFcdTMwNUZcdTMwODlcdTMwMDFcdTRFMkRcdTU5MkVcdUZGMDhCMlx1RkYwOVx1MzA5Mlx1NTNENlx1MzA4Qlx1MzA1M1x1MzA2OFx1MzA2N1x1NEUzQlx1NUMwRVx1NkEyOVx1MzA5Mlx1NjNFMVx1MzA4QVx1MzA2NFx1MzA2NFx1NUI4OVx1NTE2OFx1MzA2Qlx1NUI4OFx1MzA4Q1x1MzA3RVx1MzA1OVx1MzAwMic7XG4gICAgfVxuICB9IGVsc2UgaWYgKG1vdmVzUGxheWVkID09PSAzICYmIGJvYXJkW0NFTlRFUl0gPT09IHBsYXllck1hcmspIHtcbiAgICBjb25zdCBvcHBPcHBvc2l0ZUNvcm5lcnMgPVxuICAgICAgKGJvYXJkWzBdID09PSBvcHAgJiYgYm9hcmRbOF0gPT09IG9wcCkgfHwgKGJvYXJkWzJdID09PSBvcHAgJiYgYm9hcmRbNl0gPT09IG9wcCk7XG4gICAgaWYgKG9wcE9wcG9zaXRlQ29ybmVycyAmJiBFREdFUy5pbmNsdWRlcyhwcmltYXJ5TW92ZSBhcyAxIHwgMyB8IDUgfCA3KSkge1xuICAgICAgdGl0bGUgPSAnXHU1QkZFXHU4OUQyXHU3RERBXHUzMEM4XHUzMEU5XHUzMEMzXHUzMEQ3XHU5NjMyXHU4ODVCJztcbiAgICAgIGV4cGxhbmF0aW9uID0gJ1x1NzZGOFx1NjI0Qlx1MzA0Q1x1NUJGRVx1ODlEMlx1N0REQVx1MzA2RTJcdTMwNjRcdTMwNkVcdTg5RDJcdTMwOTJcdTYyQkNcdTMwNTVcdTMwNDhcdTMwNjZcdTMwNDRcdTMwN0VcdTMwNTlcdTMwMDJcdTMwNTNcdTMwNTNcdTMwNkZcdThGQkFcdUZGMDhCMS9BMi9DMi9CM1x1RkYwOVx1MzA2Qlx1N0Y2RVx1MzA0Rlx1MzA2RVx1MzA0Q1x1OTI0NFx1NThDMVx1MzA2RVx1NUI5QVx1NzdGM1x1RkYwMVx1ODlEMlx1MzA2Qlx1N0Y2RVx1MzA0Rlx1MzA2OFx1OENBMFx1MzA1MVx1MzA3RVx1MzA1OVx1MzAwMic7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRpdGxlID0gJ1x1MzBENVx1MzBBOVx1MzBGQ1x1MzBBRlx1MzA5Mlx1OEI2Nlx1NjIxMic7XG4gICAgICBleHBsYW5hdGlvbiA9IGAke2NlbGxOYW1lfVx1MzA2Qlx1N0Y2RVx1MzA0NFx1MzA2Nlx1NzZGOFx1NjI0Qlx1MzA2RVx1NEU4Q1x1NjVCOVx1NTQxMVx1MzBFQVx1MzBGQ1x1MzBDMVx1RkYwOFx1MzBENVx1MzBBOVx1MzBGQ1x1MzBBRlx1RkYwOVx1MzA5Mlx1NjcyQVx1NzEzNlx1MzA2Qlx1OTYzMlx1MzA0RVx1MzAwMVx1NUYxNVx1MzA0RFx1NTIwNlx1MzA1MVx1MzA3OFx1NUMwRVx1MzA0RFx1MzA3RVx1MzA1N1x1MzA4N1x1MzA0Nlx1MzAwMmA7XG4gICAgfVxuICB9IGVsc2UgaWYgKGNvdW50VGhyZWF0c0FmdGVyKGJvYXJkLCBwcmltYXJ5TW92ZSwgcGxheWVyTWFyaykgPj0gMikge1xuICAgIHRpdGxlID0gJ1x1NEU4Q1x1NjVCOVx1NTQxMVx1MzBFQVx1MzBGQ1x1MzBDMVx1RkYwOFx1MzBENVx1MzBBOVx1MzBGQ1x1MzBBRlx1RkYwOSc7XG4gICAgZXhwbGFuYXRpb24gPSBgJHtjZWxsTmFtZX1cdTMwNkJcdTdGNkVcdTMwNEZcdTMwNjgyXHU2NUI5XHU1NDExXHU1NDBDXHU2NjQyXHUzMDZCXHUzMEVBXHUzMEZDXHUzMEMxXHUzMDkyXHU0RjVDXHUzMDhDXHUzMDhCXHU1RjM3XHU1MjlCXHUzMDZBXHU0RTAwXHU2MjRCXHUzMDY3XHUzMDU5XHVGRjAxYDtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBvcHBGb3JrcyA9IGZpbmRGb3JrTW92ZXMoYm9hcmQsIG9wcCk7XG4gICAgaWYgKG9wcEZvcmtzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRpdGxlID0gJ1x1MzBENVx1MzBBOVx1MzBGQ1x1MzBBRlx1MzA5Mlx1OTYzQlx1NkI2Mic7XG4gICAgICBleHBsYW5hdGlvbiA9IGBcdTc2RjhcdTYyNEJcdTMwNENcdTZCMjFcdTMwNkJcdTRFOENcdTkxQ0RcdTMwRUFcdTMwRkNcdTMwQzFcdTMwOTJcdTcyRDlcdTMwNjNcdTMwNjZcdTMwNDRcdTMwN0VcdTMwNTlcdTMwMDIke2NlbGxOYW1lfVx1MzA5Mlx1NjJCQ1x1MzA1NVx1MzA0OFx1MzA2Nlx1NjUzQlx1MzA4MVx1N0I0Qlx1MzA5Mlx1NjVBRFx1MzA2MVx1MzA3RVx1MzA1N1x1MzA4N1x1MzA0Nlx1MzAwMmA7XG4gICAgfSBlbHNlIGlmIChlbXB0eS5sZW5ndGggPD0gMikge1xuICAgICAgdGl0bGUgPSAnXHU1RjE1XHUzMDREXHU1MjA2XHUzMDUxXHU3OEJBXHU1QjlBXHUzMDc4JztcbiAgICAgIGV4cGxhbmF0aW9uID0gYFx1NkI4Qlx1MzA4QVx1MzA2Rlx1MzA0Mlx1MzA2OFx1MzA4Rlx1MzA1QVx1MzA0Qlx1MzAwMiR7Y2VsbE5hbWV9XHUzMDZCXHU3RjZFXHUzMDUxXHUzMDcwXHU1QjhDXHU1MTY4XHU1RjE1XHUzMDREXHU1MjA2XHUzMDUxXHUzMDdFXHUzMDY3XHUzMDQyXHUzMDY4XHU0RTAwXHU2QjY5XHUzMDY3XHUzMDU5XHVGRjAxYDtcbiAgICB9IGVsc2UgaWYgKG91dGNvbWUgPT09ICd3aW4nKSB7XG4gICAgICB0aXRsZSA9ICdcdTVGQzVcdTUyRERcdTMwNkVcdTY1M0JcdTMwODEnO1xuICAgICAgZXhwbGFuYXRpb24gPSBgJHtjZWxsTmFtZX1cdTMwNENcdTVGQzVcdTUyRERcdTMwNzhcdTVDMEVcdTMwNEZcdTY3MDBcdTU1ODRcdTYyNEJcdTMwNjdcdTMwNTlcdTMwMDJcdTc2RjhcdTYyNEJcdTMwNkVcdTMwREZcdTMwQjlcdTMwOTJcdTkwMDNcdTMwNTVcdTMwNUFcdTY1M0JcdTMwODFcdTUyMDdcdTMwOEFcdTMwN0VcdTMwNTdcdTMwODdcdTMwNDZcdUZGMDFgO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aXRsZSA9ICdcdTVGMTVcdTMwNERcdTUyMDZcdTMwNTFcdTMwNkVcdTVCOUFcdTc3RjMnO1xuICAgICAgZXhwbGFuYXRpb24gPSBgJHtjZWxsTmFtZX1cdTMwNENcdTY3MDBcdTU1ODRcdTYyNEJcdTMwNjdcdTMwNTlcdTMwMDJcdTMwNTNcdTMwNTNcdTMwOTJcdTYyQkNcdTMwNTVcdTMwNDhcdTMwNjZcdTMwNEFcdTMwNTFcdTMwNzBcdTMwMDFcdTVCOENcdTc0QTdcdTMwNkFBSVx1NzZGOFx1NjI0Qlx1MzA2N1x1MzA4Mlx1N0Q3Nlx1NUJGRVx1MzA2Qlx1OENBMFx1MzA1MVx1MzA3RVx1MzA1Qlx1MzA5M1x1MzAwMmA7XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBiZXN0TW92ZXMsXG4gICAgcHJpbWFyeU1vdmUsXG4gICAgb3V0Y29tZSxcbiAgICB0aXRsZSxcbiAgICBleHBsYW5hdGlvbixcbiAgICBtb3ZlVmFsdWVzLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVQbGF5ZXJNb3ZlKFxuICBib2FyZEJlZm9yZTogQm9hcmQsXG4gIG1vdmVJbmRleDogbnVtYmVyLFxuICBwbGF5ZXJNYXJrOiBNYXJrXG4pOiBNb3ZlRXZhbHVhdGlvbiB7XG4gIGNvbnN0IG1vdmVWYWx1ZXMgPSBldmFsdWF0ZUFsbE1vdmVzKGJvYXJkQmVmb3JlLCBwbGF5ZXJNYXJrKTtcbiAgY29uc3QgZW1wdHkgPSBnZXRFbXB0eUNlbGxzKGJvYXJkQmVmb3JlKTtcbiAgbGV0IGJlc3RPdXRjb21lID0gLTE7XG4gIGZvciAoY29uc3QgaWR4IG9mIGVtcHR5KSB7XG4gICAgY29uc3QgcyA9IG91dGNvbWVTaWduKG1vdmVWYWx1ZXNbaWR4XSk7XG4gICAgaWYgKHMgPiBiZXN0T3V0Y29tZSkgYmVzdE91dGNvbWUgPSBzO1xuICB9XG5cbiAgY29uc3QgY2hvc2VuT3V0Y29tZSA9IG91dGNvbWVTaWduKG1vdmVWYWx1ZXNbbW92ZUluZGV4XSA/PyAtMSk7XG4gIGNvbnN0IG9wcCA9IG9wcG9uZW50T2YocGxheWVyTWFyayk7XG4gIGNvbnN0IG9wcFRocmVhdHMgPSBmaW5kSW1tZWRpYXRlV2lubmluZ01vdmVzKGJvYXJkQmVmb3JlLCBvcHApO1xuICBjb25zdCBjZWxsTmFtZSA9IENFTExfTEFCRUxTW21vdmVJbmRleF07XG5cbiAgaWYgKGNob3Nlbk91dGNvbWUgPT09IGJlc3RPdXRjb21lKSB7XG4gICAgaWYgKG9wcFRocmVhdHMuaW5jbHVkZXMobW92ZUluZGV4KSkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgaXNPcHRpbWFsOiB0cnVlLFxuICAgICAgICB3YXNCbHVuZGVyOiBmYWxzZSxcbiAgICAgICAgdGl0bGU6ICdcdTMwQ0FcdTMwQTRcdTMwQjlcdTMwRDZcdTMwRURcdTMwQzNcdTMwQUZcdUZGMDEnLFxuICAgICAgICBtZXNzYWdlOiBgJHtjZWxsTmFtZX1cdTMwNjdcdTc2RjhcdTYyNEJcdTMwNkVcdTMwRUFcdTMwRkNcdTMwQzFcdTMwOTJcdTMwNTdcdTMwNjNcdTMwNEJcdTMwOEFcdTk2MzJcdTMwNEVcdTMwN0VcdTMwNTdcdTMwNUZcdTMwMDJgLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKGJlc3RPdXRjb21lID09PSAwKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICAgIHdhc0JsdW5kZXI6IGZhbHNlLFxuICAgICAgICB0aXRsZTogJ1x1NjcwMFx1NTU4NFx1NjI0Qlx1RkYwMScsXG4gICAgICAgIG1lc3NhZ2U6IGAke2NlbGxOYW1lfVx1MzA2Rlx1NUI4Q1x1NzRBN1x1MzA2QVx1NEUwMFx1NjI0Qlx1MzA2N1x1MzA1OVx1MzAwMlx1NUYxNVx1MzA0RFx1NTIwNlx1MzA1MVx1MzBFOVx1MzBBNFx1MzBGM1x1MzA5Mlx1N0RBRFx1NjMwMVx1MzA1N1x1MzA2Nlx1MzA0NFx1MzA3RVx1MzA1OVx1MzAwMmAsXG4gICAgICB9O1xuICAgIH1cbiAgICBpZiAoYmVzdE91dGNvbWUgPT09IDEpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGlzT3B0aW1hbDogdHJ1ZSxcbiAgICAgICAgd2FzQmx1bmRlcjogZmFsc2UsXG4gICAgICAgIHRpdGxlOiAnXHU4OThCXHU0RThCXHUzMDZBXHU2NTNCXHUzMDgxXHVGRjAxJyxcbiAgICAgICAgbWVzc2FnZTogYCR7Y2VsbE5hbWV9XHUzMDZGXHU1MkREXHU1MjI5XHUzMDZCXHU3NkY0XHU3RDUwXHUzMDU5XHUzMDhCXHU2NzAwXHU1NTg0XHU2MjRCXHUzMDY3XHUzMDU5XHUzMDAyYCxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBpc09wdGltYWw6IHRydWUsXG4gICAgICB3YXNCbHVuZGVyOiBmYWxzZSxcbiAgICAgIHRpdGxlOiAnXHU3Qzk4XHUzMDhBXHUzMDZFXHU0RTAwXHU2MjRCJyxcbiAgICAgIG1lc3NhZ2U6IGAke2NlbGxOYW1lfVx1MzA2N1x1N0M5OFx1MzA4QVx1MzA3RVx1MzA1N1x1MzA1Rlx1MzA0Q1x1MzAwMVx1NTI0RFx1MzA2RVx1NjI0Qlx1MzA5Mlx1ODk4Qlx1NzZGNFx1MzA1OVx1MzA2OFx1NUYxNVx1MzA0RFx1NTIwNlx1MzA1MVx1MzA2Qlx1MzA2N1x1MzA0RFx1MzA3RVx1MzA1OVx1MzAwMmAsXG4gICAgfTtcbiAgfVxuXG4gIGlmIChiZXN0T3V0Y29tZSA+PSAwICYmIGNob3Nlbk91dGNvbWUgPCAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGlzT3B0aW1hbDogZmFsc2UsXG4gICAgICB3YXNCbHVuZGVyOiB0cnVlLFxuICAgICAgdGl0bGU6ICdcdTMwNEFcdTMwNjNcdTMwNjhcdUZGMDFcdTk2OTlcdTMwNENcdTMwNjdcdTMwNERcdTMwN0VcdTMwNTdcdTMwNUYnLFxuICAgICAgbWVzc2FnZTogYCR7Y2VsbE5hbWV9XHUzMDZGXHU3NkY4XHU2MjRCXHUzMDZCXHU1RkM1XHU1MkREXHU3QjRCXHUzMDkyXHU4QTMxXHUzMDU5XHU2MjRCXHUzMDY3XHUzMDU5XHUzMDAyXHUzMDBDXHU0RTAwXHU2MjRCXHU2MjNCXHUzMDhCXHUzMDBEXHUzMDY3XHU1MjI1XHUzMDZFXHUzMERFXHUzMEI5XHUzMDkyXHU4QTY2XHUzMDU3XHUzMDY2XHUzMDdGXHUzMDdFXHUzMDU3XHUzMDg3XHUzMDQ2XHVGRjAxYCxcbiAgICB9O1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBpc09wdGltYWw6IGZhbHNlLFxuICAgIHdhc0JsdW5kZXI6IGZhbHNlLFxuICAgIHRpdGxlOiAnXHUzMEMxXHUzMEUzXHUzMEYzXHUzMEI5XHUzMDkyXHU5MDAzXHUzMDU3XHUzMDdFXHUzMDU3XHUzMDVGJyxcbiAgICBtZXNzYWdlOiBgJHtjZWxsTmFtZX1cdTMwNjdcdTMwODJcdTVGMTVcdTMwNERcdTUyMDZcdTMwNTFcdTMwNkJcdTMwNkZcdTMwNkFcdTMwOEFcdTMwN0VcdTMwNTlcdTMwNENcdTMwMDFcdTMwNTVcdTMwODlcdTMwNkJcdTVGMzdcdTMwNDRcdTYyNEJcdTMwNENcdTMwNDJcdTMwOEFcdTMwN0VcdTMwNTdcdTMwNUZcdTMwMDJgLFxuICB9O1xufVxuIiwgImltcG9ydCB7IGdldFdpbm5pbmdMaW5lIH0gZnJvbSAnLi9taW5pbWF4JztcbmltcG9ydCB0eXBlIHsgQWR2aWNlSW5mbywgQm9hcmQsIE1hcmsgfSBmcm9tICcuL3R5cGVzJztcblxuaW50ZXJmYWNlIFJpcHBsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbiAgY29sb3I6IHN0cmluZztcbn1cblxuaW50ZXJmYWNlIFNwYXJrbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBhZ2U6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICByb3RhdGlvbjogbnVtYmVyO1xuICB2Um90OiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQm9hcmRSZW5kZXJTdGF0ZSB7XG4gIGJvYXJkOiBCb2FyZDtcbiAgbGFzdE1vdmU6IG51bWJlciB8IG51bGw7XG4gIHBsYXllck1hcms6IE1hcms7XG4gIGlzUGxheWVyVHVybjogYm9vbGVhbjtcbiAgaXNHYW1lT3ZlcjogYm9vbGVhbjtcbiAgYWR2aWNlOiBBZHZpY2VJbmZvIHwgbnVsbDtcbiAgc2hvd0FkdmljZTogYm9vbGVhbjtcbiAgaG92ZXJlZENlbGw6IG51bWJlciB8IG51bGw7XG4gIGZvY3VzZWRDZWxsOiBudW1iZXIgfCBudWxsO1xuICBpc1RpdGxlRGVtbzogYm9vbGVhbjtcbn1cblxuY29uc3QgQ09MT1JTID0ge1xuICBwYXBlckJnOiAnI0Y1RjJFQicsXG4gIGNhcmRCZzogJyNGRkZGRkYnLFxuICBjYXJkQm9yZGVyOiAnI0RGRDlDQycsXG4gIGNlbGxCYXNlOiAnI0ZBRjhGNCcsXG4gIGNlbGxIb3ZlcjogJyNGM0VGRTYnLFxuICBjZWxsTGFzdE86ICdyZ2JhKDIyNCwgODMsIDYwLCAwLjA4NSknLFxuICBjZWxsTGFzdFg6ICdyZ2JhKDQzLCA5MSwgMTMyLCAwLjA4NSknLFxuICBncmlkTGluZTogJyNEQ0Q2QzknLFxuICBjb29yZFRleHQ6ICcjOUM5NDg2JyxcbiAgbWFya086ICcjRTA1MzNDJyxcbiAgbWFya1g6ICcjMkI1Qjg0JyxcbiAgYWR2aWNlUHJpbWFyeVN0cm9rZTogJyNEOTkxMDAnLFxuICBhZHZpY2VTZWNvbmRhcnlTdHJva2U6ICdyZ2JhKDIxNywgMTQ1LCAwLCAwLjU1KScsXG4gIGFkdmljZUJhZGdlQmc6ICcjRDk5MTAwJyxcbiAgYWR2aWNlQmFkZ2VUZXh0OiAnI0ZGRkZGRicsXG4gIHdpbkxpbmVPOiAncmdiYSgyMjQsIDgzLCA2MCwgMC45MCknLFxuICB3aW5MaW5lWDogJ3JnYmEoNDMsIDkxLCAxMzIsIDAuOTApJyxcbiAgZm9jdXNSaW5nOiAnIzJCNUI4NCcsXG59O1xuXG5jb25zdCBDT0xfTEFCRUxTID0gWydBJywgJ0InLCAnQyddO1xuY29uc3QgUk9XX0xBQkVMUyA9IFsnMScsICcyJywgJzMnXTtcblxuZXhwb3J0IGNsYXNzIEJvYXJkUmVuZGVyZXIge1xuICBwcml2YXRlIGNhbnZhczogSFRNTENhbnZhc0VsZW1lbnQ7XG4gIHByaXZhdGUgc2xvdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRDtcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgZHByID0gMTtcblxuICAvLyBCb2FyZCBjYXJkICYgaW5uZXIgM3gzIGdyaWQgZ2VvbWV0cnkgaW4gdmlld3BvcnQgQ1NTIHBpeGVsc1xuICBwcml2YXRlIGNhcmRYID0gMTAwO1xuICBwcml2YXRlIGNhcmRZID0gMTAwO1xuICBwcml2YXRlIGNhcmRTaXplID0gMzYwO1xuICBwcml2YXRlIGJvYXJkWCA9IDEyNDtcbiAgcHJpdmF0ZSBib2FyZFkgPSAxMjQ7XG4gIHByaXZhdGUgYm9hcmRTaXplID0gMzEyO1xuICBwcml2YXRlIGNlbGxTaXplID0gMTA0O1xuXG4gIC8vIEFuaW1hdGlvbiBzdGF0ZXNcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBjZWxsQW5pbTogbnVtYmVyW10gPSBBcnJheSg5KS5maWxsKDEpO1xuICBwcml2YXRlIHByZXZCb2FyZDogQm9hcmQgPSBbbnVsbCwgbnVsbCwgbnVsbCwgbnVsbCwgbnVsbCwgbnVsbCwgbnVsbCwgbnVsbCwgbnVsbF07XG4gIHByaXZhdGUgd2luTGluZVByb2dyZXNzID0gMDtcbiAgcHJpdmF0ZSBoYWRXaW5MaW5lID0gZmFsc2U7XG4gIHByaXZhdGUgcmlwcGxlczogUmlwcGxlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya2xlczogU3BhcmtsZVtdID0gW107XG5cbiAgY29uc3RydWN0b3IoY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCwgc2xvdEVsOiBIVE1MRWxlbWVudCkge1xuICAgIHRoaXMuY2FudmFzID0gY2FudmFzO1xuICAgIHRoaXMuc2xvdEVsID0gc2xvdEVsO1xuICAgIGNvbnN0IGNvbnRleHQgPSBjYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWNvbnRleHQpIHtcbiAgICAgIHRocm93IG5ldyBFcnJvcignQ291bGQgbm90IGluaXRpYWxpemUgMkQgY2FudmFzIGNvbnRleHQnKTtcbiAgICB9XG4gICAgdGhpcy5jdHggPSBjb250ZXh0O1xuICAgIHRoaXMucmVzaXplKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHdpbmRvdy5pbm5lcldpZHRoKTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJIZWlnaHQpO1xuICAgIHRoaXMuZHByID0gTWF0aC5taW4od2luZG93LmRldmljZVBpeGVsUmF0aW8gfHwgMSwgMik7XG5cbiAgICB0aGlzLmNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy52aWV3VyAqIHRoaXMuZHByKTtcbiAgICB0aGlzLmNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMudmlld0ggKiB0aGlzLmRwcik7XG4gICAgdGhpcy5jYW52YXMuc3R5bGUud2lkdGggPSBgJHt0aGlzLnZpZXdXfXB4YDtcbiAgICB0aGlzLmNhbnZhcy5zdHlsZS5oZWlnaHQgPSBgJHt0aGlzLnZpZXdIfXB4YDtcblxuICAgIHRoaXMuc3luY1Nsb3RHZW9tZXRyeSgpO1xuICB9XG5cbiAgcHVibGljIHN5bmNTbG90R2VvbWV0cnkoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuc2xvdEVsLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgIGNvbnN0IHNpemUgPSBNYXRoLm1heCgyMjAsIE1hdGguZmxvb3IoTWF0aC5taW4ocmVjdC53aWR0aCwgcmVjdC5oZWlnaHQpKSk7XG4gICAgdGhpcy5jYXJkU2l6ZSA9IHNpemU7XG4gICAgdGhpcy5jYXJkWCA9IHJlY3QubGVmdCArIChyZWN0LndpZHRoIC0gc2l6ZSkgKiAwLjU7XG4gICAgdGhpcy5jYXJkWSA9IHJlY3QudG9wICsgKHJlY3QuaGVpZ2h0IC0gc2l6ZSkgKiAwLjU7XG5cbiAgICBjb25zdCBwYWRMZWZ0ID0gTWF0aC5yb3VuZChzaXplICogMC4wODUpO1xuICAgIGNvbnN0IHBhZFRvcCA9IE1hdGgucm91bmQoc2l6ZSAqIDAuMDg1KTtcbiAgICBjb25zdCBwYWRSaWdodCA9IE1hdGgucm91bmQoc2l6ZSAqIDAuMDQ1KTtcbiAgICBjb25zdCBwYWRCb3R0b20gPSBNYXRoLnJvdW5kKHNpemUgKiAwLjA0NSk7XG4gICAgdGhpcy5ib2FyZFNpemUgPSBNYXRoLm1pbihzaXplIC0gcGFkTGVmdCAtIHBhZFJpZ2h0LCBzaXplIC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcbiAgICB0aGlzLmJvYXJkWCA9IHRoaXMuY2FyZFggKyBwYWRMZWZ0O1xuICAgIHRoaXMuYm9hcmRZID0gdGhpcy5jYXJkWSArIHBhZFRvcDtcbiAgICB0aGlzLmNlbGxTaXplID0gdGhpcy5ib2FyZFNpemUgLyAzO1xuICB9XG5cbiAgcHVibGljIGdldENlbGxBdENsaWVudFBvaW50KGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XG4gICAgY29uc3QgeCA9IGNsaWVudFg7XG4gICAgY29uc3QgeSA9IGNsaWVudFk7XG4gICAgaWYgKFxuICAgICAgeCA8IHRoaXMuYm9hcmRYIHx8XG4gICAgICB5IDwgdGhpcy5ib2FyZFkgfHxcbiAgICAgIHggPj0gdGhpcy5ib2FyZFggKyB0aGlzLmJvYXJkU2l6ZSB8fFxuICAgICAgeSA+PSB0aGlzLmJvYXJkWSArIHRoaXMuYm9hcmRTaXplXG4gICAgKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgY29uc3QgY29sID0gTWF0aC5mbG9vcigoeCAtIHRoaXMuYm9hcmRYKSAvIHRoaXMuY2VsbFNpemUpO1xuICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoKHkgLSB0aGlzLmJvYXJkWSkgLyB0aGlzLmNlbGxTaXplKTtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPiAyIHx8IHJvdyA8IDAgfHwgcm93ID4gMikgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHJvdyAqIDMgKyBjb2w7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q2VsbENlbnRlcihpbmRleDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBjb2wgPSBpbmRleCAlIDM7XG4gICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihpbmRleCAvIDMpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmJvYXJkWCArIChjb2wgKyAwLjUpICogdGhpcy5jZWxsU2l6ZSxcbiAgICAgIHk6IHRoaXMuYm9hcmRZICsgKHJvdyArIDAuNSkgKiB0aGlzLmNlbGxTaXplLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckNlbGxSaXBwbGUoaW5kZXg6IG51bWJlciwgbWFyazogTWFyayk6IHZvaWQge1xuICAgIGNvbnN0IGNlbnRlciA9IHRoaXMuZ2V0Q2VsbENlbnRlcihpbmRleCk7XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeDogY2VudGVyLngsXG4gICAgICB5OiBjZW50ZXIueSxcbiAgICAgIGFnZTogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjQyLFxuICAgICAgY29sb3I6IG1hcmsgPT09ICdPJyA/IENPTE9SUy5tYXJrTyA6IENPTE9SUy5tYXJrWCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyQ2VsZWJyYXRpb24oa2luZDogJ2RyYXcnIHwgJ3dpbicpOiB2b2lkIHtcbiAgICBjb25zdCBwYWxldHRlID1cbiAgICAgIGtpbmQgPT09ICdkcmF3J1xuICAgICAgICA/IFsnI0U1QTAwRCcsICcjRTA1MzNDJywgJyMyQjVCODQnLCAnIzRCOUI3NiddXG4gICAgICAgIDogWycjRTA1MzNDJywgJyNGMkI4NEInLCAnIzRCOUI3NicsICcjMkI1Qjg0J107XG4gICAgY29uc3QgY3ggPSB0aGlzLmJvYXJkWCArIHRoaXMuYm9hcmRTaXplICogMC41O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5ib2FyZFkgKyB0aGlzLmJvYXJkU2l6ZSAqIDAuNTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDMyOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAzMiArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuMjU7XG4gICAgICBjb25zdCBzcGVlZCA9IDkwICsgTWF0aC5yYW5kb20oKSAqIDE3MDtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHg6IGN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDgsXG4gICAgICAgIHk6IGN5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDgsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkIC0gNDUsXG4gICAgICAgIHNpemU6IDQuNSArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBhZ2U6IDAsXG4gICAgICAgIGxpZmU6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgICByb3RhdGlvbjogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2Um90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA3LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN5bmNCb2FyZENoYW5nZXMoYm9hcmQ6IEJvYXJkKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5OyBpKyspIHtcbiAgICAgIGlmIChib2FyZFtpXSAhPT0gbnVsbCAmJiB0aGlzLnByZXZCb2FyZFtpXSAhPT0gYm9hcmRbaV0pIHtcbiAgICAgICAgdGhpcy5jZWxsQW5pbVtpXSA9IDA7XG4gICAgICB9IGVsc2UgaWYgKGJvYXJkW2ldID09PSBudWxsKSB7XG4gICAgICAgIHRoaXMuY2VsbEFuaW1baV0gPSAxO1xuICAgICAgfVxuICAgICAgdGhpcy5wcmV2Qm9hcmRbaV0gPSBib2FyZFtpXTtcbiAgICB9XG5cbiAgICBjb25zdCB3aW4gPSBnZXRXaW5uaW5nTGluZShib2FyZCk7XG4gICAgaWYgKHdpbiAmJiAhdGhpcy5oYWRXaW5MaW5lKSB7XG4gICAgICB0aGlzLndpbkxpbmVQcm9ncmVzcyA9IDA7XG4gICAgICB0aGlzLmhhZFdpbkxpbmUgPSB0cnVlO1xuICAgIH0gZWxzZSBpZiAoIXdpbikge1xuICAgICAgdGhpcy5oYWRXaW5MaW5lID0gZmFsc2U7XG4gICAgICB0aGlzLndpbkxpbmVQcm9ncmVzcyA9IDA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShkdDogbnVtYmVyLCBzdGF0ZTogQm9hcmRSZW5kZXJTdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcbiAgICB0aGlzLnN5bmNTbG90R2VvbWV0cnkoKTtcbiAgICB0aGlzLnN5bmNCb2FyZENoYW5nZXMoc3RhdGUuYm9hcmQpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA5OyBpKyspIHtcbiAgICAgIGlmICh0aGlzLmNlbGxBbmltW2ldIDwgMSkge1xuICAgICAgICB0aGlzLmNlbGxBbmltW2ldID0gTWF0aC5taW4oMSwgdGhpcy5jZWxsQW5pbVtpXSArIGR0IC8gMC4yNCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuaGFkV2luTGluZSAmJiB0aGlzLndpbkxpbmVQcm9ncmVzcyA8IDEpIHtcbiAgICAgIHRoaXMud2luTGluZVByb2dyZXNzID0gTWF0aC5taW4oMSwgdGhpcy53aW5MaW5lUHJvZ3Jlc3MgKyBkdCAvIDAuMzQpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLnJpcHBsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIHRoaXMucmlwcGxlc1tpXS5hZ2UgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5yaXBwbGVzW2ldLmFnZSA+PSB0aGlzLnJpcHBsZXNbaV0uZHVyYXRpb24pIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtsZXNbaV07XG4gICAgICBzLmFnZSArPSBkdDtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eSArPSAxOTAgKiBkdDtcbiAgICAgIHMudnggKj0gTWF0aC5wb3coMC45NiwgZHQgKiA2MCk7XG4gICAgICBzLnJvdGF0aW9uICs9IHMudlJvdCAqIGR0O1xuICAgICAgaWYgKHMuYWdlID49IHMubGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrbGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyKHN0YXRlOiBCb2FyZFJlbmRlclN0YXRlKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5jdHg7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2NhbGUodGhpcy5kcHIsIHRoaXMuZHByKTtcblxuICAgIC8vIEZ1bGwtdmlld3BvcnQgd2FybSB3YXNoaS1wYXBlciBzdHVkaW8gYmFja2Ryb3BcbiAgICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLnBhcGVyQmc7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgLy8gU3VidGxlIHdhcm0gcmFkaWFsIGF0bW9zcGhlcmUgYWNjZW50c1xuICAgIGNvbnN0IGcxID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy52aWV3VyAqIDAuMTQsXG4gICAgICB0aGlzLnZpZXdIICogMC4xNCxcbiAgICAgIDEwLFxuICAgICAgdGhpcy52aWV3VyAqIDAuMTQsXG4gICAgICB0aGlzLnZpZXdIICogMC4xNCxcbiAgICAgIE1hdGgubWF4KHRoaXMudmlld1csIHRoaXMudmlld0gpICogMC40MlxuICAgICk7XG4gICAgZzEuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDIyNCwgODMsIDYwLCAwLjA2NSknKTtcbiAgICBnMS5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjI0LCA4MywgNjAsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGcxO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIGNvbnN0IGcyID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KFxuICAgICAgdGhpcy52aWV3VyAqIDAuODYsXG4gICAgICB0aGlzLnZpZXdIICogMC44NixcbiAgICAgIDEwLFxuICAgICAgdGhpcy52aWV3VyAqIDAuODYsXG4gICAgICB0aGlzLnZpZXdIICogMC44NixcbiAgICAgIE1hdGgubWF4KHRoaXMudmlld1csIHRoaXMudmlld0gpICogMC40NVxuICAgICk7XG4gICAgZzIuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDQzLCA5MSwgMTMyLCAwLjA3NSknKTtcbiAgICBnMi5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoNDMsIDkxLCAxMzIsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGcyO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCB0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIC8vIE91dGVyIHdoaXRlIHRhY3RpbGUgYm9hcmQgY2FyZFxuICAgIGNvbnN0IGNhcmRSYWRpdXMgPSBNYXRoLnJvdW5kKHRoaXMuY2FyZFNpemUgKiAwLjA1NSk7XG4gICAgY3R4LnNhdmUoKTtcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgzMSwgMzcsIDQ0LCAwLjA4KSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAyNDtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDg7XG4gICAgdGhpcy5kcmF3Um91bmRlZFJlY3QoY3R4LCB0aGlzLmNhcmRYLCB0aGlzLmNhcmRZLCB0aGlzLmNhcmRTaXplLCB0aGlzLmNhcmRTaXplLCBjYXJkUmFkaXVzKTtcbiAgICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLmNhcmRCZztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG5cbiAgICB0aGlzLmRyYXdSb3VuZGVkUmVjdChjdHgsIHRoaXMuY2FyZFgsIHRoaXMuY2FyZFksIHRoaXMuY2FyZFNpemUsIHRoaXMuY2FyZFNpemUsIGNhcmRSYWRpdXMpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IENPTE9SUy5jYXJkQm9yZGVyO1xuICAgIGN0eC5saW5lV2lkdGggPSAxO1xuICAgIGN0eC5zdHJva2UoKTtcblxuICAgIC8vIENvb3JkaW5hdGUgbGFiZWxzIChBIEIgQyAvIDEgMiAzKVxuICAgIGNvbnN0IGNvb3JkRm9udFNpemUgPSBNYXRoLm1heCgxMSwgTWF0aC5yb3VuZCh0aGlzLmNhcmRTaXplICogMC4wMzIpKTtcbiAgICBjdHguZm9udCA9IGA3MDAgJHtjb29yZEZvbnRTaXplfXB4IFwiU3BhY2VNb25vXCIsIG1vbm9zcGFjZWA7XG4gICAgY3R4LmZpbGxTdHlsZSA9IENPTE9SUy5jb29yZFRleHQ7XG4gICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgIGN0eC50ZXh0QmFzZWxpbmUgPSAnbWlkZGxlJztcblxuICAgIGNvbnN0IHRvcEdhcCA9IHRoaXMuYm9hcmRZIC0gdGhpcy5jYXJkWTtcbiAgICBjb25zdCBsZWZ0R2FwID0gdGhpcy5ib2FyZFggLSB0aGlzLmNhcmRYO1xuICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IDM7IGNvbCsrKSB7XG4gICAgICBjb25zdCB4ID0gdGhpcy5ib2FyZFggKyAoY29sICsgMC41KSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjdHguZmlsbFRleHQoQ09MX0xBQkVMU1tjb2xdLCB4LCB0aGlzLmNhcmRZICsgdG9wR2FwICogMC41Mik7XG4gICAgfVxuICAgIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IDM7IHJvdysrKSB7XG4gICAgICBjb25zdCB5ID0gdGhpcy5ib2FyZFkgKyAocm93ICsgMC41KSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjdHguZmlsbFRleHQoUk9XX0xBQkVMU1tyb3ddLCB0aGlzLmNhcmRYICsgbGVmdEdhcCAqIDAuNSwgeSk7XG4gICAgfVxuXG4gICAgLy8gSW5uZXIgcm91bmRlZCAzeDMgZ3JpZCBiYWNrZ3JvdW5kXG4gICAgY29uc3QgcmFkaXVzID0gTWF0aC5yb3VuZCh0aGlzLmJvYXJkU2l6ZSAqIDAuMDQ1KTtcbiAgICB0aGlzLmRyYXdSb3VuZGVkUmVjdChjdHgsIHRoaXMuYm9hcmRYLCB0aGlzLmJvYXJkWSwgdGhpcy5ib2FyZFNpemUsIHRoaXMuYm9hcmRTaXplLCByYWRpdXMpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBDT0xPUlMuY2VsbEJhc2U7XG4gICAgY3R4LmZpbGwoKTtcblxuICAgIC8vIENsaXAgaW5zaWRlIHJvdW5kZWQgYm9hcmQgZm9yIGNlbGwgZmlsbHMgJiBncmlkIGxpbmVzXG4gICAgY3R4LnNhdmUoKTtcbiAgICB0aGlzLmRyYXdSb3VuZGVkUmVjdChjdHgsIHRoaXMuYm9hcmRYLCB0aGlzLmJvYXJkWSwgdGhpcy5ib2FyZFNpemUsIHRoaXMuYm9hcmRTaXplLCByYWRpdXMpO1xuICAgIGN0eC5jbGlwKCk7XG5cbiAgICBjb25zdCBzaG93QWR2aWNlSGludHMgPVxuICAgICAgIXN0YXRlLmlzVGl0bGVEZW1vICYmXG4gICAgICBzdGF0ZS5zaG93QWR2aWNlICYmXG4gICAgICBzdGF0ZS5pc1BsYXllclR1cm4gJiZcbiAgICAgICFzdGF0ZS5pc0dhbWVPdmVyICYmXG4gICAgICBzdGF0ZS5hZHZpY2UgIT09IG51bGw7XG5cbiAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuMik7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDk7IGkrKykge1xuICAgICAgY29uc3QgY29sID0gaSAlIDM7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGkgLyAzKTtcbiAgICAgIGNvbnN0IGN4ID0gdGhpcy5ib2FyZFggKyBjb2wgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLmJvYXJkWSArIHJvdyAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjb25zdCB2YWwgPSBzdGF0ZS5ib2FyZFtpXTtcblxuICAgICAgaWYgKGkgPT09IHN0YXRlLmxhc3RNb3ZlICYmIHZhbCAhPT0gbnVsbCkge1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gdmFsID09PSAnTycgPyBDT0xPUlMuY2VsbExhc3RPIDogQ09MT1JTLmNlbGxMYXN0WDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KGN4LCBjeSwgdGhpcy5jZWxsU2l6ZSwgdGhpcy5jZWxsU2l6ZSk7XG4gICAgICB9IGVsc2UgaWYgKFxuICAgICAgICAhc3RhdGUuaXNUaXRsZURlbW8gJiZcbiAgICAgICAgc3RhdGUuaXNQbGF5ZXJUdXJuICYmXG4gICAgICAgICFzdGF0ZS5pc0dhbWVPdmVyICYmXG4gICAgICAgIHZhbCA9PT0gbnVsbCAmJlxuICAgICAgICAoaSA9PT0gc3RhdGUuaG92ZXJlZENlbGwgfHwgaSA9PT0gc3RhdGUuZm9jdXNlZENlbGwpXG4gICAgICApIHtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IENPTE9SUy5jZWxsSG92ZXI7XG4gICAgICAgIGN0eC5maWxsUmVjdChjeCwgY3ksIHRoaXMuY2VsbFNpemUsIHRoaXMuY2VsbFNpemUpO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2hvd0FkdmljZUhpbnRzICYmIHN0YXRlLmFkdmljZSAmJiBzdGF0ZS5hZHZpY2UucHJpbWFyeU1vdmUgPT09IGkgJiYgdmFsID09PSBudWxsKSB7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBgcmdiYSgyMjksIDE2MCwgMTMsICR7MC4xMCArIHB1bHNlICogMC4wOX0pYDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KGN4LCBjeSwgdGhpcy5jZWxsU2l6ZSwgdGhpcy5jZWxsU2l6ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgbWluaW1hbGlzdCBncmlkIGxpbmVzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gQ09MT1JTLmdyaWRMaW5lO1xuICAgIGN0eC5saW5lV2lkdGggPSBNYXRoLm1heCgyLCB0aGlzLmJvYXJkU2l6ZSAqIDAuMDA3NSk7XG4gICAgY3R4LmxpbmVDYXAgPSAncm91bmQnO1xuICAgIGZvciAobGV0IGsgPSAxOyBrIDw9IDI7IGsrKykge1xuICAgICAgY29uc3QgdnggPSB0aGlzLmJvYXJkWCArIGsgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh2eCwgdGhpcy5ib2FyZFkgKyAxMCk7XG4gICAgICBjdHgubGluZVRvKHZ4LCB0aGlzLmJvYXJkWSArIHRoaXMuYm9hcmRTaXplIC0gMTApO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICBjb25zdCBoeSA9IHRoaXMuYm9hcmRZICsgayAqIHRoaXMuY2VsbFNpemU7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHRoaXMuYm9hcmRYICsgMTAsIGh5KTtcbiAgICAgIGN0eC5saW5lVG8odGhpcy5ib2FyZFggKyB0aGlzLmJvYXJkU2l6ZSAtIDEwLCBoeSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcblxuICAgIC8vIElubmVyIGdyaWQgb3V0ZXIgYm9yZGVyXG4gICAgdGhpcy5kcmF3Um91bmRlZFJlY3QoY3R4LCB0aGlzLmJvYXJkWCwgdGhpcy5ib2FyZFksIHRoaXMuYm9hcmRTaXplLCB0aGlzLmJvYXJkU2l6ZSwgcmFkaXVzKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBDT0xPUlMuZ3JpZExpbmU7XG4gICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDEuNSwgdGhpcy5ib2FyZFNpemUgKiAwLjAwNik7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQWR2aWNlIG92ZXJsYXlzIG9uIGVtcHR5IG9wdGltYWwgY2VsbHNcbiAgICBpZiAoc2hvd0FkdmljZUhpbnRzICYmIHN0YXRlLmFkdmljZSkge1xuICAgICAgY29uc3QgcHJpbWFyeSA9IHN0YXRlLmFkdmljZS5wcmltYXJ5TW92ZTtcbiAgICAgIGZvciAoY29uc3QgaWR4IG9mIHN0YXRlLmFkdmljZS5iZXN0TW92ZXMpIHtcbiAgICAgICAgaWYgKHN0YXRlLmJvYXJkW2lkeF0gIT09IG51bGwpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBjb2wgPSBpZHggJSAzO1xuICAgICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGlkeCAvIDMpO1xuICAgICAgICBjb25zdCBjeCA9IHRoaXMuYm9hcmRYICsgY29sICogdGhpcy5jZWxsU2l6ZTtcbiAgICAgICAgY29uc3QgY3kgPSB0aGlzLmJvYXJkWSArIHJvdyAqIHRoaXMuY2VsbFNpemU7XG4gICAgICAgIGNvbnN0IGNlbnRlclggPSBjeCArIHRoaXMuY2VsbFNpemUgKiAwLjU7XG4gICAgICAgIGNvbnN0IGNlbnRlclkgPSBjeSArIHRoaXMuY2VsbFNpemUgKiAwLjU7XG5cbiAgICAgICAgaWYgKGlkeCA9PT0gcHJpbWFyeSkge1xuICAgICAgICAgIGNvbnN0IGluc2V0ID0gdGhpcy5jZWxsU2l6ZSAqIDAuMDk7XG4gICAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgICB0aGlzLmRyYXdSb3VuZGVkUmVjdChcbiAgICAgICAgICAgIGN0eCxcbiAgICAgICAgICAgIGN4ICsgaW5zZXQsXG4gICAgICAgICAgICBjeSArIGluc2V0LFxuICAgICAgICAgICAgdGhpcy5jZWxsU2l6ZSAtIGluc2V0ICogMixcbiAgICAgICAgICAgIHRoaXMuY2VsbFNpemUgLSBpbnNldCAqIDIsXG4gICAgICAgICAgICAxMFxuICAgICAgICAgICk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gQ09MT1JTLmFkdmljZVByaW1hcnlTdHJva2U7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDIuNCArIHB1bHNlICogMC44O1xuICAgICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuNzIgKyBwdWxzZSAqIDAuMjg7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIGN0eC5hcmMoY2VudGVyWCwgY2VudGVyWSAtIHRoaXMuY2VsbFNpemUgKiAwLjA1LCB0aGlzLmNlbGxTaXplICogKDAuMTQgKyBwdWxzZSAqIDAuMDMpLCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gQ09MT1JTLmFkdmljZVByaW1hcnlTdHJva2U7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC40NSArIHB1bHNlICogMC4zNTtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgICBjb25zdCBiYWRnZVcgPSBNYXRoLm1pbih0aGlzLmNlbGxTaXplICogMC43MiwgNzQpO1xuICAgICAgICAgIGNvbnN0IGJhZGdlSCA9IE1hdGgubWF4KDIwLCB0aGlzLmNlbGxTaXplICogMC4yMik7XG4gICAgICAgICAgY29uc3QgYmFkZ2VYID0gY2VudGVyWCAtIGJhZGdlVyAqIDAuNTtcbiAgICAgICAgICBjb25zdCBiYWRnZVkgPSBjeSArIHRoaXMuY2VsbFNpemUgLSBiYWRnZUggLSBpbnNldCAtIDQ7XG4gICAgICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMTtcbiAgICAgICAgICB0aGlzLmRyYXdSb3VuZGVkUmVjdChjdHgsIGJhZGdlWCwgYmFkZ2VZLCBiYWRnZVcsIGJhZGdlSCwgYmFkZ2VIICogMC41KTtcbiAgICAgICAgICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLmFkdmljZUJhZGdlQmc7XG4gICAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBDT0xPUlMuYWR2aWNlQmFkZ2VUZXh0O1xuICAgICAgICAgIGN0eC5mb250ID0gYDcwMCAke01hdGgubWF4KDEwLCBNYXRoLnJvdW5kKGJhZGdlSCAqIDAuNTgpKX1weCBcIlZhcmVsYVJvdW5kXCIsIFwiTm90byBTYW5zIEpQXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgICAgY3R4LmZpbGxUZXh0KCdcdTI2MDUgXHU2NzAwXHU1NTg0JywgY2VudGVyWCwgYmFkZ2VZICsgYmFkZ2VIICogMC41Mik7XG4gICAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjdHguc2F2ZSgpO1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHguc2V0TGluZURhc2goWzQsIDRdKTtcbiAgICAgICAgICBjdHguYXJjKGNlbnRlclgsIGNlbnRlclksIHRoaXMuY2VsbFNpemUgKiAwLjE2LCAwLCBNYXRoLlBJICogMik7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gQ09MT1JTLmFkdmljZVNlY29uZGFyeVN0cm9rZTtcbiAgICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAgICAgY3R4LnNldExpbmVEYXNoKFtdKTtcblxuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSAnI0I4N0IwMCc7XG4gICAgICAgICAgY3R4LmZvbnQgPSBgNzAwICR7TWF0aC5tYXgoMTAsIE1hdGgucm91bmQodGhpcy5jZWxsU2l6ZSAqIDAuMTEpKX1weCBcIlZhcmVsYVJvdW5kXCIsIFwiTm90byBTYW5zIEpQXCIsIHNhbnMtc2VyaWZgO1xuICAgICAgICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICAgICAgICBjdHgudGV4dEJhc2VsaW5lID0gJ21pZGRsZSc7XG4gICAgICAgICAgY3R4LmZpbGxUZXh0KCdcdTRFOTJcdTg5RDInLCBjZW50ZXJYLCBjZW50ZXJZICsgdGhpcy5jZWxsU2l6ZSAqIDAuMjkpO1xuICAgICAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBIb3ZlciBwcmV2aWV3IGdob3N0IG1hcmtcbiAgICBpZiAoXG4gICAgICAhc3RhdGUuaXNUaXRsZURlbW8gJiZcbiAgICAgIHN0YXRlLmlzUGxheWVyVHVybiAmJlxuICAgICAgIXN0YXRlLmlzR2FtZU92ZXIgJiZcbiAgICAgIHN0YXRlLmhvdmVyZWRDZWxsICE9PSBudWxsICYmXG4gICAgICBzdGF0ZS5ib2FyZFtzdGF0ZS5ob3ZlcmVkQ2VsbF0gPT09IG51bGxcbiAgICApIHtcbiAgICAgIGNvbnN0IGNlbnRlciA9IHRoaXMuZ2V0Q2VsbENlbnRlcihzdGF0ZS5ob3ZlcmVkQ2VsbCk7XG4gICAgICBjdHguc2F2ZSgpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC4yMjtcbiAgICAgIGlmIChzdGF0ZS5wbGF5ZXJNYXJrID09PSAnTycpIHtcbiAgICAgICAgdGhpcy5kcmF3TyhjdHgsIGNlbnRlci54LCBjZW50ZXIueSwgdGhpcy5jZWxsU2l6ZSAqIDAuMjgsIDEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kcmF3WChjdHgsIGNlbnRlci54LCBjZW50ZXIueSwgdGhpcy5jZWxsU2l6ZSAqIDAuMjUsIDEpO1xuICAgICAgfVxuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBLZXlib2FyZCBmb2N1cyByaW5nXG4gICAgaWYgKFxuICAgICAgIXN0YXRlLmlzVGl0bGVEZW1vICYmXG4gICAgICBzdGF0ZS5mb2N1c2VkQ2VsbCAhPT0gbnVsbCAmJlxuICAgICAgIXN0YXRlLmlzR2FtZU92ZXIgJiZcbiAgICAgIHN0YXRlLmlzUGxheWVyVHVyblxuICAgICkge1xuICAgICAgY29uc3QgY29sID0gc3RhdGUuZm9jdXNlZENlbGwgJSAzO1xuICAgICAgY29uc3Qgcm93ID0gTWF0aC5mbG9vcihzdGF0ZS5mb2N1c2VkQ2VsbCAvIDMpO1xuICAgICAgY29uc3QgaW5zZXQgPSA1O1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIHRoaXMuZHJhd1JvdW5kZWRSZWN0KFxuICAgICAgICBjdHgsXG4gICAgICAgIHRoaXMuYm9hcmRYICsgY29sICogdGhpcy5jZWxsU2l6ZSArIGluc2V0LFxuICAgICAgICB0aGlzLmJvYXJkWSArIHJvdyAqIHRoaXMuY2VsbFNpemUgKyBpbnNldCxcbiAgICAgICAgdGhpcy5jZWxsU2l6ZSAtIGluc2V0ICogMixcbiAgICAgICAgdGhpcy5jZWxsU2l6ZSAtIGluc2V0ICogMixcbiAgICAgICAgOFxuICAgICAgKTtcbiAgICAgIGN0eC5zdHJva2VTdHlsZSA9IENPTE9SUy5mb2N1c1Jpbmc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgIGN0eC5zZXRMaW5lRGFzaChbNSwgM10pO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG5cbiAgICAvLyBSaXBwbGVzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMucmlwcGxlcykge1xuICAgICAgY29uc3QgdCA9IHIuYWdlIC8gci5kdXJhdGlvbjtcbiAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHQsIDMpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoci54LCByLnksIHRoaXMuY2VsbFNpemUgKiAoMC4xNCArIGVhc2UgKiAwLjM0KSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gci5jb2xvcjtcbiAgICAgIGN0eC5saW5lV2lkdGggPSAyLjUgKiAoMSAtIHQpO1xuICAgICAgY3R4Lmdsb2JhbEFscGhhID0gMC4zNSAqICgxIC0gdCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIFBsYWNlZCBcdTI1Q0YgYW5kIFx1MDBENyBtYXJrc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgOTsgaSsrKSB7XG4gICAgICBjb25zdCBtYXJrID0gc3RhdGUuYm9hcmRbaV07XG4gICAgICBpZiAoIW1hcmspIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY2VudGVyID0gdGhpcy5nZXRDZWxsQ2VudGVyKGkpO1xuICAgICAgY29uc3QgdCA9IHRoaXMuY2VsbEFuaW1baV07XG4gICAgICBpZiAobWFyayA9PT0gJ08nKSB7XG4gICAgICAgIHRoaXMuZHJhd08oY3R4LCBjZW50ZXIueCwgY2VudGVyLnksIHRoaXMuY2VsbFNpemUgKiAwLjI4LCB0KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZHJhd1goY3R4LCBjZW50ZXIueCwgY2VudGVyLnksIHRoaXMuY2VsbFNpemUgKiAwLjI1LCB0KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXaW5uaW5nIGxpbmUgYW5pbWF0aW9uXG4gICAgY29uc3Qgd2luID0gZ2V0V2lubmluZ0xpbmUoc3RhdGUuYm9hcmQpO1xuICAgIGlmICh3aW4pIHtcbiAgICAgIGNvbnN0IHAwID0gdGhpcy5nZXRDZWxsQ2VudGVyKHdpbi5saW5lWzBdKTtcbiAgICAgIGNvbnN0IHAyID0gdGhpcy5nZXRDZWxsQ2VudGVyKHdpbi5saW5lWzJdKTtcbiAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHRoaXMud2luTGluZVByb2dyZXNzLCAzKTtcbiAgICAgIGNvbnN0IGV4ID0gcDAueCArIChwMi54IC0gcDAueCkgKiBlYXNlO1xuICAgICAgY29uc3QgZXkgPSBwMC55ICsgKHAyLnkgLSBwMC55KSAqIGVhc2U7XG5cbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKHAwLngsIHAwLnkpO1xuICAgICAgY3R4LmxpbmVUbyhleCwgZXkpO1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gd2luLndpbm5lciA9PT0gJ08nID8gQ09MT1JTLndpbkxpbmVPIDogQ09MT1JTLndpbkxpbmVYO1xuICAgICAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDcsIHRoaXMuY2VsbFNpemUgKiAwLjA4NSk7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSgwLDAsMCwwLjE2KSc7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICBjdHgucmVzdG9yZSgpO1xuICAgIH1cblxuICAgIC8vIENlbGVicmF0b3J5IHNwYXJrbGVzIGFjcm9zcyB0aGUgdmlld3BvcnRcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya2xlcykge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gcy5hZ2UgLyBzLmxpZmUpO1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUocy54LCBzLnkpO1xuICAgICAgY3R4LnJvdGF0ZShzLnJvdGF0aW9uKTtcbiAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IHMuY29sb3I7XG4gICAgICBjdHguZmlsbFJlY3QoLXMuc2l6ZSAqIDAuNSwgLXMuc2l6ZSAqIDAuNSwgcy5zaXplLCBzLnNpemUgKiAwLjcyKTtcbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfVxuXG4gICAgY3R4LnJlc3RvcmUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd08oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHJhZGl1czogbnVtYmVyLCBwcm9ncmVzczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYzEgPSAxLjcwMTU4O1xuICAgIGNvbnN0IGMzID0gYzEgKyAxO1xuICAgIGNvbnN0IHNjYWxlID1cbiAgICAgIHByb2dyZXNzID49IDFcbiAgICAgICAgPyAxXG4gICAgICAgIDogMSArIGMzICogTWF0aC5wb3cocHJvZ3Jlc3MgLSAxLCAzKSArIGMxICogTWF0aC5wb3cocHJvZ3Jlc3MgLSAxLCAyKTtcbiAgICBjb25zdCByID0gTWF0aC5tYXgoMC4xLCByYWRpdXMgKiBzY2FsZSk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDIyNCwgODMsIDYwLCAwLjIyKSc7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDM7XG5cbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyhjeCwgY3ksIHIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbFN0eWxlID0gQ09MT1JTLm1hcmtPO1xuICAgIGN0eC5maWxsKCk7XG5cbiAgICBjdHguc2hhZG93Q29sb3IgPSAndHJhbnNwYXJlbnQnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKGN4IC0gciAqIDAuMjQsIGN5IC0gciAqIDAuMjQsIHIgKiAwLjIyLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuMjQpJztcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdYKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCBjeDogbnVtYmVyLCBjeTogbnVtYmVyLCBoYWxmOiBudW1iZXIsIHByb2dyZXNzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdHJva2VXID0gTWF0aC5tYXgoNywgdGhpcy5jZWxsU2l6ZSAqIDAuMTE1KTtcbiAgICBjb25zdCBwMSA9IE1hdGgubWluKDEsIHByb2dyZXNzICogMik7XG4gICAgY29uc3QgcDIgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCAocHJvZ3Jlc3MgLSAwLjQyKSAvIDAuNTgpKTtcblxuICAgIGNvbnN0IGVhc2UxID0gMSAtIE1hdGgucG93KDEgLSBwMSwgMyk7XG4gICAgY29uc3QgZWFzZTIgPSAxIC0gTWF0aC5wb3coMSAtIHAyLCAzKTtcblxuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gQ09MT1JTLm1hcmtYO1xuICAgIGN0eC5saW5lV2lkdGggPSBzdHJva2VXO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHguc2hhZG93Q29sb3IgPSAncmdiYSg0MywgOTEsIDEzMiwgMC4xOCknO1xuICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICBjdHguc2hhZG93T2Zmc2V0WSA9IDI7XG5cbiAgICBpZiAoZWFzZTEgPiAwKSB7XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKGN4IC0gaGFsZiwgY3kgLSBoYWxmKTtcbiAgICAgIGN0eC5saW5lVG8oY3ggLSBoYWxmICsgMiAqIGhhbGYgKiBlYXNlMSwgY3kgLSBoYWxmICsgMiAqIGhhbGYgKiBlYXNlMSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuXG4gICAgaWYgKGVhc2UyID4gMCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyhjeCArIGhhbGYsIGN5IC0gaGFsZik7XG4gICAgICBjdHgubGluZVRvKGN4ICsgaGFsZiAtIDIgKiBoYWxmICogZWFzZTIsIGN5IC0gaGFsZiArIDIgKiBoYWxmICogZWFzZTIpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSb3VuZGVkUmVjdChcbiAgICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKHggKyByLCB5KTtcbiAgICBjdHguYXJjVG8oeCArIHcsIHksIHggKyB3LCB5ICsgaCwgcik7XG4gICAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHIpO1xuICAgIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcik7XG4gICAgY3R4LmFyY1RvKHgsIHksIHggKyB3LCB5LCByKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVkU3RhdHMgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnbWFydWJhdHN1X2xhYl9zdGF0c192MSc7XG5jb25zdCBtZW1vcnlTdG9yZSA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmNvbnN0IERFRkFVTFRfU1RBVFM6IFNhdmVkU3RhdHMgPSB7XG4gIGRyYXdzTWFzdGVyZWQ6IDAsXG4gIGdhbWVzUGxheWVkOiAwLFxuICBtdXRlZDogZmFsc2UsXG4gIGFkdmljZUVuYWJsZWQ6IHRydWUsXG4gIHByZWZlcnJlZFNpZGU6ICdPJyxcbn07XG5cbmZ1bmN0aW9uIHBhcnNlU3RhdHMocmF3OiB1bmtub3duKTogU2F2ZWRTdGF0cyB7XG4gIGlmICghcmF3KSByZXR1cm4geyAuLi5ERUZBVUxUX1NUQVRTIH07XG4gIHRyeSB7XG4gICAgY29uc3Qgb2JqID0gdHlwZW9mIHJhdyA9PT0gJ3N0cmluZycgPyBKU09OLnBhcnNlKHJhdykgOiByYXc7XG4gICAgaWYgKG9iaiAmJiB0eXBlb2Ygb2JqID09PSAnb2JqZWN0Jykge1xuICAgICAgY29uc3QgcmVjID0gb2JqIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgZHJhd3NNYXN0ZXJlZDogdHlwZW9mIHJlYy5kcmF3c01hc3RlcmVkID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUocmVjLmRyYXdzTWFzdGVyZWQpID8gcmVjLmRyYXdzTWFzdGVyZWQgOiAwLFxuICAgICAgICBnYW1lc1BsYXllZDogdHlwZW9mIHJlYy5nYW1lc1BsYXllZCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKHJlYy5nYW1lc1BsYXllZCkgPyByZWMuZ2FtZXNQbGF5ZWQgOiAwLFxuICAgICAgICBtdXRlZDogdHlwZW9mIHJlYy5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gcmVjLm11dGVkIDogZmFsc2UsXG4gICAgICAgIGFkdmljZUVuYWJsZWQ6IHR5cGVvZiByZWMuYWR2aWNlRW5hYmxlZCA9PT0gJ2Jvb2xlYW4nID8gcmVjLmFkdmljZUVuYWJsZWQgOiB0cnVlLFxuICAgICAgICBwcmVmZXJyZWRTaWRlOiByZWMucHJlZmVycmVkU2lkZSA9PT0gJ1gnID8gJ1gnIDogJ08nLFxuICAgICAgfTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBtYWxmb3JtZWQgc3RvcmVkIHBheWxvYWRzXG4gIH1cbiAgcmV0dXJuIHsgLi4uREVGQVVMVF9TVEFUUyB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRzKCk6IFByb21pc2U8U2F2ZWRTdGF0cz4ge1xuICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHBmU3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHRpbWVvdXQgPSBuZXcgUHJvbWlzZTx1bmRlZmluZWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUodW5kZWZpbmVkKSwgNjAwKSk7XG4gICAgICBjb25zdCByZXN1bHQgPSBhd2FpdCBQcm9taXNlLnJhY2UoW3BmU3RvcmFnZS5nZXQoU1RPUkFHRV9LRVkpLCB0aW1lb3V0XSk7XG4gICAgICBpZiAocmVzdWx0ICE9PSB1bmRlZmluZWQgJiYgcmVzdWx0ICE9PSBudWxsKSB7XG4gICAgICAgIHJldHVybiBwYXJzZVN0YXRzKHJlc3VsdCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayB0byBsb2NhbC9tZW1vcnlcbiAgICB9XG4gIH1cblxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTVE9SQUdFX0tFWSk7XG4gICAgaWYgKHJhdykgcmV0dXJuIHBhcnNlU3RhdHMocmF3KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZSBhY2Nlc3NcbiAgfVxuXG4gIGNvbnN0IG1lbSA9IG1lbW9yeVN0b3JlLmdldChTVE9SQUdFX0tFWSk7XG4gIHJldHVybiBwYXJzZVN0YXRzKG1lbSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlU3RhdHMoc3RhdHM6IFNhdmVkU3RhdHMpOiB2b2lkIHtcbiAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHN0YXRzKTtcbiAgbWVtb3J5U3RvcmUuc2V0KFNUT1JBR0VfS0VZLCBzZXJpYWxpemVkKTtcblxuICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHBmU3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHZvaWQgcGZTdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgc3RhdHMpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgYmVsb3dcbiAgICB9XG4gIH1cblxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgc2VyaWFsaXplZCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBzdG9yYWdlIHF1b3RhIG9yIFNlY3VyaXR5RXJyb3IgaW4gc2FuZGJveGVkIGZyYW1lc1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2aWJyYXRlTGlnaHQobXMgPSAxMik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiB0eXBlb2YgbmF2aWdhdG9yLnZpYnJhdGUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKG1zKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSB1bnN1cHBvcnRlZCBwbGF0Zm9ybXNcbiAgfVxufVxuIiwgImltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQm9hcmRSZW5kZXJlciB9IGZyb20gJy4vYm9hcmRSZW5kZXJlcic7XG5pbXBvcnQge1xuICBjbG9uZUJvYXJkLFxuICBjb3VudE1vdmVzLFxuICBjcmVhdGVFbXB0eUJvYXJkLFxuICBldmFsdWF0ZVBsYXllck1vdmUsXG4gIGdldEJlc3RBaU1vdmUsXG4gIGdldEdhbWVTdGF0dXMsXG4gIGdldFBsYXllckFkdmljZSxcbiAgbWFya1N5bWJvbCxcbiAgb3Bwb25lbnRPZixcbn0gZnJvbSAnLi9taW5pbWF4JztcbmltcG9ydCB7IGxvYWRTdGF0cywgc2F2ZVN0YXRzLCB2aWJyYXRlTGlnaHQgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHtcbiAgQWR2aWNlSW5mbyxcbiAgQm9hcmQsXG4gIEdhbWVTdGF0dXMsXG4gIEhpc3RvcnlFbnRyeSxcbiAgTWFyayxcbiAgU2F2ZWRTdGF0cyxcbiAgU2NyZWVuTW9kZSxcbn0gZnJvbSAnLi90eXBlcyc7XG5cbi8vIENsYXNzaWMgcGVyZmVjdC1kcmF3IGRlbW8gc2VxdWVuY2UgcGxheWVkIGdlbnRseSBvbiB0aGUgdGl0bGUgc2NyZWVuIGJhY2tncm91bmRcbmNvbnN0IERFTU9fTU9WRVM6IHsgY2VsbDogbnVtYmVyOyBtYXJrOiBNYXJrIH1bXSA9IFtcbiAgeyBjZWxsOiA0LCBtYXJrOiAnTycgfSxcbiAgeyBjZWxsOiAwLCBtYXJrOiAnWCcgfSxcbiAgeyBjZWxsOiAyLCBtYXJrOiAnTycgfSxcbiAgeyBjZWxsOiA2LCBtYXJrOiAnWCcgfSxcbiAgeyBjZWxsOiAzLCBtYXJrOiAnTycgfSxcbiAgeyBjZWxsOiA1LCBtYXJrOiAnWCcgfSxcbiAgeyBjZWxsOiA3LCBtYXJrOiAnTycgfSxcbiAgeyBjZWxsOiAxLCBtYXJrOiAnWCcgfSxcbiAgeyBjZWxsOiA4LCBtYXJrOiAnTycgfSxcbl07XG5cbmNsYXNzIE1hcnViYXRzdUxhYkdhbWUge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgcmVuZGVyZXI6IEJvYXJkUmVuZGVyZXI7XG4gIHByaXZhdGUgY2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudDtcblxuICAvLyBDb3JlIGdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHBsYXllck1hcms6IE1hcmsgPSAnTyc7IC8vIE8gPSBcdTI1Q0YgKFx1NTE0OFx1NjUzQiksIFggPSBcdTAwRDcgKFx1NUY4Q1x1NjUzQilcbiAgcHJpdmF0ZSBoaXN0b3J5OiBIaXN0b3J5RW50cnlbXSA9IFtdO1xuICBwcml2YXRlIGhpc3RvcnlJbmRleCA9IDA7XG4gIHByaXZhdGUgYWR2aWNlRW5hYmxlZCA9IHRydWU7XG4gIHByaXZhdGUgY3VycmVudEFkdmljZTogQWR2aWNlSW5mbyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YXRzOiBTYXZlZFN0YXRzID0ge1xuICAgIGRyYXdzTWFzdGVyZWQ6IDAsXG4gICAgZ2FtZXNQbGF5ZWQ6IDAsXG4gICAgbXV0ZWQ6IGZhbHNlLFxuICAgIGFkdmljZUVuYWJsZWQ6IHRydWUsXG4gICAgcHJlZmVycmVkU2lkZTogJ08nLFxuICB9O1xuXG4gIC8vIFRpbWluZyAmIGFuaW1hdGlvbiBzdGF0ZVxuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGFpVGhpbmtSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIGhvdmVyZWRDZWxsOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmb2N1c2VkQ2VsbDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbGFzdFJhZlRpbWUgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcblxuICAvLyBUaXRsZSBiYWNrZ3JvdW5kIGRlbW8gc3RhdGVcbiAgcHJpdmF0ZSBkZW1vQm9hcmQ6IEJvYXJkID0gY3JlYXRlRW1wdHlCb2FyZCgpO1xuICBwcml2YXRlIGRlbW9TdGVwID0gMDtcbiAgcHJpdmF0ZSBkZW1vVGltZXIgPSAwLjY7XG4gIHByaXZhdGUgZGVtb0xhc3RNb3ZlOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmcgc3RhdGVcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgLy8gRE9NIHJlZmVyZW5jZXNcbiAgcHJpdmF0ZSBlbFRpdGxlT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnRuU3RhcnQhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpdGxlU2lkZU8hOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFRpdGxlU2lkZVghOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0blNpZGVPITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5TaWRlWCE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuVW5kbyE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuUmVkbyE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuUmVzZXQhOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBlbEJ0bkFkdmljZSE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsQnRuTXV0ZSE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGVsVHVybkJhZGdlITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxUdXJuVGV4dCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsTW92ZUNvdW50ZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbERyYXdzQ291bnQhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvYWNoVGFnITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZWxDb2FjaEJvZHkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbENvYWNoUGFuZWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJlc3VsdEJhbm5lciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsUmVzdWx0VGl0bGUhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbFJlc3VsdFN1YiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGVsQnRuUGxheUFnYWluITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZWxCdG5SZXZpZXdVbmRvITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5jYW52YXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYm9hcmQtY2FudmFzJykgYXMgSFRNTENhbnZhc0VsZW1lbnQ7XG4gICAgY29uc3Qgc2xvdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JvYXJkLXNsb3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcigpO1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgQm9hcmRSZW5kZXJlcih0aGlzLmNhbnZhcywgc2xvdEVsKTtcblxuICAgIGRvY3VtZW50LmJvZHkuY2xhc3NMaXN0LmFkZCgnaXMtdGl0bGUtc2NyZWVuJyk7XG4gICAgdGhpcy5iaW5kRG9tKCk7XG4gICAgdGhpcy5pbml0R2FtZUhpc3RvcnkoJ08nLCBmYWxzZSk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHRoaXMuaHlkcmF0ZVN0b3JhZ2UoKTtcblxuICAgIHRoaXMubGFzdFJhZlRpbWUgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmREb20oKTogdm9pZCB7XG4gICAgdGhpcy5lbFRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuZWxCdG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsVGl0bGVTaWRlTyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zaWRlLW8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsVGl0bGVTaWRlWCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1zaWRlLXgnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuU2lkZU8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNpZGUtbycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxCdG5TaWRlWCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2lkZS14JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5lbEJ0blVuZG8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVuZG8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuUmVkbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVkbycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxCdG5SZXNldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzZXQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuQWR2aWNlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hZHZpY2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuZWxUdXJuQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHVybi1iYWRnZScpITtcbiAgICB0aGlzLmVsVHVyblRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHVybi10ZXh0JykhO1xuICAgIHRoaXMuZWxNb3ZlQ291bnRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb3ZlLWNvdW50ZXInKSE7XG4gICAgdGhpcy5lbERyYXdzQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZHJhd3MtY291bnQnKSE7XG4gICAgdGhpcy5lbENvYWNoVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvYWNoLXRhZycpITtcbiAgICB0aGlzLmVsQ29hY2hCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvYWNoLWJvZHknKSE7XG4gICAgdGhpcy5lbENvYWNoUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29hY2gtcGFuZWwnKSE7XG4gICAgdGhpcy5lbFJlc3VsdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtYmFubmVyJykhO1xuICAgIHRoaXMuZWxSZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSE7XG4gICAgdGhpcy5lbFJlc3VsdFN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtc3ViJykhO1xuICAgIHRoaXMuZWxCdG5QbGF5QWdhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmVsQnRuUmV2aWV3VW5kbyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmV2aWV3LXVuZG8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgfVxuXG4gIHByaXZhdGUgaHlkcmF0ZVN0b3JhZ2UoKTogdm9pZCB7XG4gICAgdm9pZCBsb2FkU3RhdHMoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc3RhdHMgPSBsb2FkZWQ7XG4gICAgICB0aGlzLmFkdmljZUVuYWJsZWQgPSBsb2FkZWQuYWR2aWNlRW5hYmxlZDtcbiAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobG9hZGVkLm11dGVkKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnBsYXllck1hcmsgPSBsb2FkZWQucHJlZmVycmVkU2lkZTtcbiAgICAgICAgdGhpcy5zeW5jVGl0bGVTaWRlQnV0dG9ucygpO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcGVyc2lzdFN0YXRzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdHMubXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLnN0YXRzLmFkdmljZUVuYWJsZWQgPSB0aGlzLmFkdmljZUVuYWJsZWQ7XG4gICAgdGhpcy5zdGF0cy5wcmVmZXJyZWRTaWRlID0gdGhpcy5wbGF5ZXJNYXJrO1xuICAgIHNhdmVTdGF0cyh0aGlzLnN0YXRzKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudEVudHJ5KCk6IEhpc3RvcnlFbnRyeSB7XG4gICAgcmV0dXJuIHRoaXMuaGlzdG9yeVt0aGlzLmhpc3RvcnlJbmRleF07XG4gIH1cblxuICBwcml2YXRlIGN1cnJlbnRTdGF0dXMoKTogR2FtZVN0YXR1cyB7XG4gICAgcmV0dXJuIGdldEdhbWVTdGF0dXModGhpcy5jdXJyZW50RW50cnkoKS5ib2FyZCk7XG4gIH1cblxuICBwcml2YXRlIGlzUGxheWVyVHVybigpOiBib29sZWFuIHtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMuY3VycmVudEVudHJ5KCk7XG4gICAgcmV0dXJuIHRoaXMuY3VycmVudFN0YXR1cygpID09PSAncGxheWluZycgJiYgZW50cnkudHVybiA9PT0gdGhpcy5wbGF5ZXJNYXJrO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0R2FtZUhpc3Rvcnkoc2lkZTogTWFyaywgc3RhcnRQbGF5aW5nOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5ZXJNYXJrID0gc2lkZTtcbiAgICB0aGlzLmFpVGhpbmtSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuaG92ZXJlZENlbGwgPSBudWxsO1xuICAgIHRoaXMuZm9jdXNlZENlbGwgPSBudWxsO1xuXG4gICAgdGhpcy5oaXN0b3J5ID0gW1xuICAgICAge1xuICAgICAgICBib2FyZDogY3JlYXRlRW1wdHlCb2FyZCgpLFxuICAgICAgICBsYXN0TW92ZTogbnVsbCxcbiAgICAgICAgbGFzdEFjdG9yOiBudWxsLFxuICAgICAgICB0dXJuOiAnTycsXG4gICAgICB9LFxuICAgIF07XG4gICAgdGhpcy5oaXN0b3J5SW5kZXggPSAwO1xuXG4gICAgaWYgKHN0YXJ0UGxheWluZykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBkb2N1bWVudC5ib2R5LmNsYXNzTGlzdC5yZW1vdmUoJ2lzLXRpdGxlLXNjcmVlbicpO1xuICAgICAgdGhpcy5lbFRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdpcy1oaWRkZW4nKTtcbiAgICAgIHRoaXMuZWxUaXRsZU92ZXJsYXkuc2V0QXR0cmlidXRlKCdhcmlhLWhpZGRlbicsICd0cnVlJyk7XG4gICAgICAvLyBJZiBwbGF5ZXIgY2hvc2UgXHU1RjhDXHU2NTNCIChcdTAwRDcpLCBzY2hlZHVsZSBBSSdzIG9wZW5pbmcgXHUyNUNGIG1vdmVcbiAgICAgIGlmICh0aGlzLnBsYXllck1hcmsgPT09ICdYJykge1xuICAgICAgICB0aGlzLmFpVGhpbmtSZW1haW5pbmcgPSAwLjM0O1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlQWR2aWNlKCk7XG4gICAgdGhpcy5zeW5jVGl0bGVTaWRlQnV0dG9ucygpO1xuICAgIHRoaXMucmVmcmVzaFVJKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKHNpZGU/OiBNYXJrKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB2aWJyYXRlTGlnaHQoMTApO1xuICAgIGNvbnN0IGNob3NlbiA9IHNpZGUgPz8gdGhpcy5wbGF5ZXJNYXJrO1xuICAgIHRoaXMuaW5pdEdhbWVIaXN0b3J5KGNob3NlbiwgdHJ1ZSk7XG4gICAgdGhpcy5wZXJzaXN0U3RhdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlQWR2aWNlKCk6IHZvaWQge1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5jdXJyZW50RW50cnkoKTtcbiAgICBjb25zdCBzdGF0dXMgPSBnZXRHYW1lU3RhdHVzKGVudHJ5LmJvYXJkKTtcbiAgICBpZiAoc3RhdHVzID09PSAncGxheWluZycgJiYgZW50cnkudHVybiA9PT0gdGhpcy5wbGF5ZXJNYXJrKSB7XG4gICAgICB0aGlzLmN1cnJlbnRBZHZpY2UgPSBnZXRQbGF5ZXJBZHZpY2UoZW50cnkuYm9hcmQsIHRoaXMucGxheWVyTWFyayk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY3VycmVudEFkdmljZSA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYWNlUGxheWVyTW92ZShjZWxsSW5kZXg6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgcmV0dXJuIGZhbHNlO1xuICAgIGlmIChjZWxsSW5kZXggPCAwIHx8IGNlbGxJbmRleCA+IDgpIHJldHVybiBmYWxzZTtcbiAgICBpZiAoIXRoaXMuaXNQbGF5ZXJUdXJuKCkpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5haVRoaW5rUmVtYWluaW5nID4gMCkgcmV0dXJuIGZhbHNlO1xuXG4gICAgY29uc3QgZW50cnkgPSB0aGlzLmN1cnJlbnRFbnRyeSgpO1xuICAgIGlmIChlbnRyeS5ib2FyZFtjZWxsSW5kZXhdICE9PSBudWxsKSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAvLyBFdmFsdWF0ZSBtb3ZlIHF1YWxpdHkgYmVmb3JlIGFwcGx5aW5nXG4gICAgY29uc3QgZXZhbHVhdGlvbiA9IGV2YWx1YXRlUGxheWVyTW92ZShlbnRyeS5ib2FyZCwgY2VsbEluZGV4LCB0aGlzLnBsYXllck1hcmspO1xuXG4gICAgY29uc3QgbmV4dEJvYXJkID0gY2xvbmVCb2FyZChlbnRyeS5ib2FyZCk7XG4gICAgbmV4dEJvYXJkW2NlbGxJbmRleF0gPSB0aGlzLnBsYXllck1hcms7XG4gICAgY29uc3QgbmV4dFR1cm4gPSBvcHBvbmVudE9mKHRoaXMucGxheWVyTWFyayk7XG5cbiAgICAvLyBUcnVuY2F0ZSBhbnkgZnV0dXJlIHJlZG8gYnJhbmNoIHdoZW4gbWFraW5nIGEgbmV3IG1vdmVcbiAgICBpZiAodGhpcy5oaXN0b3J5SW5kZXggPCB0aGlzLmhpc3RvcnkubGVuZ3RoIC0gMSkge1xuICAgICAgdGhpcy5oaXN0b3J5ID0gdGhpcy5oaXN0b3J5LnNsaWNlKDAsIHRoaXMuaGlzdG9yeUluZGV4ICsgMSk7XG4gICAgfVxuXG4gICAgdGhpcy5oaXN0b3J5LnB1c2goe1xuICAgICAgYm9hcmQ6IG5leHRCb2FyZCxcbiAgICAgIGxhc3RNb3ZlOiBjZWxsSW5kZXgsXG4gICAgICBsYXN0QWN0b3I6ICdwbGF5ZXInLFxuICAgICAgdHVybjogbmV4dFR1cm4sXG4gICAgICBtb3ZlVGl0bGU6IGV2YWx1YXRpb24udGl0bGUsXG4gICAgICBtb3ZlTm90ZTogZXZhbHVhdGlvbi5tZXNzYWdlLFxuICAgICAgd2FzTWlzdGFrZTogZXZhbHVhdGlvbi53YXNCbHVuZGVyLFxuICAgIH0pO1xuICAgIHRoaXMuaGlzdG9yeUluZGV4ID0gdGhpcy5oaXN0b3J5Lmxlbmd0aCAtIDE7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkodGhpcy5wbGF5ZXJNYXJrID09PSAnTycgPyAncGxhY2VfbycgOiAncGxhY2VfeCcpO1xuICAgIHZpYnJhdGVMaWdodCgxMik7XG4gICAgdGhpcy5yZW5kZXJlci50cmlnZ2VyQ2VsbFJpcHBsZShjZWxsSW5kZXgsIHRoaXMucGxheWVyTWFyayk7XG5cbiAgICBjb25zdCBzdGF0dXMgPSBnZXRHYW1lU3RhdHVzKG5leHRCb2FyZCk7XG4gICAgaWYgKHN0YXR1cyAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLm9uR2FtZUZpbmlzaGVkKHN0YXR1cyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWlUaGlua1JlbWFpbmluZyA9IDAuMzY7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVBZHZpY2UoKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHBlcmZvcm1BaU1vdmUoKTogdm9pZCB7XG4gICAgY29uc3QgZW50cnkgPSB0aGlzLmN1cnJlbnRFbnRyeSgpO1xuICAgIGNvbnN0IHN0YXR1cyA9IGdldEdhbWVTdGF0dXMoZW50cnkuYm9hcmQpO1xuICAgIGNvbnN0IGFpTWFyayA9IG9wcG9uZW50T2YodGhpcy5wbGF5ZXJNYXJrKTtcbiAgICBpZiAoc3RhdHVzICE9PSAncGxheWluZycgfHwgZW50cnkudHVybiAhPT0gYWlNYXJrKSByZXR1cm47XG5cbiAgICBjb25zdCBtb3ZlID0gZ2V0QmVzdEFpTW92ZShlbnRyeS5ib2FyZCwgYWlNYXJrKTtcbiAgICBpZiAobW92ZSA8IDApIHJldHVybjtcblxuICAgIGNvbnN0IG5leHRCb2FyZCA9IGNsb25lQm9hcmQoZW50cnkuYm9hcmQpO1xuICAgIG5leHRCb2FyZFttb3ZlXSA9IGFpTWFyaztcblxuICAgIC8vIFRydW5jYXRlIGZ1dHVyZSBicmFuY2ggaWYgYW55XG4gICAgaWYgKHRoaXMuaGlzdG9yeUluZGV4IDwgdGhpcy5oaXN0b3J5Lmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuaGlzdG9yeSA9IHRoaXMuaGlzdG9yeS5zbGljZSgwLCB0aGlzLmhpc3RvcnlJbmRleCArIDEpO1xuICAgIH1cblxuICAgIHRoaXMuaGlzdG9yeS5wdXNoKHtcbiAgICAgIGJvYXJkOiBuZXh0Qm9hcmQsXG4gICAgICBsYXN0TW92ZTogbW92ZSxcbiAgICAgIGxhc3RBY3RvcjogJ2FpJyxcbiAgICAgIHR1cm46IHRoaXMucGxheWVyTWFyayxcbiAgICAgIG1vdmVUaXRsZTogZW50cnkubW92ZVRpdGxlLFxuICAgICAgbW92ZU5vdGU6IGVudHJ5Lm1vdmVOb3RlLFxuICAgICAgd2FzTWlzdGFrZTogZW50cnkud2FzTWlzdGFrZSxcbiAgICB9KTtcbiAgICB0aGlzLmhpc3RvcnlJbmRleCA9IHRoaXMuaGlzdG9yeS5sZW5ndGggLSAxO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KGFpTWFyayA9PT0gJ08nID8gJ3BsYWNlX28nIDogJ3BsYWNlX3gnKTtcbiAgICB0aGlzLnJlbmRlcmVyLnRyaWdnZXJDZWxsUmlwcGxlKG1vdmUsIGFpTWFyayk7XG5cbiAgICBjb25zdCBuZXh0U3RhdHVzID0gZ2V0R2FtZVN0YXR1cyhuZXh0Qm9hcmQpO1xuICAgIGlmIChuZXh0U3RhdHVzICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMub25HYW1lRmluaXNoZWQobmV4dFN0YXR1cyk7XG4gICAgfVxuXG4gICAgdGhpcy5yZWNvbXB1dGVBZHZpY2UoKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIG9uR2FtZUZpbmlzaGVkKHN0YXR1czogR2FtZVN0YXR1cyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmFpVGhpbmtSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuc3RhdHMuZ2FtZXNQbGF5ZWQgKz0gMTtcblxuICAgIGlmIChzdGF0dXMgPT09ICdkcmF3Jykge1xuICAgICAgdGhpcy5zdGF0cy5kcmF3c01hc3RlcmVkICs9IDE7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2RyYXcnKTtcbiAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlckNlbGVicmF0aW9uKCdkcmF3Jyk7XG4gICAgfSBlbHNlIGlmIChcbiAgICAgIChzdGF0dXMgPT09ICd3aW5fTycgJiYgdGhpcy5wbGF5ZXJNYXJrID09PSAnTycpIHx8XG4gICAgICAoc3RhdHVzID09PSAnd2luX1gnICYmIHRoaXMucGxheWVyTWFyayA9PT0gJ1gnKVxuICAgICkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCd3aW4nKTtcbiAgICAgIHRoaXMucmVuZGVyZXIudHJpZ2dlckNlbGVicmF0aW9uKCd3aW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdsb3NlJyk7XG4gICAgfVxuXG4gICAgdGhpcy5wZXJzaXN0U3RhdHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TWluVW5kb0luZGV4KCk6IG51bWJlciB7XG4gICAgLy8gSWYgcGxheWVyIGlzIFx1NUY4Q1x1NjUzQiAoXHUwMEQ3KSwgaW5kZXggMSBpcyB0aGUgcGxheWVyJ3MgZmlyc3QgZGVjaXNpb24gcG9pbnQgKGFmdGVyIEFJJ3Mgb3BlbmluZyBcdTI1Q0YpXG4gICAgaWYgKHRoaXMucGxheWVyTWFyayA9PT0gJ1gnICYmIHRoaXMuaGlzdG9yeS5sZW5ndGggPiAxKSB7XG4gICAgICByZXR1cm4gMTtcbiAgICB9XG4gICAgcmV0dXJuIDA7XG4gIH1cblxuICBwdWJsaWMgY2FuVW5kbygpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5zY3JlZW4gIT09ICd0aXRsZScgJiYgdGhpcy5oaXN0b3J5SW5kZXggPiB0aGlzLmdldE1pblVuZG9JbmRleCgpO1xuICB9XG5cbiAgcHVibGljIGNhblJlZG8oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuc2NyZWVuICE9PSAndGl0bGUnICYmIHRoaXMuaGlzdG9yeUluZGV4IDwgdGhpcy5oaXN0b3J5Lmxlbmd0aCAtIDE7XG4gIH1cblxuICBwdWJsaWMgdW5kbygpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuY2FuVW5kbygpKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYWlUaGlua1JlbWFpbmluZyA9IDA7XG5cbiAgICBjb25zdCBtaW5JZHggPSB0aGlzLmdldE1pblVuZG9JbmRleCgpO1xuICAgIGxldCB0YXJnZXQgPSB0aGlzLmhpc3RvcnlJbmRleCAtIDE7XG4gICAgLy8gU3RlcCBiYWNrIHRvIHRoZSBwcmV2aW91cyBwbGF5ZXIgdHVybiBzbyB0aGUgcGxheWVyIGltbWVkaWF0ZWx5IHJlZ2FpbnMgY29udHJvbFxuICAgIHdoaWxlICh0YXJnZXQgPiBtaW5JZHggJiYgdGhpcy5oaXN0b3J5W3RhcmdldF0udHVybiAhPT0gdGhpcy5wbGF5ZXJNYXJrKSB7XG4gICAgICB0YXJnZXQtLTtcbiAgICB9XG5cbiAgICB0aGlzLmhpc3RvcnlJbmRleCA9IE1hdGgubWF4KG1pbklkeCwgdGFyZ2V0KTtcbiAgICB0aGlzLnNjcmVlbiA9IGdldEdhbWVTdGF0dXModGhpcy5jdXJyZW50RW50cnkoKS5ib2FyZCkgPT09ICdwbGF5aW5nJyA/ICdwbGF5aW5nJyA6ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5hdWRpby5wbGF5KCd1bmRvJyk7XG4gICAgdmlicmF0ZUxpZ2h0KDgpO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVBZHZpY2UoKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVkbygpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuY2FuUmVkbygpKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYWlUaGlua1JlbWFpbmluZyA9IDA7XG5cbiAgICBjb25zdCBtYXhJZHggPSB0aGlzLmhpc3RvcnkubGVuZ3RoIC0gMTtcbiAgICBsZXQgdGFyZ2V0ID0gdGhpcy5oaXN0b3J5SW5kZXggKyAxO1xuICAgIC8vIFN0ZXAgZm9yd2FyZCB0byB0aGUgbmV4dCBwbGF5ZXIgdHVybiBvciB0ZXJtaW5hbCBnYW1lLW92ZXIgcG9zaXRpb25cbiAgICB3aGlsZSAoXG4gICAgICB0YXJnZXQgPCBtYXhJZHggJiZcbiAgICAgIHRoaXMuaGlzdG9yeVt0YXJnZXRdLnR1cm4gIT09IHRoaXMucGxheWVyTWFyayAmJlxuICAgICAgZ2V0R2FtZVN0YXR1cyh0aGlzLmhpc3RvcnlbdGFyZ2V0XS5ib2FyZCkgPT09ICdwbGF5aW5nJ1xuICAgICkge1xuICAgICAgdGFyZ2V0Kys7XG4gICAgfVxuXG4gICAgdGhpcy5oaXN0b3J5SW5kZXggPSBNYXRoLm1pbihtYXhJZHgsIHRhcmdldCk7XG4gICAgdGhpcy5zY3JlZW4gPSBnZXRHYW1lU3RhdHVzKHRoaXMuY3VycmVudEVudHJ5KCkuYm9hcmQpID09PSAncGxheWluZycgPyAncGxheWluZycgOiAnZ2FtZW92ZXInO1xuICAgIHRoaXMuYXVkaW8ucGxheSgncmVkbycpO1xuICAgIHZpYnJhdGVMaWdodCg4KTtcblxuICAgIHRoaXMucmVjb21wdXRlQWR2aWNlKCk7XG4gICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUFkdmljZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hZHZpY2VFbmFibGVkID0gIXRoaXMuYWR2aWNlRW5hYmxlZDtcbiAgICB0aGlzLmF1ZGlvLnBsYXkodGhpcy5hZHZpY2VFbmFibGVkID8gJ2FkdmljZScgOiAnY2xpY2snKTtcbiAgICB2aWJyYXRlTGlnaHQoOCk7XG4gICAgdGhpcy5wZXJzaXN0U3RhdHMoKTtcbiAgICB0aGlzLnJlZnJlc2hVSSgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYWR2aWNlRW5hYmxlZDtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1RpdGxlU2lkZUJ1dHRvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5lbFRpdGxlU2lkZU8uY2xhc3NMaXN0LnRvZ2dsZSgnaXMtYWN0aXZlJywgdGhpcy5wbGF5ZXJNYXJrID09PSAnTycpO1xuICAgIHRoaXMuZWxUaXRsZVNpZGVYLmNsYXNzTGlzdC50b2dnbGUoJ2lzLWFjdGl2ZScsIHRoaXMucGxheWVyTWFyayA9PT0gJ1gnKTtcbiAgICB0aGlzLmVsQnRuU2lkZU8uY2xhc3NMaXN0LnRvZ2dsZSgnaXMtYWN0aXZlJywgdGhpcy5wbGF5ZXJNYXJrID09PSAnTycpO1xuICAgIHRoaXMuZWxCdG5TaWRlWC5jbGFzc0xpc3QudG9nZ2xlKCdpcy1hY3RpdmUnLCB0aGlzLnBsYXllck1hcmsgPT09ICdYJyk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hVSSgpOiB2b2lkIHtcbiAgICBjb25zdCBlbnRyeSA9IHRoaXMuY3VycmVudEVudHJ5KCk7XG4gICAgY29uc3Qgc3RhdHVzID0gZ2V0R2FtZVN0YXR1cyhlbnRyeS5ib2FyZCk7XG4gICAgY29uc3QgbW92ZXMgPSBjb3VudE1vdmVzKGVudHJ5LmJvYXJkKTtcbiAgICBjb25zdCBtYXhNb3ZlcyA9IGNvdW50TW92ZXModGhpcy5oaXN0b3J5W3RoaXMuaGlzdG9yeS5sZW5ndGggLSAxXS5ib2FyZCk7XG5cbiAgICB0aGlzLnN5bmNUaXRsZVNpZGVCdXR0b25zKCk7XG5cbiAgICAvLyBNb3ZlICYgbWFzdGVyeSBjb3VudGVyc1xuICAgIHRoaXMuZWxNb3ZlQ291bnRlci50ZXh0Q29udGVudCA9XG4gICAgICBtYXhNb3ZlcyA+IG1vdmVzID8gYCR7bW92ZXN9IC8gJHttYXhNb3Zlc31cdTYyNEJcdTc2RUVgIDogYCR7bW92ZXN9XHU2MjRCXHU3NkVFYDtcbiAgICB0aGlzLmVsRHJhd3NDb3VudC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RhdHMuZHJhd3NNYXN0ZXJlZH1gO1xuXG4gICAgLy8gVHVybiBpbmRpY2F0b3JcbiAgICB0aGlzLmVsVHVybkJhZGdlLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLW8nLCAnaXMteCcsICdpcy1kcmF3Jyk7XG4gICAgaWYgKHN0YXR1cyA9PT0gJ2RyYXcnKSB7XG4gICAgICB0aGlzLmVsVHVybkJhZGdlLmNsYXNzTGlzdC5hZGQoJ2lzLWRyYXcnKTtcbiAgICAgIHRoaXMuZWxUdXJuVGV4dC50ZXh0Q29udGVudCA9ICdcdTVCOENcdTUxNjhcdTVGMTVcdTMwNERcdTUyMDZcdTMwNTFcdUZGMDEnO1xuICAgIH0gZWxzZSBpZiAoc3RhdHVzID09PSAnd2luX08nKSB7XG4gICAgICB0aGlzLmVsVHVybkJhZGdlLmNsYXNzTGlzdC5hZGQoJ2lzLW8nKTtcbiAgICAgIHRoaXMuZWxUdXJuVGV4dC50ZXh0Q29udGVudCA9IHRoaXMucGxheWVyTWFyayA9PT0gJ08nID8gJ1x1MzA0Mlx1MzA2QVx1MzA1Rlx1MzA2RVx1NTJERFx1MzA2MVx1RkYwMScgOiAnQUkgKFx1MjVDRikgXHUzMDZFXHU1MkREXHUzMDYxJztcbiAgICB9IGVsc2UgaWYgKHN0YXR1cyA9PT0gJ3dpbl9YJykge1xuICAgICAgdGhpcy5lbFR1cm5CYWRnZS5jbGFzc0xpc3QuYWRkKCdpcy14Jyk7XG4gICAgICB0aGlzLmVsVHVyblRleHQudGV4dENvbnRlbnQgPSB0aGlzLnBsYXllck1hcmsgPT09ICdYJyA/ICdcdTMwNDJcdTMwNkFcdTMwNUZcdTMwNkVcdTUyRERcdTMwNjFcdUZGMDEnIDogJ0FJIChcdTAwRDcpIFx1MzA2RVx1NTJERFx1MzA2MSc7XG4gICAgfSBlbHNlIGlmIChlbnRyeS50dXJuID09PSB0aGlzLnBsYXllck1hcmspIHtcbiAgICAgIHRoaXMuZWxUdXJuQmFkZ2UuY2xhc3NMaXN0LmFkZCh0aGlzLnBsYXllck1hcmsgPT09ICdPJyA/ICdpcy1vJyA6ICdpcy14Jyk7XG4gICAgICB0aGlzLmVsVHVyblRleHQudGV4dENvbnRlbnQgPSBgXHUzMDQyXHUzMDZBXHUzMDVGXHUzMDZFXHU3NTZBXHVGRjA4JHttYXJrU3ltYm9sKHRoaXMucGxheWVyTWFyayl9XHVGRjA5YDtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgYWlNYXJrID0gb3Bwb25lbnRPZih0aGlzLnBsYXllck1hcmspO1xuICAgICAgdGhpcy5lbFR1cm5CYWRnZS5jbGFzc0xpc3QuYWRkKGFpTWFyayA9PT0gJ08nID8gJ2lzLW8nIDogJ2lzLXgnKTtcbiAgICAgIHRoaXMuZWxUdXJuVGV4dC50ZXh0Q29udGVudCA9IGBBSVx1NjAxRFx1ODAwM1x1NEUyRFx1RkYwOCR7bWFya1N5bWJvbChhaU1hcmspfVx1RkYwOVx1MjAyNmA7XG4gICAgfVxuXG4gICAgLy8gVW5kbyAvIFJlZG8gYnV0dG9uIHN0YXRlc1xuICAgIHRoaXMuZWxCdG5VbmRvLmRpc2FibGVkID0gIXRoaXMuY2FuVW5kbygpO1xuICAgIHRoaXMuZWxCdG5SZWRvLmRpc2FibGVkID0gIXRoaXMuY2FuUmVkbygpO1xuXG4gICAgLy8gQWR2aWNlIHRvZ2dsZSBidXR0b25cbiAgICB0aGlzLmVsQnRuQWR2aWNlLmNsYXNzTGlzdC50b2dnbGUoJ2lzLW9uJywgdGhpcy5hZHZpY2VFbmFibGVkKTtcbiAgICB0aGlzLmVsQnRuQWR2aWNlLnNldEF0dHJpYnV0ZSgnYXJpYS1wcmVzc2VkJywgU3RyaW5nKHRoaXMuYWR2aWNlRW5hYmxlZCkpO1xuICAgIHRoaXMuZWxCdG5BZHZpY2UudGV4dENvbnRlbnQgPSB0aGlzLmFkdmljZUVuYWJsZWQgPyAnXHUzMEEyXHUzMEM5XHUzMEQwXHUzMEE0XHUzMEI5IE9OJyA6ICdcdTMwQTJcdTMwQzlcdTMwRDBcdTMwQTRcdTMwQjkgT0ZGJztcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmVsQnRuTXV0ZS5jbGFzc0xpc3QudG9nZ2xlKCdpcy1tdXRlZCcsIG11dGVkKTtcbiAgICB0aGlzLmVsQnRuTXV0ZS5zZXRBdHRyaWJ1dGUoJ2FyaWEtcHJlc3NlZCcsIFN0cmluZyhtdXRlZCkpO1xuICAgIHRoaXMuZWxCdG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHU5N0YzXHU1OEYwIE9GRicgOiAnXHU5N0YzXHU1OEYwIE9OJztcblxuICAgIC8vIENvYWNoIFBhbmVsIENvbnRlbnRcbiAgICB0aGlzLmVsQ29hY2hQYW5lbC5jbGFzc0xpc3QucmVtb3ZlKCdpcy13YXJuaW5nJywgJ2lzLXN1Y2Nlc3MnLCAnaXMtbXV0ZWQtcGFuZWwnKTtcblxuICAgIGlmIChzdGF0dXMgPT09ICdkcmF3Jykge1xuICAgICAgdGhpcy5lbENvYWNoUGFuZWwuY2xhc3NMaXN0LmFkZCgnaXMtc3VjY2VzcycpO1xuICAgICAgdGhpcy5lbENvYWNoVGFnLnRleHRDb250ZW50ID0gJ1x1NUI4Q1x1NTE2OFx1NjUzQlx1NzU2NVx1MzBGQlx1NUYxNVx1MzA0RFx1NTIwNlx1MzA1MSc7XG4gICAgICB0aGlzLmVsQ29hY2hCb2R5LnRleHRDb250ZW50ID1cbiAgICAgICAgJ1x1MzA0QVx1ODk4Qlx1NEU4Qlx1RkYwMVx1NUI4Q1x1NzRBN1x1MzA2QUFJXHUzMDkyXHU3NkY4XHU2MjRCXHUzMDZCXHU0RTAwXHU1MjA3XHU5Njk5XHUzMDkyXHU4OThCXHUzMDVCXHUzMDVBXHU1RjE1XHUzMDREXHU1MjA2XHUzMDUxXHUzMDZCXHU2MzAxXHUzMDYxXHU4RkJDXHUzMDdGXHUzMDdFXHUzMDU3XHUzMDVGXHUzMDAyXHU1MTQ4XHU2NTNCXHUzMEZCXHU1RjhDXHU2NTNCXHUzMDkyXHU1MjA3XHUzMDhBXHU2NkZGXHUzMDQ4XHUzMDY2XHU1MjI1XHUzMDZFXHU2MjRCXHU5ODA2XHUzMDgyXHU4QTY2XHUzMDU3XHUzMDY2XHUzMDdGXHUzMDdFXHUzMDU3XHUzMDg3XHUzMDQ2XHVGRjAxJztcbiAgICB9IGVsc2UgaWYgKFxuICAgICAgKHN0YXR1cyA9PT0gJ3dpbl9PJyAmJiB0aGlzLnBsYXllck1hcmsgPT09ICdYJykgfHxcbiAgICAgIChzdGF0dXMgPT09ICd3aW5fWCcgJiYgdGhpcy5wbGF5ZXJNYXJrID09PSAnTycpXG4gICAgKSB7XG4gICAgICB0aGlzLmVsQ29hY2hQYW5lbC5jbGFzc0xpc3QuYWRkKCdpcy13YXJuaW5nJyk7XG4gICAgICB0aGlzLmVsQ29hY2hUYWcudGV4dENvbnRlbnQgPSAnQUlcdTMwNkJcdTY1M0JcdTc1NjVcdTMwNTVcdTMwOENcdTMwN0VcdTMwNTdcdTMwNUYnO1xuICAgICAgdGhpcy5lbENvYWNoQm9keS50ZXh0Q29udGVudCA9XG4gICAgICAgICdcdTkwMTRcdTRFMkRcdTMwNkJcdTk2OTlcdTMwNENcdTc1MUZcdTMwN0VcdTMwOENcdTMwN0VcdTMwNTdcdTMwNUZcdTMwMDJcdTMwMENcdTRFMDBcdTYyNEJcdTYyM0JcdTMwOEJcdTMwMERcdTMwNjdcdTY1NzBcdTYyNEJcdTUyNERcdTMwNkJcdTYyM0JcdTMwOEFcdTMwMDFcdTMwQTJcdTMwQzlcdTMwRDBcdTMwQTRcdTMwQjlcdUZGMDhcdTI2MDUgXHU2NzAwXHU1NTg0XHVGRjA5XHUzMDkyXHU4OThCXHUzMDZBXHUzMDRDXHUzMDg5XHU2QjYzXHUzMDU3XHUzMDQ0XHU1M0Q3XHUzMDUxXHU2NUI5XHUzMDkyXHU3OEJBXHUzMDRCXHUzMDgxXHUzMDY2XHUzMDdGXHUzMDdFXHUzMDU3XHUzMDg3XHUzMDQ2XHVGRjAxJztcbiAgICB9IGVsc2UgaWYgKHN0YXR1cyAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmVsQ29hY2hQYW5lbC5jbGFzc0xpc3QuYWRkKCdpcy1zdWNjZXNzJyk7XG4gICAgICB0aGlzLmVsQ29hY2hUYWcudGV4dENvbnRlbnQgPSAnXHU1MkREXHU1MjI5XHVGRjAxJztcbiAgICAgIHRoaXMuZWxDb2FjaEJvZHkudGV4dENvbnRlbnQgPSAnM1x1MzA2NFx1NjNDM1x1MzA0OFx1MzA3RVx1MzA1N1x1MzA1Rlx1RkYwMVx1ODk4Qlx1NEU4Qlx1MzA2QVx1NTJERFx1NTIyOVx1MzA2N1x1MzA1OVx1MzAwMic7XG4gICAgfSBlbHNlIGlmIChlbnRyeS50dXJuICE9PSB0aGlzLnBsYXllck1hcmspIHtcbiAgICAgIGlmIChlbnRyeS53YXNNaXN0YWtlICYmIGVudHJ5Lm1vdmVOb3RlKSB7XG4gICAgICAgIHRoaXMuZWxDb2FjaFBhbmVsLmNsYXNzTGlzdC5hZGQoJ2lzLXdhcm5pbmcnKTtcbiAgICAgICAgdGhpcy5lbENvYWNoVGFnLnRleHRDb250ZW50ID0gZW50cnkubW92ZVRpdGxlID8/ICdcdTZDRThcdTYxMEYnO1xuICAgICAgICB0aGlzLmVsQ29hY2hCb2R5LnRleHRDb250ZW50ID0gZW50cnkubW92ZU5vdGU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmVsQ29hY2hUYWcudGV4dENvbnRlbnQgPSAnQUlcdTMwQjNcdTMwRkNcdTMwQzFcdTVGRENcdTdCNTRcdTRFMkQnO1xuICAgICAgICB0aGlzLmVsQ29hY2hCb2R5LnRleHRDb250ZW50ID0gZW50cnkubW92ZU5vdGUgPz8gJ0FJXHUzMDRDXHU2NzAwXHU1NTg0XHU2MjRCXHUzMDkyXHU2MjUzXHUzMDYzXHUzMDY2XHUzMDQ0XHUzMDdFXHUzMDU5XHUyMDI2JztcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuYWR2aWNlRW5hYmxlZCAmJiB0aGlzLmN1cnJlbnRBZHZpY2UpIHtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRBZHZpY2Uub3V0Y29tZSA9PT0gJ2xvc2UnKSB7XG4gICAgICAgIHRoaXMuZWxDb2FjaFBhbmVsLmNsYXNzTGlzdC5hZGQoJ2lzLXdhcm5pbmcnKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZWxDb2FjaFRhZy50ZXh0Q29udGVudCA9IGBcdTI2MDUgJHt0aGlzLmN1cnJlbnRBZHZpY2UudGl0bGV9YDtcbiAgICAgIHRoaXMuZWxDb2FjaEJvZHkudGV4dENvbnRlbnQgPSB0aGlzLmN1cnJlbnRBZHZpY2UuZXhwbGFuYXRpb247XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxDb2FjaFBhbmVsLmNsYXNzTGlzdC5hZGQoJ2lzLW11dGVkLXBhbmVsJyk7XG4gICAgICB0aGlzLmVsQ29hY2hUYWcudGV4dENvbnRlbnQgPSAnXHU1QjlGXHU2MjI2XHUzMEUyXHUzMEZDXHUzMEM5XHVGRjA4XHUzMEEyXHUzMEM5XHUzMEQwXHUzMEE0XHUzMEI5T0ZGXHVGRjA5JztcbiAgICAgIHRoaXMuZWxDb2FjaEJvZHkudGV4dENvbnRlbnQgPVxuICAgICAgICAnXHU4MUVBXHU1MjlCXHUzMDY3XHU2NzAwXHU1NTg0XHU2MjRCXHUzMDkyXHU2M0EyXHUzMDU3XHUzMDY2XHUzMDdGXHUzMDdFXHUzMDU3XHUzMDg3XHUzMDQ2XHVGRjAxXHU4RkY3XHUzMDYzXHUzMDVGXHUzMDY4XHUzMDREXHUzMDZGXHUzMDBDXHUzMEEyXHUzMEM5XHUzMEQwXHUzMEE0XHUzMEI5IE9OXHUzMDBEXHUzMDkyXHU2MkJDXHUzMDU5XHUzMDY4XHUzMDQ0XHUzMDY0XHUzMDY3XHUzMDgyXHUzMEQyXHUzMEYzXHUzMEM4XHUzMDRDXHU4OThCXHUzMDg5XHUzMDhDXHUzMDdFXHUzMDU5XHUzMDAyJztcbiAgICB9XG5cbiAgICAvLyBJbmxpbmUgUmVzdWx0IEJhbm5lclxuICAgIGlmIChzdGF0dXMgIT09ICdwbGF5aW5nJyAmJiB0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5lbFJlc3VsdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdpcy12aXNpYmxlJyk7XG4gICAgICB0aGlzLmVsUmVzdWx0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2lzLWRyYXcnLCAnaXMtbG9zZScsICdpcy13aW4nKTtcbiAgICAgIGlmIChzdGF0dXMgPT09ICdkcmF3Jykge1xuICAgICAgICB0aGlzLmVsUmVzdWx0QmFubmVyLmNsYXNzTGlzdC5hZGQoJ2lzLWRyYXcnKTtcbiAgICAgICAgdGhpcy5lbFJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gJ1x1NUI4Q1x1NTE2OFx1NUYxNVx1MzA0RFx1NTIwNlx1MzA1MVx1OTA1NFx1NjIxMFx1RkYwMSc7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRTdWIudGV4dENvbnRlbnQgPSAnXHU2NzAwXHU1NTg0XHU2MjRCXHU5ODA2XHUzMDkyXHUzMERFXHUzMEI5XHUzMEJGXHUzMEZDXHUzMDU3XHUzMDdFXHUzMDU3XHUzMDVGJztcbiAgICAgIH0gZWxzZSBpZiAoXG4gICAgICAgIChzdGF0dXMgPT09ICd3aW5fTycgJiYgdGhpcy5wbGF5ZXJNYXJrID09PSAnTycpIHx8XG4gICAgICAgIChzdGF0dXMgPT09ICd3aW5fWCcgJiYgdGhpcy5wbGF5ZXJNYXJrID09PSAnWCcpXG4gICAgICApIHtcbiAgICAgICAgdGhpcy5lbFJlc3VsdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdpcy13aW4nKTtcbiAgICAgICAgdGhpcy5lbFJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gJ1x1MzA0Mlx1MzA2QVx1MzA1Rlx1MzA2RVx1NTJERFx1MzA2MVx1RkYwMSc7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRTdWIudGV4dENvbnRlbnQgPSAnXHU3RDIwXHU2Njc0XHUzMDg5XHUzMDU3XHUzMDQ0XHU0RTAwXHU1QzQwXHUzMDY3XHUzMDU3XHUzMDVGJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZWxSZXN1bHRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaXMtbG9zZScpO1xuICAgICAgICB0aGlzLmVsUmVzdWx0VGl0bGUudGV4dENvbnRlbnQgPSAnQUlcdTMwNkVcdTUyRERcdTMwNjEnO1xuICAgICAgICB0aGlzLmVsUmVzdWx0U3ViLnRleHRDb250ZW50ID0gJ1x1NEUwMFx1NjI0Qlx1NjIzQlx1MzA2M1x1MzA2Nlx1NTIyNVx1MzBFQlx1MzBGQ1x1MzBDOFx1MzA5Mlx1NzgxNFx1N0E3Nlx1MzA2N1x1MzA0RFx1MzA3RVx1MzA1OSc7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxSZXN1bHRCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaXMtdmlzaWJsZScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICAvLyBUaXRsZSBzY3JlZW4gY29udHJvbHNcbiAgICB0aGlzLmVsVGl0bGVTaWRlTy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHRoaXMucGxheWVyTWFyayA9ICdPJztcbiAgICAgIHRoaXMuc3luY1RpdGxlU2lkZUJ1dHRvbnMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxUaXRsZVNpZGVYLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdGhpcy5wbGF5ZXJNYXJrID0gJ1gnO1xuICAgICAgdGhpcy5zeW5jVGl0bGVTaWRlQnV0dG9ucygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUodGhpcy5wbGF5ZXJNYXJrKTtcbiAgICB9KTtcblxuICAgIC8vIEluLWdhbWUgc2lkZSBzZWxlY3RvciAocXVpY2sgc3dpdGNoICYgcmVzdGFydClcbiAgICB0aGlzLmVsQnRuU2lkZU8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoJ08nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdmlicmF0ZUxpZ2h0KDgpO1xuICAgICAgdGhpcy5pbml0R2FtZUhpc3RvcnkoJ08nLCB0cnVlKTtcbiAgICAgIHRoaXMucGVyc2lzdFN0YXRzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmVsQnRuU2lkZVguYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoJ1gnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgdmlicmF0ZUxpZ2h0KDgpO1xuICAgICAgdGhpcy5pbml0R2FtZUhpc3RvcnkoJ1gnLCB0cnVlKTtcbiAgICAgIHRoaXMucGVyc2lzdFN0YXRzKCk7XG4gICAgfSk7XG5cbiAgICAvLyBVbmRvIC8gUmVkbyAvIFJlc2V0IC8gQWR2aWNlIC8gTXV0ZVxuICAgIHRoaXMuZWxCdG5VbmRvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy51bmRvKCkpO1xuICAgIHRoaXMuZWxCdG5SZWRvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5yZWRvKCkpO1xuICAgIHRoaXMuZWxCdG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIHZpYnJhdGVMaWdodCgxMCk7XG4gICAgICB0aGlzLmluaXRHYW1lSGlzdG9yeSh0aGlzLnBsYXllck1hcmssIHRydWUpO1xuICAgIH0pO1xuICAgIHRoaXMuZWxCdG5BZHZpY2UuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnRvZ2dsZUFkdmljZSgpKTtcbiAgICB0aGlzLmVsQnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG5vd011dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICBpZiAoIW5vd011dGVkKSB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLnBlcnNpc3RTdGF0cygpO1xuICAgICAgdGhpcy5yZWZyZXNoVUkoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZWxCdG5QbGF5QWdhaW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmluaXRHYW1lSGlzdG9yeSh0aGlzLnBsYXllck1hcmssIHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5lbEJ0blJldmlld1VuZG8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnVuZG8oKTtcbiAgICB9KTtcblxuICAgIC8vIENhbnZhcyBwb2ludGVyIGludGVyYWN0aW9ucyAodW5pZmllZCBtb3VzZSAmIHRvdWNoKVxuICAgIHRoaXMuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnBvaW50ZXJUeXBlID09PSAndG91Y2gnKSByZXR1cm47XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5yZW5kZXJlci5nZXRDZWxsQXRDbGllbnRQb2ludChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICB0aGlzLmhvdmVyZWRDZWxsID0gY2VsbDtcbiAgICAgIHRoaXMuY2FudmFzLnN0eWxlLmN1cnNvciA9XG4gICAgICAgIGNlbGwgIT09IG51bGwgJiZcbiAgICAgICAgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJlxuICAgICAgICB0aGlzLmlzUGxheWVyVHVybigpICYmXG4gICAgICAgIHRoaXMuY3VycmVudEVudHJ5KCkuYm9hcmRbY2VsbF0gPT09IG51bGxcbiAgICAgICAgICA/ICdwb2ludGVyJ1xuICAgICAgICAgIDogJ2RlZmF1bHQnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jYW52YXMuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmxlYXZlJywgKCkgPT4ge1xuICAgICAgdGhpcy5ob3ZlcmVkQ2VsbCA9IG51bGw7XG4gICAgICB0aGlzLmNhbnZhcy5zdHlsZS5jdXJzb3IgPSAnZGVmYXVsdCc7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBjZWxsID0gdGhpcy5yZW5kZXJlci5nZXRDZWxsQXRDbGllbnRQb2ludChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgICBpZiAoY2VsbCAhPT0gbnVsbCkge1xuICAgICAgICB0aGlzLmZvY3VzZWRDZWxsID0gbnVsbDtcbiAgICAgICAgdGhpcy5wbGFjZVBsYXllck1vdmUoY2VsbCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9scyAoQXJyb3dzL1dBU0QgKyBFbnRlci9TcGFjZSwgWj1VbmRvLCBZPVJlZG8sIEg9QWR2aWNlLCBSPVJlc2V0KVxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSh0aGlzLnBsYXllck1hcmspO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKGUua2V5ID09PSAneicgfHwgZS5rZXkgPT09ICdaJyB8fCAoZS5rZXkgPT09ICdCYWNrc3BhY2UnICYmICFlLm1ldGFLZXkpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy51bmRvKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ3knIHx8IGUua2V5ID09PSAnWScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnJlZG8oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnaCcgfHwgZS5rZXkgPT09ICdIJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudG9nZ2xlQWR2aWNlKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmluaXRHYW1lSGlzdG9yeSh0aGlzLnBsYXllck1hcmssIHRydWUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIDEtOSBudW1iZXIga2V5cyBtYXAgZGlyZWN0bHkgdG8gY2VsbHMgMC04XG4gICAgICBpZiAoZS5rZXkgPj0gJzEnICYmIGUua2V5IDw9ICc5Jykge1xuICAgICAgICB0aGlzLnBsYWNlUGxheWVyTW92ZShOdW1iZXIoZS5rZXkpIC0gMSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQXJyb3cgLyBXQVNEIGdyaWQgbmF2aWdhdGlvblxuICAgICAgbGV0IGRDb2wgPSAwO1xuICAgICAgbGV0IGRSb3cgPSAwO1xuICAgICAgaWYgKGUua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBlLmtleSA9PT0gJ2EnIHx8IGUua2V5ID09PSAnQScpIGRDb2wgPSAtMTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZS5rZXkgPT09ICdkJyB8fCBlLmtleSA9PT0gJ0QnKSBkQ29sID0gMTtcbiAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dVcCcgfHwgZS5rZXkgPT09ICd3JyB8fCBlLmtleSA9PT0gJ1cnKSBkUm93ID0gLTE7XG4gICAgICBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93RG93bicgfHwgZS5rZXkgPT09ICdzJyB8fCBlLmtleSA9PT0gJ1MnKSBkUm93ID0gMTtcblxuICAgICAgaWYgKGRDb2wgIT09IDAgfHwgZFJvdyAhPT0gMCkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGNvbnN0IGN1ciA9IHRoaXMuZm9jdXNlZENlbGwgPz8gNDtcbiAgICAgICAgY29uc3QgY29sID0gKGN1ciAlIDMgKyBkQ29sICsgMykgJSAzO1xuICAgICAgICBjb25zdCByb3cgPSAoTWF0aC5mbG9vcihjdXIgLyAzKSArIGRSb3cgKyAzKSAlIDM7XG4gICAgICAgIHRoaXMuZm9jdXNlZENlbGwgPSByb3cgKiAzICsgY29sO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICgoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykgJiYgdGhpcy5mb2N1c2VkQ2VsbCAhPT0gbnVsbCkge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMucGxhY2VQbGF5ZXJNb3ZlKHRoaXMuZm9jdXNlZENlbGwpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignb3JpZW50YXRpb25jaGFuZ2UnLCB0aGlzLmhhbmRsZVJlc2l6ZSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSA9ICgpOiB2b2lkID0+IHtcbiAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICB9O1xuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb29sZG93biAtIGR0KTtcbiAgICB9XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gcHJlc3NlZChpZHgpICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUodGhpcy5wbGF5ZXJNYXJrKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgbGV0IGRDb2wgPSAwO1xuICAgICAgICBsZXQgZFJvdyA9IDA7XG4gICAgICAgIGNvbnN0IGF4WCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICAgIGNvbnN0IGF4WSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgICAgIGlmIChwcmVzc2VkKDE0KSB8fCBheFggPCAtMC41KSBkQ29sID0gLTE7XG4gICAgICAgIGVsc2UgaWYgKHByZXNzZWQoMTUpIHx8IGF4WCA+IDAuNSkgZENvbCA9IDE7XG4gICAgICAgIGlmIChwcmVzc2VkKDEyKSB8fCBheFkgPCAtMC41KSBkUm93ID0gLTE7XG4gICAgICAgIGVsc2UgaWYgKHByZXNzZWQoMTMpIHx8IGF4WSA+IDAuNSkgZFJvdyA9IDE7XG5cbiAgICAgICAgaWYgKGRDb2wgIT09IDAgfHwgZFJvdyAhPT0gMCkge1xuICAgICAgICAgIGNvbnN0IGN1ciA9IHRoaXMuZm9jdXNlZENlbGwgPz8gNDtcbiAgICAgICAgICBjb25zdCBjb2wgPSAoY3VyICUgMyArIGRDb2wgKyAzKSAlIDM7XG4gICAgICAgICAgY29uc3Qgcm93ID0gKE1hdGguZmxvb3IoY3VyIC8gMykgKyBkUm93ICsgMykgJSAzO1xuICAgICAgICAgIHRoaXMuZm9jdXNlZENlbGwgPSByb3cgKiAzICsgY29sO1xuICAgICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSAmJiB0aGlzLmZvY3VzZWRDZWxsICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMucGxhY2VQbGF5ZXJNb3ZlKHRoaXMuZm9jdXNlZENlbGwpO1xuICAgICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgxKSB8fCBqdXN0UHJlc3NlZCg0KSkge1xuICAgICAgICB0aGlzLnVuZG8oKTtcbiAgICAgIH0gZWxzZSBpZiAoanVzdFByZXNzZWQoNSkpIHtcbiAgICAgICAgdGhpcy5yZWRvKCk7XG4gICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDMpKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlQWR2aWNlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IEJvb2xlYW4oYj8ucHJlc3NlZCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuZGVtb1RpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZGVtb1RpbWVyIDw9IDApIHtcbiAgICAgICAgaWYgKHRoaXMuZGVtb1N0ZXAgPj0gREVNT19NT1ZFUy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLmRlbW9Cb2FyZCA9IGNyZWF0ZUVtcHR5Qm9hcmQoKTtcbiAgICAgICAgICB0aGlzLmRlbW9TdGVwID0gMDtcbiAgICAgICAgICB0aGlzLmRlbW9MYXN0TW92ZSA9IG51bGw7XG4gICAgICAgICAgdGhpcy5kZW1vVGltZXIgPSAwLjg7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgbSA9IERFTU9fTU9WRVNbdGhpcy5kZW1vU3RlcF07XG4gICAgICAgICAgdGhpcy5kZW1vQm9hcmQgPSBjbG9uZUJvYXJkKHRoaXMuZGVtb0JvYXJkKTtcbiAgICAgICAgICB0aGlzLmRlbW9Cb2FyZFttLmNlbGxdID0gbS5tYXJrO1xuICAgICAgICAgIHRoaXMuZGVtb0xhc3RNb3ZlID0gbS5jZWxsO1xuICAgICAgICAgIHRoaXMuZGVtb1N0ZXArKztcbiAgICAgICAgICB0aGlzLmRlbW9UaW1lciA9IHRoaXMuZGVtb1N0ZXAgPj0gREVNT19NT1ZFUy5sZW5ndGggPyAxLjggOiAwLjc4O1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmFpVGhpbmtSZW1haW5pbmcgPiAwKSB7XG4gICAgICB0aGlzLmFpVGhpbmtSZW1haW5pbmcgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5haVRoaW5rUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5haVRoaW5rUmVtYWluaW5nID0gMDtcbiAgICAgICAgdGhpcy5wZXJmb3JtQWlNb3ZlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5wb2xsSGFyZHdhcmVHYW1lcGFkKGR0KTtcblxuICAgIGNvbnN0IGFjdGl2ZUJvYXJkID0gdGhpcy5zY3JlZW4gPT09ICd0aXRsZScgPyB0aGlzLmRlbW9Cb2FyZCA6IHRoaXMuY3VycmVudEVudHJ5KCkuYm9hcmQ7XG4gICAgY29uc3QgYWN0aXZlTGFzdE1vdmUgPSB0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyA/IHRoaXMuZGVtb0xhc3RNb3ZlIDogdGhpcy5jdXJyZW50RW50cnkoKS5sYXN0TW92ZTtcblxuICAgIHRoaXMucmVuZGVyZXIudXBkYXRlKGR0LCB7XG4gICAgICBib2FyZDogYWN0aXZlQm9hcmQsXG4gICAgICBsYXN0TW92ZTogYWN0aXZlTGFzdE1vdmUsXG4gICAgICBwbGF5ZXJNYXJrOiB0aGlzLnBsYXllck1hcmssXG4gICAgICBpc1BsYXllclR1cm46IHRoaXMuaXNQbGF5ZXJUdXJuKCksXG4gICAgICBpc0dhbWVPdmVyOiB0aGlzLmN1cnJlbnRTdGF0dXMoKSAhPT0gJ3BsYXlpbmcnLFxuICAgICAgYWR2aWNlOiB0aGlzLmN1cnJlbnRBZHZpY2UsXG4gICAgICBzaG93QWR2aWNlOiB0aGlzLmFkdmljZUVuYWJsZWQsXG4gICAgICBob3ZlcmVkQ2VsbDogdGhpcy5ob3ZlcmVkQ2VsbCxcbiAgICAgIGZvY3VzZWRDZWxsOiB0aGlzLmZvY3VzZWRDZWxsLFxuICAgICAgaXNUaXRsZURlbW86IHRoaXMuc2NyZWVuID09PSAndGl0bGUnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJGcmFtZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhY3RpdmVCb2FyZCA9IHRoaXMuc2NyZWVuID09PSAndGl0bGUnID8gdGhpcy5kZW1vQm9hcmQgOiB0aGlzLmN1cnJlbnRFbnRyeSgpLmJvYXJkO1xuICAgIGNvbnN0IGFjdGl2ZUxhc3RNb3ZlID0gdGhpcy5zY3JlZW4gPT09ICd0aXRsZScgPyB0aGlzLmRlbW9MYXN0TW92ZSA6IHRoaXMuY3VycmVudEVudHJ5KCkubGFzdE1vdmU7XG5cbiAgICB0aGlzLnJlbmRlcmVyLnJlbmRlcih7XG4gICAgICBib2FyZDogYWN0aXZlQm9hcmQsXG4gICAgICBsYXN0TW92ZTogYWN0aXZlTGFzdE1vdmUsXG4gICAgICBwbGF5ZXJNYXJrOiB0aGlzLnBsYXllck1hcmssXG4gICAgICBpc1BsYXllclR1cm46IHRoaXMuaXNQbGF5ZXJUdXJuKCksXG4gICAgICBpc0dhbWVPdmVyOiB0aGlzLmN1cnJlbnRTdGF0dXMoKSAhPT0gJ3BsYXlpbmcnLFxuICAgICAgYWR2aWNlOiB0aGlzLmN1cnJlbnRBZHZpY2UsXG4gICAgICBzaG93QWR2aWNlOiB0aGlzLmFkdmljZUVuYWJsZWQsXG4gICAgICBob3ZlcmVkQ2VsbDogdGhpcy5ob3ZlcmVkQ2VsbCxcbiAgICAgIGZvY3VzZWRDZWxsOiB0aGlzLmZvY3VzZWRDZWxsLFxuICAgICAgaXNUaXRsZURlbW86IHRoaXMuc2NyZWVuID09PSAndGl0bGUnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsb29wID0gKG5vdzogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjEsIE1hdGgubWF4KDAuMDAxLCAobm93IC0gdGhpcy5sYXN0UmFmVGltZSkgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0UmFmVGltZSA9IG5vdztcblxuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmVuZGVyRnJhbWUoKTtcbiAgICB0aGlzLnJhZklkID0gcmVxdWVzdEFuaW1hdGlvbkZyYW1lKHRoaXMubG9vcCk7XG4gIH07XG5cbiAgcHJpdmF0ZSBzeW5jV2luZG93U3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5jdXJyZW50RW50cnkoKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zdGF0cy5kcmF3c01hc3RlcmVkLFxuICAgICAgbGl2ZXM6IDEsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgbWFyazogdGhpcy5wbGF5ZXJNYXJrLFxuICAgICAgICB0dXJuOiBlbnRyeS50dXJuLFxuICAgICAgICBtb3ZlQ291bnQ6IGNvdW50TW92ZXMoZW50cnkuYm9hcmQpLFxuICAgICAgICBoaXN0b3J5SW5kZXg6IHRoaXMuaGlzdG9yeUluZGV4LFxuICAgICAgICBoaXN0b3J5TGVuZ3RoOiB0aGlzLmhpc3RvcnkubGVuZ3RoLFxuICAgICAgICBhZHZpY2VFbmFibGVkOiB0aGlzLmFkdmljZUVuYWJsZWQsXG4gICAgICAgIHN0YXR1czogZ2V0R2FtZVN0YXR1cyhlbnRyeS5ib2FyZCksXG4gICAgICB9LFxuICAgICAgYm9hcmQ6IGNsb25lQm9hcmQoZW50cnkuYm9hcmQpLFxuICAgICAgYWR2aWNlOiB0aGlzLmN1cnJlbnRBZHZpY2UsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZToge1xuICAgICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgICBzY29yZTogdGhpcy5zdGF0cy5kcmF3c01hc3RlcmVkLFxuICAgICAgICBsaXZlczogMSxcbiAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgbWFyazogdGhpcy5wbGF5ZXJNYXJrLFxuICAgICAgICAgIHR1cm46ICdPJyxcbiAgICAgICAgICBtb3ZlQ291bnQ6IDAsXG4gICAgICAgICAgaGlzdG9yeUluZGV4OiAwLFxuICAgICAgICAgIGhpc3RvcnlMZW5ndGg6IDEsXG4gICAgICAgICAgYWR2aWNlRW5hYmxlZDogdGhpcy5hZHZpY2VFbmFibGVkLFxuICAgICAgICAgIHN0YXR1czogJ3BsYXlpbmcnLFxuICAgICAgICB9LFxuICAgICAgICBib2FyZDogY3JlYXRlRW1wdHlCb2FyZCgpLFxuICAgICAgICBhZHZpY2U6IG51bGwsXG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5yZW5kZXJGcmFtZSgpO1xuICAgICAgICBzZWxmLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzZWxmLmxhc3RSYWZUaW1lID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgICB9LFxuICAgICAgcGxhY2VBdChjZWxsSW5kZXg6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2VsZi5wbGFjZVBsYXllck1vdmUoY2VsbEluZGV4KTtcbiAgICAgIH0sXG4gICAgICB1bmRvKCk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2VsZi51bmRvKCk7XG4gICAgICB9LFxuICAgICAgcmVkbygpOiBib29sZWFuIHtcbiAgICAgICAgcmV0dXJuIHNlbGYucmVkbygpO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdFNpZGUobWFyazogTWFyayk6IHZvaWQge1xuICAgICAgICBzZWxmLmluaXRHYW1lSGlzdG9yeShtYXJrLCB0cnVlKTtcbiAgICAgIH0sXG4gICAgICB0b2dnbGVBZHZpY2UoKTogYm9vbGVhbiB7XG4gICAgICAgIHJldHVybiBzZWxmLnRvZ2dsZUFkdmljZSgpO1xuICAgICAgfSxcbiAgICB9O1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cbiAgbmV3IE1hcnViYXRzdUxhYkdhbWUoKTtcbn1cblxuaWYgKGRvY3VtZW50LnJlYWR5U3RhdGUgPT09ICdsb2FkaW5nJykge1xuICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdET01Db250ZW50TG9hZGVkJywgKCkgPT4gdm9pZCBib290KCkpO1xufSBlbHNlIHtcbiAgdm9pZCBib290KCk7XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFFVjtBQVNBLFlBQUlBLGdCQUFlLFdBQVc7QUFDNUIsZUFBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFFBQUFBLGNBQWEsWUFBWTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFLdkIsTUFBTSxXQUFXO0FBQ2YsZ0JBQUksT0FBTyxRQUFRQztBQUduQixpQkFBSyxXQUFXO0FBR2hCLGlCQUFLLGtCQUFrQixDQUFDO0FBQ3hCLGlCQUFLLGdCQUFnQjtBQUdyQixpQkFBSyxVQUFVLENBQUM7QUFDaEIsaUJBQUssU0FBUyxDQUFDO0FBQ2YsaUJBQUssU0FBUztBQUNkLGlCQUFLLFVBQVU7QUFDZixpQkFBSyxnQkFBZ0I7QUFDckIsaUJBQUssYUFBYyxPQUFPLFdBQVcsZUFBZSxPQUFPLFlBQWEsT0FBTyxZQUFZO0FBRzNGLGlCQUFLLGFBQWE7QUFDbEIsaUJBQUssVUFBVTtBQUNmLGlCQUFLLGdCQUFnQjtBQUNyQixpQkFBSyxjQUFjO0FBQ25CLGlCQUFLLE1BQU07QUFHWCxpQkFBSyxhQUFhO0FBR2xCLGlCQUFLLE9BQU87QUFFWixtQkFBTztBQUFBLFVBQ1Q7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUEsVUFPQSxRQUFRLFNBQVMsS0FBSztBQUNwQixnQkFBSSxPQUFPLFFBQVFBO0FBQ25CLGtCQUFNLFdBQVcsR0FBRztBQUdwQixnQkFBSSxDQUFDLEtBQUssS0FBSztBQUNiLGdDQUFrQjtBQUFBLFlBQ3BCO0FBRUEsZ0JBQUksT0FBTyxRQUFRLGVBQWUsT0FBTyxLQUFLLE9BQU8sR0FBRztBQUN0RCxtQkFBSyxVQUFVO0FBR2Ysa0JBQUksS0FBSyxRQUFRO0FBQ2YsdUJBQU87QUFBQSxjQUNUO0FBR0Esa0JBQUksS0FBSyxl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QUFBQSxRQUMzQjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLGdCQUFnQjtBQUFBLElBQ3ZCO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksU0FBUyxTQUFTLFNBQVMsTUFBTSxPQUFPO0FBQzFDLFVBQUk7QUFDRixjQUFNLFFBQVEsS0FBSztBQUFBLFVBQ2pCLFNBQVMsTUFBTTtBQUFBLFVBQ2YsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsR0FBRyxDQUFDO0FBQUEsUUFDbkQsQ0FBQztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsUUFBSSxpQkFBaUI7QUFBQSxFQUN2QjtBQUVBLE1BQUksU0FBUyxlQUFlLFdBQVc7QUFDckMsYUFBUyxpQkFBaUIsb0JBQW9CLE1BQU0sS0FBSyxLQUFLLENBQUM7QUFBQSxFQUNqRSxPQUFPO0FBQ0wsU0FBSyxLQUFLO0FBQUEsRUFDWjsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCJdCn0K
