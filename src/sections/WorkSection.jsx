import { useCallback, useEffect, useMemo, useState } from "react";
import { getProjectGalleryImages, projectCategories } from "../data/portfolio.js";
import BrochureViewer from "../components/BrochureViewer.jsx";
import ProjectCategoryBrowser from "../components/ProjectCategoryBrowser.jsx";
import ProjectDetailModal from "../components/ProjectDetailModal.jsx";
import Reveal from "../components/Reveal.jsx";

const categoriesRoute = { view: "categories" };

function getRouteFromHash(hash) {
  const [section, categoryId, view, projectId, assetType, assetIndexValue] = hash
    .replace(/^#/, "")
    .split("/");
  if (section !== "work" || !categoryId) return categoriesRoute;

  const category = projectCategories.find((item) => item.id === categoryId);
  if (!category) return categoriesRoute;
  if (!view) return { view: "gallery", categoryId };
  if (view !== "project" && view !== "brochure") return categoriesRoute;
  if (!projectId) return categoriesRoute;

  const project = category.projects.find((item) => item.id === projectId);
  if (!project) return categoriesRoute;
  if (view === "project") {
    if (project.type !== "image") return categoriesRoute;
    if (assetType) {
      const imageIndex = Number(assetIndexValue);
      if (
        assetType !== "image"
        || !Number.isInteger(imageIndex)
        || imageIndex < 1
        || !project.additionalImages?.[imageIndex - 1]?.src
      ) {
        return categoriesRoute;
      }
      return { view, categoryId, projectId, imageIndex };
    }
    return { view, categoryId, projectId, imageIndex: 0 };
  }
  if (project.type !== "brochure" || assetType) return categoriesRoute;

  return { view, categoryId, projectId };
}

function routeToHash(route) {
  if (route.view === "categories") return "#work";
  const categoryPath = `#work/${route.categoryId}`;
  if (route.view === "gallery") return categoryPath;
  if (route.view === "project" && route.imageIndex > 0) {
    return `${categoryPath}/${route.view}/${route.projectId}/image/${route.imageIndex}`;
  }
  return `${categoryPath}/${route.view}/${route.projectId}`;
}

function areRoutesEqual(first, second) {
  return Boolean(
    first
    && second
    && first.view === second.view
    && first.categoryId === second.categoryId
    && first.projectId === second.projectId
    && (first.imageIndex || 0) === (second.imageIndex || 0),
  );
}

export default function WorkSection() {
  const [route, setRoute] = useState(() => getRouteFromHash(window.location.hash));
  const activeCategory = projectCategories.find((category) => category.id === route.categoryId) || null;
  const imageProjects = useMemo(
    () => activeCategory
      ? activeCategory.projects.flatMap(getProjectGalleryImages)
      : [],
    [activeCategory],
  );
  const selectedProject = route.view === "project"
    ? imageProjects.find((project) => (
      project.galleryProjectId === route.projectId
      && project.imageIndex === (route.imageIndex || 0)
    )) || null
    : null;
  const selectedBrochure = route.view === "brochure"
    ? activeCategory?.projects.find((project) => project.id === route.projectId) || null
    : null;

  useEffect(() => {
    const initialRoute = getRouteFromHash(window.location.hash);
    setRoute(initialRoute);
    window.history.replaceState(
      {
        ...window.history.state,
        ashiqWorkRoute: initialRoute,
        ashiqWorkHasParent: false,
      },
      "",
      window.location.href,
    );

    const syncRoute = () => {
      const nextRoute = getRouteFromHash(window.location.hash);
      setRoute(nextRoute);

      const historyState = window.history.state || {};
      if (!areRoutesEqual(historyState.ashiqWorkRoute, nextRoute)) {
        window.history.replaceState(
          {
            ...historyState,
            ashiqWorkRoute: nextRoute,
            ashiqWorkHasParent: false,
          },
          "",
          window.location.href,
        );
      }
    };

    window.addEventListener("popstate", syncRoute);
    window.addEventListener("hashchange", syncRoute);
    return () => {
      window.removeEventListener("popstate", syncRoute);
      window.removeEventListener("hashchange", syncRoute);
    };
  }, []);

  const navigate = useCallback((nextRoute, replace = false) => {
    const historyState = {
      ...window.history.state,
      ashiqWorkRoute: nextRoute,
      ashiqWorkHasParent: !replace,
    };
    const method = replace ? "replaceState" : "pushState";
    window.history[method](historyState, "", `${window.location.pathname}${window.location.search}${routeToHash(nextRoute)}`);
    setRoute(nextRoute);
  }, []);

  const returnTo = useCallback((parentRoute) => {
    const historyState = window.history.state || {};
    if (
      historyState.ashiqWorkHasParent
      && areRoutesEqual(historyState.ashiqWorkRoute, route)
    ) {
      window.history.back();
      return;
    }

    navigate(parentRoute, true);
  }, [navigate, route]);

  const selectCategory = useCallback((category) => {
    navigate({ view: "gallery", categoryId: category.id });
  }, [navigate]);

  const openProject = useCallback((project) => {
    const nextRoute = {
      view: project.type === "brochure" ? "brochure" : "project",
      categoryId: project.categoryId,
      projectId: project.galleryProjectId || project.id,
    };
    if (project.type !== "brochure") nextRoute.imageIndex = project.imageIndex || 0;
    navigate(nextRoute);
  }, [navigate]);

  const backToCategories = useCallback(() => {
    returnTo(categoriesRoute);
  }, [returnTo]);

  const closeProject = useCallback(() => {
    returnTo(activeCategory ? { view: "gallery", categoryId: activeCategory.id } : categoriesRoute);
  }, [activeCategory, returnTo]);

  const closeBrochure = useCallback(() => {
    returnTo(activeCategory ? { view: "gallery", categoryId: activeCategory.id } : categoriesRoute);
  }, [activeCategory, returnTo]);

  return (
    <section className="work-section section-pad" id="work" aria-labelledby="work-title">
      <div className="page-shell">
        <div className="work-section__heading">
          <Reveal className="work-section__title">
            <h2 id="work-title">DESIGN THAT<br /><em>MAKES AN IMPACT</em></h2>
          </Reveal>
          <Reveal className="work-section__intro" delay={0.12}>
            <p>Explore a collection of creative work across branding, advertising, print and digital design.</p>
          </Reveal>
        </div>

        <ProjectCategoryBrowser
          categories={projectCategories}
          activeCategory={activeCategory}
          onSelectCategory={selectCategory}
          onBackToCategories={backToCategories}
          onOpenProject={openProject}
        />
      </div>
      <ProjectDetailModal
        project={selectedProject}
        projects={imageProjects}
        onClose={closeProject}
        onSelect={openProject}
      />
      <BrochureViewer project={selectedBrochure} onClose={closeBrochure} />
    </section>
  );
}
