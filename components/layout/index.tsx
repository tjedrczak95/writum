import { ReactNode } from 'react';
import { ResultProps } from '@/lib/api/user';
import { MetaProps } from '@/components/layout/meta';
import { useRouter } from 'next/router';
import { LoadingDots } from '@/components/icons';
import ClusterProvisioning from '@/components/layout/cluster-provisioning';

export default function Layout({
  clusterStillProvisioning,
  children
}: {
  meta: MetaProps;
  results: ResultProps[];
  totalUsers: number;
  username?: string;
  clusterStillProvisioning?: boolean;
  children: ReactNode;
}) {
  const router = useRouter();

  if (router.isFallback) {
    return (
      <div className="h-screen w-screen flex justify-center items-center bg-black">
        <LoadingDots color="white" />
      </div>
    );
  }

  // You should remove this once your MongoDB Cluster is fully provisioned
  if (clusterStillProvisioning) {
    return <ClusterProvisioning />;
  }

  return (
    <div className={router?.asPath === "/" ? "w-full mx-auto h-screen flex overflow-hidden bg-black" : "h-full w-full mx-auto flex overflow-hidden bg-black"}>
      <div className="flex flex-col min-w-0 flex-1">
        <div className="flex-1 relative z-0 flex">
          <main className="flex-1 relative z-0 focus:outline-none xl:order-last flex justify-center">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
