var app = (function() {
	//#region node_modules/svelte/src/runtime/internal/utils.js
	/** @returns {void} */
	function noop() {}
	/** @returns {void} */
	function add_location(element, file, line, column, char) {
		element.__svelte_meta = { loc: {
			file,
			line,
			column,
			char
		} };
	}
	function run(fn) {
		return fn();
	}
	function blank_object() {
		return Object.create(null);
	}
	/**
	* @param {Function[]} fns
	* @returns {void}
	*/
	function run_all(fns) {
		fns.forEach(run);
	}
	/**
	* @param {any} thing
	* @returns {thing is Function}
	*/
	function is_function(thing) {
		return typeof thing === "function";
	}
	/** @returns {boolean} */
	function safe_not_equal(a, b) {
		return a != a ? b == b : a !== b || a && typeof a === "object" || typeof a === "function";
	}
	/** @returns {boolean} */
	function is_empty(obj) {
		return Object.keys(obj).length === 0;
	}
	//#endregion
	//#region node_modules/svelte/src/runtime/internal/globals.js
	/** @type {typeof globalThis} */
	const globals = typeof window !== "undefined" ? window : typeof globalThis !== "undefined" ? globalThis : global;
	//#endregion
	//#region node_modules/svelte/src/runtime/internal/ResizeObserverSingleton.js
	/**
	* Resize observer singleton.
	* One listener per element only!
	* https://groups.google.com/a/chromium.org/g/blink-dev/c/z6ienONUb5A/m/F5-VcUZtBAAJ
	*/
	var ResizeObserverSingleton = class ResizeObserverSingleton {
		/**
		* @private
		* @readonly
		* @type {WeakMap<Element, import('./private.js').Listener>}
		*/
		_listeners = "WeakMap" in globals ? /* @__PURE__ */ new WeakMap() : void 0;
		/**
		* @private
		* @type {ResizeObserver}
		*/
		_observer = void 0;
		/** @type {ResizeObserverOptions} */
		options;
		/** @param {ResizeObserverOptions} options */
		constructor(options) {
			this.options = options;
		}
		/**
		* @param {Element} element
		* @param {import('./private.js').Listener} listener
		* @returns {() => void}
		*/
		observe(element, listener) {
			this._listeners.set(element, listener);
			this._getObserver().observe(element, this.options);
			return () => {
				this._listeners.delete(element);
				this._observer.unobserve(element);
			};
		}
		/**
		* @private
		*/
		_getObserver() {
			return this._observer ?? (this._observer = new ResizeObserver((entries) => {
				for (const entry of entries) {
					ResizeObserverSingleton.entries.set(entry.target, entry);
					this._listeners.get(entry.target)?.(entry);
				}
			}));
		}
	};
	ResizeObserverSingleton.entries = "WeakMap" in globals ? /* @__PURE__ */ new WeakMap() : void 0;
	/**
	* @param {Node} target
	* @param {Node} node
	* @returns {void}
	*/
	function append(target, node) {
		target.appendChild(node);
	}
	/**
	* @param {Node} target
	* @param {string} style_sheet_id
	* @param {string} styles
	* @returns {void}
	*/
	function append_styles(target, style_sheet_id, styles) {
		const append_styles_to = get_root_for_style(target);
		if (!append_styles_to.getElementById(style_sheet_id)) {
			const style = element("style");
			style.id = style_sheet_id;
			style.textContent = styles;
			append_stylesheet(append_styles_to, style);
		}
	}
	/**
	* @param {Node} node
	* @returns {ShadowRoot | Document}
	*/
	function get_root_for_style(node) {
		if (!node) return document;
		const root = node.getRootNode ? node.getRootNode() : node.ownerDocument;
		if (root && root.host) return root;
		return node.ownerDocument;
	}
	/**
	* @param {ShadowRoot | Document} node
	* @param {HTMLStyleElement} style
	* @returns {CSSStyleSheet}
	*/
	function append_stylesheet(node, style) {
		append(
			/** @type {Document} */
			node.head || node,
			style
		);
		return style.sheet;
	}
	/**
	* @param {Node} target
	* @param {Node} node
	* @param {Node} [anchor]
	* @returns {void}
	*/
	function insert(target, node, anchor) {
		target.insertBefore(node, anchor || null);
	}
	/**
	* @param {Node} node
	* @returns {void}
	*/
	function detach(node) {
		if (node.parentNode) node.parentNode.removeChild(node);
	}
	/**
	* @template {keyof HTMLElementTagNameMap} K
	* @param {K} name
	* @returns {HTMLElementTagNameMap[K]}
	*/
	function element(name) {
		return document.createElement(name);
	}
	/**
	* @param {string} data
	* @returns {Text}
	*/
	function text(data) {
		return document.createTextNode(data);
	}
	/**
	* @returns {Text} */
	function space() {
		return text(" ");
	}
	/**
	* @param {EventTarget} node
	* @param {string} event
	* @param {EventListenerOrEventListenerObject} handler
	* @param {boolean | AddEventListenerOptions | EventListenerOptions} [options]
	* @returns {() => void}
	*/
	function listen(node, event, handler, options) {
		node.addEventListener(event, handler, options);
		return () => node.removeEventListener(event, handler, options);
	}
	/**
	* @param {Element} node
	* @param {string} attribute
	* @param {string} [value]
	* @returns {void}
	*/
	function attr(node, attribute, value) {
		if (value == null) node.removeAttribute(attribute);
		else if (node.getAttribute(attribute) !== value) node.setAttribute(attribute, value);
	}
	/**
	* @param {Element} element
	* @returns {ChildNode[]}
	*/
	function children(element) {
		return Array.from(element.childNodes);
	}
	/**
	* @template T
	* @param {string} type
	* @param {T} [detail]
	* @param {{ bubbles?: boolean, cancelable?: boolean }} [options]
	* @returns {CustomEvent<T>}
	*/
	function custom_event(type, detail, { bubbles = false, cancelable = false } = {}) {
		return new CustomEvent(type, {
			detail,
			bubbles,
			cancelable
		});
	}
	/**
	* @typedef {Node & {
	* 	claim_order?: number;
	* 	hydrate_init?: true;
	* 	actual_end_child?: NodeEx;
	* 	childNodes: NodeListOf<NodeEx>;
	* }} NodeEx
	*/
	/** @typedef {ChildNode & NodeEx} ChildNodeEx */
	/** @typedef {NodeEx & { claim_order: number }} NodeEx2 */
	/**
	* @typedef {ChildNodeEx[] & {
	* 	claim_info?: {
	* 		last_index: number;
	* 		total_claimed: number;
	* 	};
	* }} ChildNodeArray
	*/
	//#endregion
	//#region node_modules/svelte/src/runtime/internal/lifecycle.js
	let current_component;
	/** @returns {void} */
	function set_current_component(component) {
		current_component = component;
	}
	//#endregion
	//#region node_modules/svelte/src/runtime/internal/scheduler.js
	const dirty_components = [];
	const binding_callbacks = [];
	let render_callbacks = [];
	const flush_callbacks = [];
	const resolved_promise = /* @__PURE__ */ Promise.resolve();
	let update_scheduled = false;
	/** @returns {void} */
	function schedule_update() {
		if (!update_scheduled) {
			update_scheduled = true;
			resolved_promise.then(flush);
		}
	}
	/** @returns {void} */
	function add_render_callback(fn) {
		render_callbacks.push(fn);
	}
	const seen_callbacks = /* @__PURE__ */ new Set();
	let flushidx = 0;
	/** @returns {void} */
	function flush() {
		if (flushidx !== 0) return;
		const saved_component = current_component;
		do {
			try {
				while (flushidx < dirty_components.length) {
					const component = dirty_components[flushidx];
					flushidx++;
					set_current_component(component);
					update(component.$$);
				}
			} catch (e) {
				dirty_components.length = 0;
				flushidx = 0;
				throw e;
			}
			set_current_component(null);
			dirty_components.length = 0;
			flushidx = 0;
			while (binding_callbacks.length) binding_callbacks.pop()();
			for (let i = 0; i < render_callbacks.length; i += 1) {
				const callback = render_callbacks[i];
				if (!seen_callbacks.has(callback)) {
					seen_callbacks.add(callback);
					callback();
				}
			}
			render_callbacks.length = 0;
		} while (dirty_components.length);
		while (flush_callbacks.length) flush_callbacks.pop()();
		update_scheduled = false;
		seen_callbacks.clear();
		set_current_component(saved_component);
	}
	/** @returns {void} */
	function update($$) {
		if ($$.fragment !== null) {
			$$.update();
			run_all($$.before_update);
			const dirty = $$.dirty;
			$$.dirty = [-1];
			$$.fragment && $$.fragment.p($$.ctx, dirty);
			$$.after_update.forEach(add_render_callback);
		}
	}
	/**
	* Useful for example to execute remaining `afterUpdate` callbacks before executing `destroy`.
	* @param {Function[]} fns
	* @returns {void}
	*/
	function flush_render_callbacks(fns) {
		const filtered = [];
		const targets = [];
		render_callbacks.forEach((c) => fns.indexOf(c) === -1 ? filtered.push(c) : targets.push(c));
		targets.forEach((c) => c());
		render_callbacks = filtered;
	}
	//#endregion
	//#region node_modules/svelte/src/runtime/internal/transitions.js
	const outroing = /* @__PURE__ */ new Set();
	/**
	* @param {import('./private.js').Fragment} block
	* @param {0 | 1} [local]
	* @returns {void}
	*/
	function transition_in(block, local) {
		if (block && block.i) {
			outroing.delete(block);
			block.i(local);
		}
	}
	/** @typedef {typeof _boolean_attributes[number]} BooleanAttributes */
	//#endregion
	//#region node_modules/svelte/src/runtime/internal/Component.js
	/** @returns {void} */
	function mount_component(component, target, anchor) {
		const { fragment, after_update } = component.$$;
		fragment && fragment.m(target, anchor);
		add_render_callback(() => {
			const new_on_destroy = component.$$.on_mount.map(run).filter(is_function);
			if (component.$$.on_destroy) component.$$.on_destroy.push(...new_on_destroy);
			else run_all(new_on_destroy);
			component.$$.on_mount = [];
		});
		after_update.forEach(add_render_callback);
	}
	/** @returns {void} */
	function destroy_component(component, detaching) {
		const $$ = component.$$;
		if ($$.fragment !== null) {
			flush_render_callbacks($$.after_update);
			run_all($$.on_destroy);
			$$.fragment && $$.fragment.d(detaching);
			$$.on_destroy = $$.fragment = null;
			$$.ctx = [];
		}
	}
	/** @returns {void} */
	function make_dirty(component, i) {
		if (component.$$.dirty[0] === -1) {
			dirty_components.push(component);
			schedule_update();
			component.$$.dirty.fill(0);
		}
		component.$$.dirty[i / 31 | 0] |= 1 << i % 31;
	}
	/**
	* @param {SvelteComponent} component
	* @param {import('./public.js').ComponentConstructorOptions} options
	*
	* @param {import('./utils.js')['not_equal']} not_equal Used to compare props and state values.
	* @param {(target: Element | ShadowRoot) => void} [append_styles] Function that appends styles to the DOM when the component is first initialised.
	* This will be the `add_css` function from the compiled component.
	*
	* @returns {void}
	*/
	function init(component, options, instance, create_fragment, not_equal, props, append_styles = null, dirty = [-1]) {
		const parent_component = current_component;
		set_current_component(component);
		/** @type {import('./private.js').T$$} */
		const $$ = component.$$ = {
			fragment: null,
			ctx: [],
			props,
			update: noop,
			not_equal,
			bound: blank_object(),
			on_mount: [],
			on_destroy: [],
			on_disconnect: [],
			before_update: [],
			after_update: [],
			context: new Map(options.context || (parent_component ? parent_component.$$.context : [])),
			callbacks: blank_object(),
			dirty,
			skip_bound: false,
			root: options.target || parent_component.$$.root
		};
		append_styles && append_styles($$.root);
		let ready = false;
		$$.ctx = instance ? instance(component, options.props || {}, (i, ret, ...rest) => {
			const value = rest.length ? rest[0] : ret;
			if ($$.ctx && not_equal($$.ctx[i], $$.ctx[i] = value)) {
				if (!$$.skip_bound && $$.bound[i]) $$.bound[i](value);
				if (ready) make_dirty(component, i);
			}
			return ret;
		}) : [];
		$$.update();
		ready = true;
		run_all($$.before_update);
		$$.fragment = create_fragment ? create_fragment($$.ctx) : false;
		if (options.target) {
			if (options.hydrate) {
				const nodes = children(options.target);
				$$.fragment && $$.fragment.l(nodes);
				nodes.forEach(detach);
			} else $$.fragment && $$.fragment.c();
			if (options.intro) transition_in(component.$$.fragment);
			mount_component(component, options.target, options.anchor);
			flush();
		}
		set_current_component(parent_component);
	}
	if (typeof HTMLElement === "function");
	/**
	* Base class for Svelte components. Used when dev=false.
	*
	* @template {Record<string, any>} [Props=any]
	* @template {Record<string, any>} [Events=any]
	*/
	var SvelteComponent = class {
		/**
		* ### PRIVATE API
		*
		* Do not use, may change at any time
		*
		* @type {any}
		*/
		$$ = void 0;
		/**
		* ### PRIVATE API
		*
		* Do not use, may change at any time
		*
		* @type {any}
		*/
		$$set = void 0;
		/** @returns {void} */
		$destroy() {
			destroy_component(this, 1);
			this.$destroy = noop;
		}
		/**
		* @template {Extract<keyof Events, string>} K
		* @param {K} type
		* @param {((e: Events[K]) => void) | null | undefined} callback
		* @returns {() => void}
		*/
		$on(type, callback) {
			if (!is_function(callback)) return noop;
			const callbacks = this.$$.callbacks[type] || (this.$$.callbacks[type] = []);
			callbacks.push(callback);
			return () => {
				const index = callbacks.indexOf(callback);
				if (index !== -1) callbacks.splice(index, 1);
			};
		}
		/**
		* @param {Partial<Props>} props
		* @returns {void}
		*/
		$set(props) {
			if (this.$$set && !is_empty(props)) {
				this.$$.skip_bound = true;
				this.$$set(props);
				this.$$.skip_bound = false;
			}
		}
	};
	/**
	* @typedef {Object} CustomElementPropDefinition
	* @property {string} [attribute]
	* @property {boolean} [reflect]
	* @property {'String'|'Boolean'|'Number'|'Array'|'Object'} [type]
	*/
	//#endregion
	//#region node_modules/svelte/src/shared/version.js
	/**
	* The current version, as set in package.json.
	*
	* https://svelte.dev/docs/svelte-compiler#svelte-version
	* @type {string}
	*/
	const VERSION = "4.2.20";
	//#endregion
	//#region node_modules/svelte/src/runtime/internal/dev.js
	/**
	* @template T
	* @param {string} type
	* @param {T} [detail]
	* @returns {void}
	*/
	function dispatch_dev(type, detail) {
		document.dispatchEvent(custom_event(type, {
			version: VERSION,
			...detail
		}, { bubbles: true }));
	}
	/**
	* @param {Node} target
	* @param {Node} node
	* @returns {void}
	*/
	function append_dev(target, node) {
		dispatch_dev("SvelteDOMInsert", {
			target,
			node
		});
		append(target, node);
	}
	/**
	* @param {Node} target
	* @param {Node} node
	* @param {Node} [anchor]
	* @returns {void}
	*/
	function insert_dev(target, node, anchor) {
		dispatch_dev("SvelteDOMInsert", {
			target,
			node,
			anchor
		});
		insert(target, node, anchor);
	}
	/**
	* @param {Node} node
	* @returns {void}
	*/
	function detach_dev(node) {
		dispatch_dev("SvelteDOMRemove", { node });
		detach(node);
	}
	/**
	* @param {Node} node
	* @param {string} event
	* @param {EventListenerOrEventListenerObject} handler
	* @param {boolean | AddEventListenerOptions | EventListenerOptions} [options]
	* @param {boolean} [has_prevent_default]
	* @param {boolean} [has_stop_propagation]
	* @param {boolean} [has_stop_immediate_propagation]
	* @returns {() => void}
	*/
	function listen_dev(node, event, handler, options, has_prevent_default, has_stop_propagation, has_stop_immediate_propagation) {
		const modifiers = options === true ? ["capture"] : options ? Array.from(Object.keys(options)) : [];
		if (has_prevent_default) modifiers.push("preventDefault");
		if (has_stop_propagation) modifiers.push("stopPropagation");
		if (has_stop_immediate_propagation) modifiers.push("stopImmediatePropagation");
		dispatch_dev("SvelteDOMAddEventListener", {
			node,
			event,
			handler,
			modifiers
		});
		const dispose = listen(node, event, handler, options);
		return () => {
			dispatch_dev("SvelteDOMRemoveEventListener", {
				node,
				event,
				handler,
				modifiers
			});
			dispose();
		};
	}
	/**
	* @param {Element} node
	* @param {string} attribute
	* @param {string} [value]
	* @returns {void}
	*/
	function attr_dev(node, attribute, value) {
		attr(node, attribute, value);
		if (value == null) dispatch_dev("SvelteDOMRemoveAttribute", {
			node,
			attribute
		});
		else dispatch_dev("SvelteDOMSetAttribute", {
			node,
			attribute,
			value
		});
	}
	/**
	* @param {Text} text
	* @param {unknown} data
	* @returns {void}
	*/
	function set_data_dev(text, data) {
		data = "" + data;
		if (text.data === data) return;
		dispatch_dev("SvelteDOMSetData", {
			node: text,
			data
		});
		text.data = data;
	}
	/**
	* @returns {void} */
	function validate_slots(name, slot, keys) {
		for (const slot_key of Object.keys(slot)) if (!~keys.indexOf(slot_key)) console.warn(`<${name}> received an unexpected slot "${slot_key}".`);
	}
	/**
	* Base class for Svelte components with some minor dev-enhancements. Used when dev=true.
	*
	* Can be used to create strongly typed Svelte components.
	*
	* #### Example:
	*
	* You have component library on npm called `component-library`, from which
	* you export a component called `MyComponent`. For Svelte+TypeScript users,
	* you want to provide typings. Therefore you create a `index.d.ts`:
	* ```ts
	* import { SvelteComponent } from "svelte";
	* export class MyComponent extends SvelteComponent<{foo: string}> {}
	* ```
	* Typing this makes it possible for IDEs like VS Code with the Svelte extension
	* to provide intellisense and to use the component like this in a Svelte file
	* with TypeScript:
	* ```svelte
	* <script lang="ts">
	* 	import { MyComponent } from "component-library";
	* <\/script>
	* <MyComponent foo={'bar'} />
	* ```
	* @template {Record<string, any>} [Props=any]
	* @template {Record<string, any>} [Events=any]
	* @template {Record<string, any>} [Slots=any]
	* @extends {SvelteComponent<Props, Events>}
	*/
	var SvelteComponentDev = class extends SvelteComponent {
		/**
		* For type checking capabilities only.
		* Does not exist at runtime.
		* ### DO NOT USE!
		*
		* @type {Props}
		*/
		$$prop_def;
		/**
		* For type checking capabilities only.
		* Does not exist at runtime.
		* ### DO NOT USE!
		*
		* @type {Events}
		*/
		$$events_def;
		/**
		* For type checking capabilities only.
		* Does not exist at runtime.
		* ### DO NOT USE!
		*
		* @type {Slots}
		*/
		$$slot_def;
		/** @param {import('./public.js').ComponentConstructorOptions<Props>} options */
		constructor(options) {
			if (!options || !options.target && !options.$$inline) throw new Error("'target' is a required option");
			super();
		}
		/** @returns {void} */
		$destroy() {
			super.$destroy();
			this.$destroy = () => {
				console.warn("Component was already destroyed");
			};
		}
		/** @returns {void} */
		$capture_state() {}
		/** @returns {void} */
		$inject_state() {}
	};
	//#endregion
	//#region node_modules/svelte/src/runtime/internal/disclose-version/index.js
	if (typeof window !== "undefined") (window.__svelte || (window.__svelte = { v: /* @__PURE__ */ new Set() })).v.add("4");
	//#endregion
	//#region src/App.svelte
	const file = "src/App.svelte";
	function add_css(target) {
		append_styles(target, "svelte-w5fv77", "main.svelte-w5fv77{font-family:system-ui, sans-serif;max-width:32rem;margin:4rem auto;text-align:center}button.svelte-w5fv77{padding:0.5rem 1rem;font-size:1rem;cursor:pointer}\n/*# sourceMappingURL=data:application/json;charset=utf-8;base64,eyJ2ZXJzaW9uIjozLCJmaWxlIjoiQXBwLnN2ZWx0ZSIsInNvdXJjZXMiOlsiQXBwLnN2ZWx0ZSJdLCJzb3VyY2VzQ29udGVudCI6WyI8c2NyaXB0PlxuICBsZXQgY291bnQgPSAwO1xuPC9zY3JpcHQ+XG5cbjxtYWluPlxuICA8aDE+ZnVuZGFzb2Z0Lm9yZzwvaDE+XG4gIDxwPkVqZW1wbG8gc2VydmlkbyBjb24gRmFzdGlmeSwgZW1wYXF1ZXRhZG8gY29uIFJvbGxkb3duICsgU3ZlbHRlLjwvcD5cbiAgPGJ1dHRvbiBvbjpjbGljaz17KCkgPT4gKGNvdW50ICs9IDEpfT5cbiAgICBDbGlja3M6IHtjb3VudH1cbiAgPC9idXR0b24+XG48L21haW4+XG5cbjxzdHlsZT5cbiAgbWFpbiB7XG4gICAgZm9udC1mYW1pbHk6IHN5c3RlbS11aSwgc2Fucy1zZXJpZjtcbiAgICBtYXgtd2lkdGg6IDMycmVtO1xuICAgIG1hcmdpbjogNHJlbSBhdXRvO1xuICAgIHRleHQtYWxpZ246IGNlbnRlcjtcbiAgfVxuXG4gIGJ1dHRvbiB7XG4gICAgcGFkZGluZzogMC41cmVtIDFyZW07XG4gICAgZm9udC1zaXplOiAxcmVtO1xuICAgIGN1cnNvcjogcG9pbnRlcjtcbiAgfVxuPC9zdHlsZT5cbiJdLCJuYW1lcyI6W10sIm1hcHBpbmdzIjoiQUFhRSxrQkFBSyxDQUNILFdBQVcsQ0FBRSxTQUFTLENBQUMsQ0FBQyxVQUFVLENBQ2xDLFNBQVMsQ0FBRSxLQUFLLENBQ2hCLE1BQU0sQ0FBRSxJQUFJLENBQUMsSUFBSSxDQUNqQixVQUFVLENBQUUsTUFDZCxDQUVBLG9CQUFPLENBQ0wsT0FBTyxDQUFFLE1BQU0sQ0FBQyxJQUFJLENBQ3BCLFNBQVMsQ0FBRSxJQUFJLENBQ2YsTUFBTSxDQUFFLE9BQ1YifQ== */");
	}
	function create_fragment(ctx) {
		let main;
		let h1;
		let t1;
		let p;
		let t3;
		let button;
		let t4;
		let t5;
		let mounted;
		let dispose;
		const block = {
			c: function create() {
				main = element("main");
				h1 = element("h1");
				h1.textContent = "fundasoft.org";
				t1 = space();
				p = element("p");
				p.textContent = "Ejemplo servido con Fastify, empaquetado con Rolldown + Svelte.";
				t3 = space();
				button = element("button");
				t4 = text("Clicks: ");
				t5 = text(ctx[0]);
				add_location(h1, file, 5, 2, 46);
				add_location(p, file, 6, 2, 71);
				attr_dev(button, "class", "svelte-w5fv77");
				add_location(button, file, 7, 2, 144);
				attr_dev(main, "class", "svelte-w5fv77");
				add_location(main, file, 4, 0, 37);
			},
			l: function claim(nodes) {
				throw new Error("options.hydrate only works if the component was compiled with the `hydratable: true` option");
			},
			m: function mount(target, anchor) {
				insert_dev(target, main, anchor);
				append_dev(main, h1);
				append_dev(main, t1);
				append_dev(main, p);
				append_dev(main, t3);
				append_dev(main, button);
				append_dev(button, t4);
				append_dev(button, t5);
				if (!mounted) {
					dispose = listen_dev(button, "click", ctx[1], false, false, false, false);
					mounted = true;
				}
			},
			p: function update(ctx, [dirty]) {
				if (dirty & 1) set_data_dev(t5, ctx[0]);
			},
			i: noop,
			o: noop,
			d: function destroy(detaching) {
				if (detaching) detach_dev(main);
				mounted = false;
				dispose();
			}
		};
		dispatch_dev("SvelteRegisterBlock", {
			block,
			id: create_fragment.name,
			type: "component",
			source: "",
			ctx
		});
		return block;
	}
	function instance($$self, $$props, $$invalidate) {
		let { $$slots: slots = {}, $$scope } = $$props;
		validate_slots("App", slots, []);
		let count = 0;
		const writable_props = [];
		Object.keys($$props).forEach((key) => {
			if (!~writable_props.indexOf(key) && key.slice(0, 2) !== "$$" && key !== "slot") console.warn(`<App> was created with unknown prop '${key}'`);
		});
		const click_handler = () => $$invalidate(0, count += 1);
		$$self.$capture_state = () => ({ count });
		$$self.$inject_state = ($$props) => {
			if ("count" in $$props) $$invalidate(0, count = $$props.count);
		};
		if ($$props && "$$inject" in $$props) $$self.$inject_state($$props.$$inject);
		return [count, click_handler];
	}
	var App = class extends SvelteComponentDev {
		constructor(options) {
			super(options);
			init(this, options, instance, create_fragment, safe_not_equal, {}, add_css);
			dispatch_dev("SvelteRegisterComponent", {
				component: this,
				tagName: "App",
				options,
				id: create_fragment.name
			});
		}
	};
	//#endregion
	return new App({ target: document.body });
})();
