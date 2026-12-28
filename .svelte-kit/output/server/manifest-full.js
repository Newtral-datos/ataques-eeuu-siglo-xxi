export const manifest = (() => {
function __memo(fn) {
	let value;
	return () => value ??= (value = fn());
}

return {
	appDir: "_app",
	appPath: "ataques-eeuu-siglo-xxi/_app",
	assets: new Set([".nojekyll","robots.txt","world.json"]),
	mimeTypes: {".txt":"text/plain",".json":"application/json"},
	_: {
		client: {start:"_app/immutable/entry/start.DmtVqfX0.js",app:"_app/immutable/entry/app.OWiXD8QZ.js",imports:["_app/immutable/entry/start.DmtVqfX0.js","_app/immutable/chunks/7czhxq1m.js","_app/immutable/chunks/BE9FOQ3R.js","_app/immutable/chunks/DgtWi2j2.js","_app/immutable/chunks/D9fZ8iOf.js","_app/immutable/entry/app.OWiXD8QZ.js","_app/immutable/chunks/BE9FOQ3R.js","_app/immutable/chunks/sHlBEiIl.js","_app/immutable/chunks/CfUoHP0b.js","_app/immutable/chunks/D9fZ8iOf.js","_app/immutable/chunks/CLd-FZx2.js","_app/immutable/chunks/BTkC2Pal.js"],stylesheets:[],fonts:[],uses_env_dynamic_public:false},
		nodes: [
			__memo(() => import('./nodes/0.js')),
			__memo(() => import('./nodes/1.js')),
			__memo(() => import('./nodes/2.js'))
		],
		remotes: {
			
		},
		routes: [
			{
				id: "/",
				pattern: /^\/$/,
				params: [],
				page: { layouts: [0,], errors: [1,], leaf: 2 },
				endpoint: null
			}
		],
		prerendered_routes: new Set([]),
		matchers: async () => {
			
			return {  };
		},
		server_assets: {}
	}
}
})();
