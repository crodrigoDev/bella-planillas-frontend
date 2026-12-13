import { PageHeader } from "@/components/page/PageHeader";
import { PageTabs, type PageTab } from "@/components/page/PageTabs";
import { BancosSeccion } from "@/features/catalogosNomina/components/BancosSeccion";
import { ComisionesAfpSeccion } from "@/features/catalogosNomina/components/ComisionesAfpSeccion";
import { useCatalogosNominaFilters } from "@/features/catalogosNomina/hooks/useCatalogosNominaFilters";

/**
 * Consulta en solo lectura de comisiones de AFP por periodo y bancos disponibles
 */
export default function CatalogosPage() {
  const {
    vista,
    filters,
    hasActiveFilters,
    setPage,
    setLimit,
    setAfpId,
    clearFilters,
    getTabUrl,
  } = useCatalogosNominaFilters();

  const tabs: PageTab[] = [
    {
      to: getTabUrl("comisiones"),
      label: "Comisiones de AFP",
      active: vista === "comisiones",
    },
    {
      to: getTabUrl("bancos"),
      label: "Bancos",
      active: vista === "bancos",
    },
  ];

  return (
    <section
      className="flex min-h-0 flex-1 flex-col gap-4"
      aria-labelledby="catalogos-nomina-title"
    >
      <PageHeader
        id="catalogos-nomina-title"
        title="AFP y bancos"
        description="Consulta las comisiones de cada AFP por periodo y los bancos disponibles para el abono de sueldos."
      />

      <PageTabs label="Catálogos de nómina" tabs={tabs} />

      {vista === "bancos" ? (
        <BancosSeccion />
      ) : (
        <ComisionesAfpSeccion
          filters={filters}
          hasActiveFilters={hasActiveFilters}
          onAfpChange={setAfpId}
          onPageChange={setPage}
          onLimitChange={setLimit}
          onClearFilters={clearFilters}
        />
      )}
    </section>
  );
}
