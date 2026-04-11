const defaultAuthImage =
  "https://www.figma.com/api/mcp/asset/4aa0be81-ffcb-4ff2-a211-89bcbcf15659";

/**
 * Shared split-screen layout for auth pages.
 */
const AuthLayout = ({
  children,
  imageSrc = defaultAuthImage,
  imageAlt = "Modern living room interior",
}) => {
  return (
    <main className="min-h-screen bg-white">
      <div className="flex h-screen flex-col lg:flex-row overflow-hidden">
        <section className="w-full bg-white p-4 lg:h-screen lg:w-1/2 lg:p-3.75 lg:pr-0">
          <div className="h-[40vh] min-h-85 overflow-hidden rounded-2xl lg:h-full lg:rounded-l-[15px] lg:rounded-r-none">
            <img
              src={imageSrc}
              alt={imageAlt}
              className="h-full w-full object-cover"
            />
          </div>
        </section>

        <section className="flex w-full items-center bg-[#f9fafb] px-6 py-10 sm:px-10 lg:min-h-screen lg:w-1/2 lg:px-12 xl:px-16">
          <div className="mx-auto w-full max-w-130">{children}</div>
        </section>
      </div>
    </main>
  );
};

export default AuthLayout;
