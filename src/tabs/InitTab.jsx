import { Descriptions, Space, Typography } from "antd";
import { JsonView } from "../components/JsonView.jsx";

const compact = (value) => JSON.stringify(value ?? null);

/** What GlidingApp told the app at the start, in the order of the init message. */
export function InitTab({ init }) {
  return (
    <Space direction="vertical" size="middle" style={{ width: "100%" }}>
      <Descriptions
        size="small"
        bordered
        column={{ xs: 1, md: 2 }}
        title="Init:"
      >
        <Descriptions.Item label="apiVersion">
          {init.apiVersion}
        </Descriptions.Item>
        <Descriptions.Item label="club.name">
          {init.club?.name}
        </Descriptions.Item>
        <Descriptions.Item label="timezone">{init.timezone}</Descriptions.Item>
        <Descriptions.Item label="locale">{init.locale}</Descriptions.Item>
        <Descriptions.Item label="slot">{init.slot}</Descriptions.Item>
        <Descriptions.Item label="context">
          <code>{compact(init.context)}</code>
        </Descriptions.Item>
        <Descriptions.Item label="theme">
          <code>{compact(init.theme)}</code>
        </Descriptions.Item>
        <Descriptions.Item label="data.me">
          {init.data?.me ? (
            <code>{compact(init.data.me)}</code>
          ) : (
            <span style={{ opacity: 0.6 }}>
              not sent: needs a scope with member data (me.*, flights.*,
              flights.subscribe, signups.*)
            </span>
          )}
        </Descriptions.Item>
      </Descriptions>

      <div>
        <Typography.Title level={5} style={{ marginTop: 0 }}>
          Additional config (filled in by admin)
        </Typography.Title>
        <JsonView value={init.config} maxHeight={200} />
      </div>
    </Space>
  );
}
