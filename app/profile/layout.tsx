import { ProfileLayout } from "../ui/profile/ProfileLayout";

export default async function Layout({
    children,
  }: {
    children: React.ReactNode;
  }) {
    return (
      <ProfileLayout>
          {children}
      </ProfileLayout>
    );
  }