import { Button, Space, Table, Tag, Typography, message } from "antd";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** What each permission lets the frame do, tried for real: the browser blocks it without the permission. */
const PERMISSIONS = {
  forms: "Submit a form",
  downloads: "Save a file on the device",
  popups: "Open a new window or tab",
  modals: "Show browser alerts and dialogs",
  fullscreen: "Fill the whole screen",
  "clipboard-write": "Copy text to the clipboard",
};

const ACTIONS = {
  forms: {
    label: "Submit form",
    run: async () => {
      // the form goes to a hidden frame, a blocked submit never loads it
      const target = document.createElement("iframe");
      target.name = "form-target";
      target.hidden = true;
      const form = document.createElement("form");
      form.method = "get";
      form.action = "about:blank";
      form.target = target.name;
      document.body.append(target, form);
      const loaded = new Promise((resolve) => {
        target.addEventListener("load", () => resolve(true), { once: true });
      });
      form.submit();
      const ok = await Promise.race([loaded, wait(1000).then(() => false)]);
      target.remove();
      form.remove();
      return ok ? "Form submitted" : "Form submission was blocked";
    },
  },
  downloads: {
    label: "Download file",
    run: async () => {
      const url = URL.createObjectURL(
        new Blob(["Hello from the app\n"], { type: "text/plain" }),
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "boilerplate.txt";
      document.body.append(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      return "Download started, nothing happens if downloads are blocked";
    },
  },
  popups: {
    label: "Open pop-up",
    run: async () => {
      const popup = window.open("about:blank", "_blank");
      if (!popup) throw new Error("Pop-up was blocked");
      popup.close();
      return "Pop-up opened and closed";
    },
  },
  modals: {
    label: "Show alert",
    run: async () => {
      window.alert("Hello from the app");
      return "Alert closed, it is skipped silently if modals are blocked";
    },
  },
  fullscreen: {
    label: "Go fullscreen",
    run: async () => {
      await document.documentElement.requestFullscreen();
    },
  },
  "clipboard-write": {
    label: "Copy text",
    run: async () => {
      await navigator.clipboard.writeText("Copied from the boilerplate app");
      return "Text copied to the clipboard";
    },
  },
};

/** The iframe permissions: what the manifest asks for, what the club granted, and a button to try each one. */
export function IframeTab({ init }) {
  const asked = Object.fromEntries(
    (init.manifest?.permissions || []).map((permission) => {
      const name =
        typeof permission === "string" ? permission : permission.name;
      return [name, permission.reason || true];
    }),
  );
  const rows = Object.keys(PERMISSIONS).map((name) => ({
    key: name,
    name,
    asked: asked[name],
    granted: (init.permissions || []).includes(name),
  }));

  const run = async (name) => {
    try {
      message.success(await ACTIONS[name].run());
    } catch (err) {
      message.error(`${name}: ${err.message || err}`);
    }
  };

  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <Typography.Title level={5} style={{ marginTop: 0 }}>
        Iframe permissions:
      </Typography.Title>
      <Table
        size="small"
        pagination={false}
        rowKey="key"
        dataSource={rows}
        columns={[
          {
            title: "Permission",
            dataIndex: "name",
            render: (name) => (
              <code style={{ whiteSpace: "nowrap" }}>{name}</code>
            ),
          },
          {
            title: "Gives",
            dataIndex: "name",
            render: (name) => PERMISSIONS[name],
          },
          {
            title: "Reason",
            dataIndex: "asked",
            render: (asked) => (typeof asked === "string" ? asked : "-"),
          },
          {
            title: "Asked",
            dataIndex: "asked",
            render: (asked) =>
              asked ? <Tag color="green">yes</Tag> : <Tag>no</Tag>,
          },
          {
            title: "Granted",
            dataIndex: "granted",
            render: (granted) =>
              granted ? (
                <Tag color="green">yes</Tag>
              ) : (
                <Tag color="red">no</Tag>
              ),
          },
          {
            title: "Action",
            render: (_, row) => (
              <Button size="small" onClick={() => run(row.name)}>
                {ACTIONS[row.name].label}
              </Button>
            ),
          },
        ]}
      />
    </Space>
  );
}
