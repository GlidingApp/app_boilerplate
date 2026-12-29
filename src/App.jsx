import { Result, Spin, Tabs } from "antd";
import { EventsTab } from "./tabs/EventsTab.jsx";
import { IframeTab } from "./tabs/IframeTab.jsx";
import { InitTab } from "./tabs/InitTab.jsx";
import { MethodsTab } from "./tabs/MethodsTab.jsx";
import { TrafficTab } from "./tabs/TrafficTab.jsx";
import { useGliding } from "./useGliding.js";

function NotConnected({ error }) {
  const notFramed = error.code === "not_framed";
  return (
    <Result
      status={notFramed ? "info" : "warning"}
      title={
        notFramed ? "Open this app in GlidingApp" : "No answer from GlidingApp"
      }
      subTitle={error.message}
    />
  );
}

export function App() {
  const { status, app, error } = useGliding();

  if (status === "connecting") return <Spin style={{ margin: 24 }} />;
  if (status === "error") return <NotConnected error={error} />;

  const { init } = app;
  return (
    <div style={{ padding: 12 }}>
      <Tabs
        size="small"
        items={[
          { key: "init", label: "Init", children: <InitTab init={init} /> },
          {
            key: "iframe",
            label: "Iframe",
            children: <IframeTab init={init} />,
          },
          {
            key: "methods",
            label: "Methods",
            children: <MethodsTab app={app} />,
          },
          { key: "events", label: "Events", children: <EventsTab app={app} /> },
          {
            key: "traffic",
            label: "Traffic",
            children: <TrafficTab />,
          },
        ]}
      />
    </div>
  );
}
