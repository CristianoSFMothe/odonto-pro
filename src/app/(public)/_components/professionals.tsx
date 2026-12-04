import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import photoImg from "@/./../public/foto1.png";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

const Professionals = () => {
  return (
    <section className="bg-gray-50 px-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="mb-12 text-center text-3xl">Clinicas disponíveis</h2>

        <section className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <Card className="overflow-hidden">
            <CardContent className="p-0">
              <div>
                <div className="relative h-48">
                  <Image
                    src={photoImg}
                    alt="foto da clinica"
                    fill
                    className="object-cover"
                  />
                </div>
              </div>

              <div className="space-y-4 p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-semibold">Clinica Centro</h3>

                    <p className="text-sm text-gray-500">
                      Rua X, Centro, Campo Grande - RJ
                    </p>
                  </div>

                  <div className="h-2.5 w-2.5 rounded-full bg-emerald-500"></div>
                </div>

                <Link
                  href="/clinica/123"
                  className={cn(
                    "flex w-full items-center justify-center rounded-md py-2",
                    "bg-emerald-500 text-sm font-medium text-white hover:bg-emerald-400 md:text-base",
                  )}
                >
                  Agendar horário
                  <ArrowRight className="ml-2" />
                </Link>
              </div>
            </CardContent>
            <CardTitle></CardTitle>
          </Card>
        </section>
      </div>
    </section>
  );
};

export default Professionals;
