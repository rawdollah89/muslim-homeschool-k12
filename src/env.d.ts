type Runtime = import("@astrojs/cloudflare").Runtime<Env>;

declare namespace App {
	interface Locals extends Runtime {
		supabase: import("@supabase/supabase-js").SupabaseClient;
		user: import("@supabase/supabase-js").User | null;
	}
}
