import { Demo } from "@/components/demo";
import { Suspense } from "react";
import Balancer from "react-wrap-balancer";

export const runtime = "edge";

export default function Home() {
	return (
		<main className="flex min-h-screen flex-col py-24 px-5 gap-8 max-w-5xl mx-auto">
			<div className="flex flex-col gap-2 items-center lg:px-10">
				<h1 className="font-bold text-xl lg:text-4xl">Book a meeting with Unblockd</h1>
				<h2 className="font-medium text-xl text-muted-foreground text-center px-10">
					<Balancer>
						Schedule a short meeting with Unblockds to get started.
					</Balancer>
				</h2>
			</div>
			<div className="my-4">
				<Suspense>
					<Demo />
				</Suspense>
			</div>
		</main>
	);
}
