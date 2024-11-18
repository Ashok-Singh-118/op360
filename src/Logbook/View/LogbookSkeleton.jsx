import { Column } from "primereact/column";
import { DataTable } from "primereact/datatable";
import { Skeleton } from "primereact/skeleton";

const LogbookSkeleton = () => {
    return (
        <DataTable value={[...Array(12)]} className="p-datatable-striped">
        <Column field="code" style={{ width: '25%' }} body={<Skeleton />}></Column>
        <Column field="name"  style={{ width: '25%' }} body={<Skeleton />}></Column>
        <Column field="category"  style={{ width: '25%' }} body={<Skeleton />}></Column>
        <Column field="quantity"  style={{ width: '25%' }} body={<Skeleton />}></Column>
    </DataTable>
    );
}

export default LogbookSkeleton;